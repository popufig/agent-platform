# Final-v12 shared-interface and source-owner integration exact draft

**Status:** `[U] RESEARCH-ONLY EXACT-BYTE DRAFT — DO NOT IMPLEMENT.` Boss accepted the prerequisite
umbrella semantic packet at SHA-256
`108a14ae1b5a86f459f281291bcc93b8c61e0cf3312e47a2f451333e08a118a5`. That acceptance authorizes this
draft and its review only. It does not confirm this annex's bytes, select the `[A]` items below, authorize a
production or test edit, create a package script, publish a digest/manifest/marker, or earn product, Stage
04, O12, UI, CLI, Runtime, initializer, opener, Fable, or global-publication credit.

This draft freezes one recommended physical interface grammar and one successor source-owner gate contract.
It deliberately does **not** manufacture the future root entries or source hashes that do not yet exist.
The shared-interface digest is therefore specified but not instantiated.

## 1. Exact authority pins, precedence, and invalidation

Snapshot: 2026-08-14, repository `HEAD` `1c8f675f5443bd48f4b37bea404a2e9e7d90ebad`.

| Input | SHA-256 | Role |
|---|---|---|
| `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` | Process, evidence, confirmation, and no-compatibility rules. |
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | Normative product/trust boundary. |
| `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` | Accepted Decisions #37, #38, and #45-#54. |
| `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | Rejected mechanisms and negative evidence. |
| `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | Live route/mutation/reopen contract. |
| `docs/specs/durable-store.md` | `04b96f761ae2c370dc1023edf90ab17babe7a4de13d35d978d9400fd77693450` | Live durable-state contract. |
| `docs/specs/lifecycle.md` | `a8d95b40e1200174450ef3f4372f2f447bd8d4abd412c00d73421767655e4f05` | Live Session/sandbox lifecycle contract. |
| `docs/specs/resume-taint-attribution.md` | `08e696cbf10920562a74cf489c60826e0a48cb8b6434081ba51924058c6fa205` | Live resume/attribution contract. |
| `docs/specs/rpc-executionenv.md` | `f674cd2e8ebcf3a1aef3064e8b7df99162121e726954a1387cdba1af828a7625` | Live execution boundary. |
| `docs/specs/sandbox-engine.md` | `dcdcdbabc8ce549ef82f2ce9b0795e5c75640f249204e0aba4655b5db969dfb2` | Live sandbox boundary. |
| `docs/milestones/internal-alpha.md` | `3788445a2ecf791ca7396050cc3e3dc14f1b7e9d673d1d911cb83e913480fd9c` | Evidence/status only. |
| `docs/research/final-v12-prerequisite-semantic-confirmation-packet.md` | `108a14ae1b5a86f459f281291bcc93b8c61e0cf3312e47a2f451333e08a118a5` | Boss-confirmed coupled semantic drafting authority. |
| `docs/research/final-v12-prerequisite-semantic-acceptance-receipt.md` | `82f7a6cffdabd4073541f76d46cbb44421023a42aa79107c6bd78ef56daf8c21` | Evidence of that confirmation; not living-decision authority. |
| `docs/research/successor-registry-admin-residual-preparation.md` | `e750e279e5807005adafb41b60a763cf943e777835184df90624d6c053c6ce76` | Incorporated successor detail, subordinate on overlap. |
| `docs/research/decision-51-53-operational-closure-preparation-packet.md` | `d9aaded98ee709bd6fc085856541b4186c6e22507e42b4a871c41a511b7d329e` | Incorporated operational detail, subordinate on overlap. |
| `docs/research/mutation-route-final-v12-prerequisite-sequencing-packet.md` | `fff3b43f965c72f7b101dd94fa898de551e6be619a873a26bba5bfe23f7e7c6c` | Incorporated Package-AB detail/order, subordinate on overlap. |
| `skeleton/runtime/src/platform/registry-v7-replacement-exclusion.test.ts` | `c1b60ff5b09d493f84aff3ac745b67b9c452e7488104bf0c903f3bbe7afb187b` | Mandatory #54 predecessor algorithms and negative vectors. |
| `skeleton/runtime/package.json` | `a7b2fbaee398e2245b33cbe8b8e728df869e9e2c34409f501d17288a287336c4` | Current package entry/script/dependency input to the owner gate. |
| `skeleton/runtime/package-lock.json` | `e23f17cfa8ce0509515e6650cd8a651fdc6f0007a948bde6fbc327bce90856d8` | Current installed dependency-resolution input to the owner gate. |
| `skeleton/runtime/tsconfig.json` | `b2657c1f56d319e91e1e50816f33c325b46af6ee2633d46262d5e60db4f7c7e1` | Current alias/module-resolution input to the owner gate. |

Authority precedence is exactly: core principles -> latest ACCEPTED decision -> non-conflicting live
buildable specification -> falsified exclusions -> accepted umbrella semantics/order -> incorporated
non-overlapping preparation detail -> a separately Boss-confirmed exact annex -> current code/tests as
bounded evidence. A conflict stops at the higher authority; it never falls through to convenient code.

Every hash in this section is load-bearing. Any changed byte invalidates this draft's dependent conclusions.
There is no compatibility interpretation: rehash, perform a semantic diff, revise this annex, independently
review it, and obtain a new exact-postimage confirmation before RED or any code edit.

## 2. Scope and non-goals

This annex owns only five things:

1. the physical shared-interface inventory grammar used by P, R, A-local, imported B0 fragments, and B1-B4;
2. the joint R assertion/B2 consumption cutline and its single digest preimage;
3. the one-way R preparation/B1 Session-genesis capability cutline;
4. sole ownership of the three frozen-parent R/Operations cross-guards; and
5. the canonical deployable-root catalog format plus the same-or-stronger successor to the current #54
   source-owner gate.

It does not freeze literal successor DDL, operational SQL, B7 crypto bytes, A-local/B1-B4 bytes, the final
root entries, global object inventory, final manifest, initializer, opener, OIDC, HTTP, Admin UI, Session UI,
CLI, Connection, Vault, token, secret adapter, whitelist screen, Runtime composition, archive matrix, or
product behavior. It edits no production/test/package/live-document byte.

## 3. Closed owner map

Evidence labels retain their repository-global meaning. `[U]` marks unconfirmed research bytes or unresolved
physical realization; `[A]` marks a material Boss choice that this annex deliberately leaves open; `[V]`
marks only recomputed evidence. The owner name `R` below means successor Registry and is never an evidence
label.

| Interface/operation | Sole source owner | Consumers | Closed prohibition |
|---|---|---|---|
| P sandbox-profile canonical interface | P | R, A-local, B1-B4, final composition | No R/B copy or locally reconstructed profile digest. Physical P source remains `[A]`. |
| P model-profile canonical interface | P | R, B3, Runtime composition | No caller/model/filesystem spelling as authority. Physical P source remains `[A]`. |
| Deployment-global service-principal namespace | Decision #49 P owner | every attributed writer/audit | Row existence is vocabulary, never service authentication or human authorization. |
| R Session/Web/C/asset parent interfaces | R, importing the accepted #51/#53/#54 local owners without copying | A-local and B1-B4 | No B package owns the parent DDL/codec or a second projection. |
| Assertion row, assertion action partition, O/A/E/F vocabulary, grants, and B7 request/result interfaces | R | operational writers and B1-B3 | Actor-fact assertion cannot close through B2; consumable assertion cannot close through E/F. |
| `platform_actor_assertion_consumptions` and mutation/event reverse guards | B2 | mutation and accepted steering-event writers | R owns no consumption DML/guard; B2 owns no assertion row or action enum. |
| Session/Web tables and table-local guards | R | R readers/preparers, private B1 writer | R owns no genesis DML or cross-SCC completeness writer. |
| Complete Session-genesis DML, locked transaction/order, unknown-outcome classifier, exact reopen, external binding-last guard | B1 | R through one private port; B4 read-only catalog/reopen | B1 exposes no Web API, raw handle, public repository, or callback into R. |
| Three named #51/#53 external triggers | one R/Operations cross-guard module | operational writers and B4 catalog/assertion | B4 owns zero trigger/SQL/install byte; #51/#53 local modules remain byte-identical. |
| Purpose-specific writer/read/reopen SQL | the exact purpose module | its narrow role facade | B4 copies no SQL and exposes no generic executor/database. |
| Canonical root catalog | one final integration-gate owner | every annex and the successor owner gate | No package-local catalog, overlay, fallback, or compatibility root list. |

There is one shared preimage. A local R hash or a local B2 hash may support RED work, but neither is a final
interface seal and neither may be confirmed as independently final.

## 4. R assertion/action and B2 consumption interface

### 4.1 Closed enums and partition

The exact actor-fact assertion action set, in canonical byte order, is:

```text
AGENT_ADMIN_GRANT_MANAGE
AGENT_CREATE
ASSET_PUBLISH
CONFIG_PUBLISH
CONVERSATION_MANAGE
INTERACTION_POLICY_MANAGE
ORG_ADMIN_GRANT_MANAGE
SESSION_CREATE
```

The exact Decision-#45 consumable assertion action set, in canonical byte order, is:

```text
SESSION_MESSAGE
SESSION_RESUME
SESSION_TREE_NAVIGATION
```

Their intersection is empty. Their union is the complete final-v12 assertion action set in this annex. An
unknown string, an alias, or a future action is invalid until a new exact annex revises the enum and the
joint preimage.

The exact actor-fact kind set, in canonical byte order, is:

```text
AGENT
AGENT_GRANT_REVISION
ASSET
CONFIGURATION
CONVERSATION_AGENT_REVISION
CONVERSATION_REVISION
INTERACTION_GRANT_REVISION
ORG_GRANT_REVISION
SESSION_BINDING
```

The exact actor-audit action set, in canonical byte order, is:

```text
AGENT_ADMIN_GRANT_CHANGED
AGENT_CREATED
ASSET_PUBLISHED
CONFIG_PUBLISHED
CONVERSATION_AGENT_CHANGED
CONVERSATION_CHANGED
INTERACTION_GRANT_CHANGED
ORG_ADMIN_GRANT_CHANGED
SESSION_CREATED
```

Canonical byte order means ascending comparison of the literal ASCII/UTF-8 bytes. Declaration source order
may differ only if the exported canonical arrays and digest input are still exactly byte-sorted; this draft
recommends keeping declaration and canonical order identical.

Actor-fact actions require exactly one O, A, typed E, and action-specific F in one transaction. The only
assertion-only committed states are the three consumable actions: row absence in B2 is `ISSUED` before
expiry and `EXPIRED_UNUSED` after expiry; exact B2 row existence is `CONSUMED`. No mutable assertion status,
generic closure table, audit arm for a consumable action, or B2 consumption for an actor-fact action exists.

### 4.2 Exact B2 physical projection

`platform_actor_assertion_consumptions` is B2-owned and has exactly this semantic column order:

```text
assertion_id
org_id
agent_id
session_id
consumer_kind
consumer_mutation_id
consumer_source_application_id
consumer_source_installation_id
consumer_source_conversation_id
consumer_source_event_id
consumed_at_ms
```

The joint physical interface fixes affinity, collation, and nullability as follows; the later B2 DDL annex
must use these values exactly rather than a JSON/BLOB consumer payload:

| Column | SQLite affinity | Collation | Nullability |
|---|---|---|---|
| `assertion_id` | `TEXT` | `BINARY` | `NOT NULL` |
| `org_id` | `TEXT` | `BINARY` | `NOT NULL` |
| `agent_id` | `TEXT` | `BINARY` | `NOT NULL` |
| `session_id` | `TEXT` | `BINARY` | `NOT NULL` |
| `consumer_kind` | `TEXT` | `BINARY` | `NOT NULL` |
| `consumer_mutation_id` | `TEXT` | `BINARY` | nullable |
| `consumer_source_application_id` | `TEXT` | `BINARY` | nullable |
| `consumer_source_installation_id` | `TEXT` | `BINARY` | nullable |
| `consumer_source_conversation_id` | `TEXT` | `BINARY` | nullable |
| `consumer_source_event_id` | `TEXT` | `BINARY` | nullable |
| `consumed_at_ms` | `INTEGER` | none | `NOT NULL` |

The later B2 literal annex must encode the affinity/collation/nullability values above and additionally
freeze CHECK bytes and SQL. This shared cutline already fixes these non-negotiable FK relations and timings:

- `assertion_id` is the one-use primary key and an immediate exact parent to R's assertion identity plus
  exact Session scope/action projection;
- `consumer_kind` is exactly `MUTATION | STEERING_EVENT`;
- MUTATION requires only `consumer_mutation_id`; all four provider fields are null;
- STEERING_EVENT requires the complete application/installation/conversation/event tuple; mutation id is
  null; partial provider tuples are invalid;
- exact `(org_id, agent_id, session_id, consumer_mutation_id)` and exact Session plus complete provider tuple
  are independent unique domains;
- consumption-to-mutation is immediate and every actor-enabled mutation has a deferred exact reverse edge;
- consumption-to-event is deferred, while steering-event birth immediately requires and byte-compares the
  exact consumption; and
- assertion/action/Actor/trace/scope and every consumer identity compare byte-for-byte. An unrelated valid
  assertion, mutation, event, or consumption cannot satisfy a reverse edge.

The consumer matrix is closed:

| Consumer | Kind | Required R action |
|---|---|---|
| TURN attempt | `MUTATION` | `SESSION_MESSAGE` |
| RESUME_EVENT Admin attempt | `MUTATION` | `SESSION_RESUME` |
| TREE_NAVIGATION Admin attempt | `MUTATION` | `SESSION_TREE_NAVIGATION` |
| accepted steering event | `STEERING_EVENT` | `SESSION_MESSAGE` |
| every other Admin/event | no consumption | actor assertion must be null |

### 4.3 Joint owner identities

The joint inventory uses this exact six-slot set:

```text
R_ASSERTION_PARTITION
B2_CONSUMPTION_TABLE
B2_REVERSE_RESUME_MUTATION
B2_REVERSE_STEERING_EVENT
B2_REVERSE_TREE_MUTATION
B2_REVERSE_TURN_MUTATION
```

`R_ASSERTION_PARTITION` contributes the assertion owner module path/hash, the exact two action partitions,
fact-kind array, audit-action array, nine exact actor-fact closure arms, assertion parent key, and Session/Web
scope projection/constraints. It deliberately does not claim physical reader/writer export names,
result/error enums, or capability signatures; those bytes belong to their separate `R_OPERATIONS`, CODEC,
and ROLE_CAPABILITY slots in the complete shared inventory. `B2_CONSUMPTION_TABLE` contributes the eleven-column projection, primary key, both
unique keys, XOR, and three FK timings. The four B2 reverse slots contribute one exact mutation/event reverse
signature apiece. The final encoder rejects unless all six occur exactly once in their mandated,
non-adjacent owner-group positions, carry the same literal joint-interface id
`R_ASSERTION_B2_CONSUMPTION_V1`, and agree on the exact partition hash. The common id and hash are
non-circular links; no slot embeds another slot's record digest.

The exact actor-fact closure-arm vector, sorted by `(action, fact_kind, audit_action)` literal bytes, is:

```text
AGENT_ADMIN_GRANT_MANAGE | AGENT_GRANT_REVISION       | AGENT_ADMIN_GRANT_CHANGED | O_A_E_F
AGENT_CREATE             | AGENT                      | AGENT_CREATED             | O_A_E_F
ASSET_PUBLISH            | ASSET                      | ASSET_PUBLISHED            | O_A_E_F
CONFIG_PUBLISH           | CONFIGURATION              | CONFIG_PUBLISHED           | O_A_E_F
CONVERSATION_MANAGE      | CONVERSATION_REVISION      | CONVERSATION_CHANGED       | O_A_E_F
INTERACTION_POLICY_MANAGE| CONVERSATION_AGENT_REVISION| CONVERSATION_AGENT_CHANGED | O_A_E_F
INTERACTION_POLICY_MANAGE| INTERACTION_GRANT_REVISION | INTERACTION_GRANT_CHANGED | O_A_E_F
ORG_ADMIN_GRANT_MANAGE   | ORG_GRANT_REVISION         | ORG_ADMIN_GRANT_CHANGED    | O_A_E_F
SESSION_CREATE           | SESSION_BINDING            | SESSION_CREATED            | O_A_E_F
```

Spaces around `|` are display-only. Each encoded arm contains exactly four framed strings in the displayed
field order and no whitespace. `O_A_E_F` means one typed completed-operation declaration O, one assertion A,
one like-action audit E, and one like-fact F with reverse-total closure; it is not a physical function name.
The nine rows are a bijection over the nine fact kinds and nine audit actions, while
`INTERACTION_POLICY_MANAGE` deliberately has two distinct arms. A missing, extra, duplicated, cross-paired,
or reordered arm rejects.

The action-partition preimage is exactly:

```text
ASCII("agent-platform/final-v12/assertion-action-partition/v1") || 0x00
|| u32be(actor_fact_action_count)
|| each actor-fact action as u32be(byte_length) || UTF8(action), in canonical byte order
|| u32be(consumable_action_count)
|| each consumable action as u32be(byte_length) || UTF8(action), in canonical byte order
```

The exact preimage length is 302 bytes. Two independent local encoders (Node `Buffer` and Ruby binary
`pack("N")`) reproduced this lowercase-hex value:

```text
2532d87697be87ac70fb256318093ecec5750116d7d221c6671229c388a5a046
```

That value is the exact future string value of
`REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12`; the shared-interface record decodes it to 32 raw bytes.
A future test must still compute it from independent literals. Importing the production arrays or this
constant as the only oracle earns zero credit. This known partition hash does not substitute for either
future R/B2 source hash and is not a partial `FINAL_V12_SHARED_INTERFACE_DIGEST_V1`.

The `R_ASSERTION_PARTITION` owned-payload preimage is separately and exactly:

```text
ASCII("agent-platform/final-v12/assertion-joint-semantics/v1") || 0x00
|| raw32(REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12)
|| vector(each actor-fact kind as text(kind), in section-4.1 byte order)
|| vector(each actor-audit action as text(action), in section-4.1 byte order)
|| vector(each closure arm as text(action) || text(fact_kind)
                              || text(audit_action) || text("O_A_E_F"))
```

Its SHA-256 is the record's `owned_payload_sha256`; it is not the 302-byte action-partition hash and cannot
be substituted for it. The surrounding record separately frames the physical projection, parent keys, and
constraint signatures, so the joint six-slot interface covers exactly the semantics claimed here without
pretending that unwritten operation API bytes already exist.

## 5. R physical module and export surface

### 5.1 Recommended owner paths

This exact draft recommends these R paths:

```text
skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts
skeleton/runtime/src/platform/registry-admin-policy-v12.ts
```

Confirmation of this annex's exact postimage would select those paths for later literal DDL/API annexes; it
would not create them. A different path requires a revised annex and new hash, not an alias or re-export.

The B1, B2, B3, B4, P profile, P model, and final catalog owner paths remain `[A]` because the accepted
authority has not selected them. No placeholder path may enter a realized digest.

### 5.2 Closed schema-module exports

The schema module's eventual public export inventory is exactly:

```ts
export interface RegistryAdminPolicyV12SchemaObject;
export type RegistryAdminPolicyV12ObjectInventory;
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

The future literal schema annex must replace the semicolon-only declarations above with exact TypeScript
bytes and exact values. No default export, raw SQL string export, database type, generic installer, marker,
seed, opener, writer, compatibility enum, or historical Registry re-export is allowed.

### 5.3 Closed API-module types

The action/fact types above have one physical definition in the schema module. The API module imports them
type-only and does not re-export, alias, or redefine them. The API module is the sole physical definition
owner for every type in this section. Purpose modules and B1 may only use direct type-only imports from this
module; they may not redefine, alias, structurally substitute, barrel-export, or re-export any of them.

```ts
import type {
  RegistryActorFactActionV12,
  RegistryActorFactKindV12,
} from "./registry-admin-policy-v12-schema.ts";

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

export class RegistryWriterErrorV12 extends Error {
  readonly name: "RegistryWriterErrorV12";
  readonly code: RegistryWriterErrorCodeV12;
  constructor(code: RegistryWriterErrorCodeV12, message: string);
}
```

`RegistryWriterErrorV12` is an `Error` with exactly public normative fields `name` and `code`. Human message,
reason, SQLite error, ids, scope, decoded cursor/handle claims, and corruption detail are not normative or
public. Raw programming/driver/unclassified SQLite exceptions are not coerced into this union. No merged
internal-outcome alias exists: asset and configuration outcomes are the two exact bare string-literal unions
above and may not be widened, object-wrapped, aliased, or merged.

Every digest-valued public result field is exactly lowercase `[0-9a-f]{64}`. Every public
`configVersion`/`agentRowVersion` is exactly canonical positive decimal `[1-9][0-9]*`. `expiresAtMs` is
exactly canonical nonnegative decimal `0|[1-9][0-9]*`. Other id/kind strings retain their separately
confirmed field-specific canonical validators; this contract freezes their string representation and does
not authorize one generic id grammar. `operationHandle` is an opaque canonical string: no public decoder,
claim view, signer input, or assertion may be derived from it. Internal request/comparison/stored-fact
records deliberately retain `bigint` and owned `Uint8Array` where shown; a purpose owner may not change a
public result back to `bigint`/bytes or change an internal exact record to lossy `number`/hex text.

### 5.4 Closed capability surface

The API module is also the sole physical definition owner for the following cross-owner capability shapes.
Their literal property and method order below is part of the recommended interface. Authority is established
by closure-private provenance plus revalidation, never by structural TypeScript compatibility, possession
of an id string, or a database row alone.

```ts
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
  accept(value: unknown): RegistryVerifiedWriteHandleComparisonV12;
}

export interface RegistryActorFactIntegrityPortV12 {
  assertExactActorFact(
    comparison: RegistryVerifiedWriteHandleComparisonV12,
  ): void;
}

export interface RegistryStoredActorFactIntegrityPortV12 {
  assertStoredAssetPublication(fact: RegistryStoredAssetPublicationFactV12): void;
  assertStoredConfigurationPublication(fact: RegistryStoredConfigurationPublicationFactV12): void;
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
  createSessionGenesis(requestCapability: unknown): Promise<RegistrySessionGenesisResultV12>;
}
```

All returned/public result records and all internal structured records are frozen null-prototype objects;
every byte-array field is an owned copy and every byte-array getter returns a fresh copy. Context, request
capability, issue request, accepted comparison, stored-fact port, issuer, acceptor, and port objects are
registered in factory-private `WeakSet`s. Factories expose only disjoint issuer/acceptor/port roles and no
public brand, constructor, serialization, pair id, raw key, raw SQL/driver/connection, generic signer,
generic reader, or capability enumerator. A copied, proxied, cross-realm, reconstructed, JSON-decoded, or
wrong-factory object rejects before ids, time, SQL, or DML.

`RegistryWriteHandleIssuerV12` is the only operational-to-B7 signing direction. Its input has exactly the
same field order and types as `RegistryVerifiedWriteHandleComparisonV12`; the distinct name prevents a
verified comparison from becoming a signing grant. B7 alone owns signing and handle bytes. An operational
prepare module receives only the factory-private issuer, sends the exact request, and receives only
`RegistryPreparedWriteResultV12`. It may not copy signer/claim bytes, accept an `unknown` bag, decode the
opaque handle, or call the acceptor as a substitute for issuance. The issuer and acceptor are separate
factory-private objects even when their implementation closes over one B7 key.

The `RegistryVerifiedWriteHandleComparisonV12` is internal verification input, not a grant and not a public
result. Its complete canonical bytes are mandatory; a digest-only comparison is invalid. Exact byte/claim
comparison occurs before an outcome is classified. Current authentication/authorization is deliberately
absent from the private unknown-COMMIT classifier and is required again only for disclosure or retry.

The exact error precedence at this shared boundary is:

```text
capability/provenance -> canonical input/handle -> current authentication -> current authorization
-> retained prestate/collision/corruption -> action-specific conflict -> locked write/commit outcome
```

`UNAUTHENTICATED` precedes selector parsing and SQL. `INVALID_INPUT` is caller/canonical-handle failure before
SQL. Stored impossibility is `CORRUPT_STORED_STATE`, not denial or input error. A known current-handle random
id in a complete foreign graph is `ID_COLLISION`; a partial/mixed/impossible graph is corruption. Unknown
COMMIT never authorizes blind retry.

`RegistryStoredActorFactIntegrityPortV12` is the only single-row historical stored-fact direction. Its two
methods have exactly the order and signatures above. `RegistryStoredActorFactAggregateReopenPortV12` is the
separate aggregate-only direction and has exactly its one no-argument method. Each method succeeds only
by returning `void` and otherwise throw an internal corruption failure. They never disclose selector
existence, rows, actor data, handles, or a database result. The exact asset/config purpose modules own their read/write/reopen SQL and factory methods;
the shared API module owns only the fact records and port type, while R owns common O/A/E/grant fact
verification and the all-facts orchestration. The exact operational owner candidates are:

```text
skeleton/runtime/src/platform/registry-agent-assets-v12-operations.ts
skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.ts
```

These two paths are `[U]` coupled-annex recommendations, not living authority or implementation permission;
changing either requires a new coupled exact postimage. Those modules type-import the shared
result/outcome/fact/port types and do not re-export or redefine them. Their factory and purpose-method
signatures remain operational-owner bytes and are not redeclared here. At exact-complete composition, R's
aggregate-only port closes over only those two purpose-specific, factory-private scanners; neither scanner
nor the full single-row port escapes composition. A historical asset content hit, an
arbitrary historical asset used during configuration resolution, and asset/config all-scope reopen submit
the complete matching stored-fact record. They do not synthesize a current signed handle, substitute
`assertExactActorFact`, expose a raw/generic repository, or give B4 SQL. B4 may receive only the dedicated
aggregate-only port plus the operational-owned type references `RegistryAgentAssetReopenPortV12 {
assertAllAssetPublicationsExact(): void; }` and `RegistryAgentConfigurationReopenPortV12 {
assertAllConfigurationPublicationsExact(): void; }`; this shared owner does not redeclare or re-export those
two purpose ports. B4 never receives the full integrity port, either single-row fact type, or either
single-row method. B4 consumes only already-verified catalog/reopen results and hashes.

For an asset classifier, only after every current-handle random id is clean-absent, the retained content-key
partition is exact: a complete valid graph with byte-identical canonical content is
`CONTENT_CONVERGED_NO_CAUSAL_PROOF`; a complete valid graph with the same digest/content key but different
canonical bytes is `ROLLED_BACK_CONTENT_DIGEST_COLLISION`; a partial, mixed, or impossible selector graph is
`CORRUPT_STORED_STATE`; clean selector absence is `EXACT_ROLLED_BACK`. The collision outcome discloses
nothing by itself. Only a later fresh-authenticated, currently authorized disclosure gate maps it to
`CONTENT_DIGEST_COLLISION`; it never becomes convergence, corruption, success, or retry of the old handle.

## 6. R table ownership versus B1 Session-genesis ownership

R owns `platform_sessions`, `web_session_bindings`, their parent/interface DDL, their local immutable/retained
guards, public authentication/authorization, request preparation, and fixed list/open readers. R owns no
Session-genesis statement, transaction, unknown-outcome classifier, exact genesis reopen, or raw handle.

B1 owns all Session-genesis DML and exactly this order under its private locked transaction:

```text
completed-operation declaration O
-> actor assertion A
-> product Session
-> Transcript genesis
-> Workspace genesis
-> PSE
-> SESSION_LAZY scope
-> Workspace allocator
-> SESSION_CREATED audit E
-> Web binding F last
```

B1 also solely owns the external `web_session_bindings_session_authority_complete` cross-SCC guard. The
guard proves unique input-equal O/A/E plus every accepted genesis parent. Reopen accepts only exact clean
prestate or the complete binding-last graph; each strict subset, swapped valid node, wrong correlation, or
impossible row is fatal.

The boundary is one-way:

```text
untrusted Web input
-> R provenance/auth/current-policy validation and canonical preparation
-> R factory-owned RegistrySessionGenesisRequestV12 capability
-> private B1 RegistrySessionGenesisPortV12
-> B1 locked revalidation, DML, result/classification/reopen
-> fixed RegistrySessionGenesisResultV12
```

B1 never calls R's public facade. The B1 factory may receive R's request acceptor, imported schema/interface
types, exact P/C/asset/proof/execution parents, and its closure-private configured database role; it receives
no R callback, generic repository, public Web router, caller SQL, or writable raw database. R may receive the
private B1 port only after exact-complete composition; it receives no B1 driver/connection/statement or
reopen oracle. This direction is part of the shared-interface preimage.

`platform_sessions` remains R-owned even though B1 inserts it. Table ownership is not writer ownership. B1
may issue only its exact Session-genesis statements; it may not become a generic R writer. R may install and
locally assert its table bytes but may not create a second Session-birth path.

## 7. Sole R/Operations cross-guard owner

Exactly one module owns and installs exactly these three triggers:

```text
platform_agent_config_versions_actor_audit_exact
platform_agent_config_versions_publish_agent_current
platform_agent_asset_versions_actor_audit_exact
```

Its shared-interface owner group is exactly `R_OPERATIONS_CROSS_GUARDS`; its annex id is exactly
`R_OPERATIONS_CROSS_GUARDS_V1`. The group has exactly three required records, all `CROSS_GUARD`, one for each
literal trigger above. All three records use the same selected module path and same nonzero
`owner_source_sha256`, while each carries its own exact trigger-object payload hash. The encoder rejects a
missing, duplicate, renamed, additional, differently grouped, differently annexed, or alternate-owner
record. No other owner group may contain any of these three operation names or their trigger SQL signature.

The module attaches external closure to accepted #51/#53 parent bytes. It does not edit, wrap, fork, or copy
their local schema modules. Operational writers depend on the installed guards; B4 catalogs and asserts the
already-owned trigger SQL/hash but owns zero trigger, guard, installer, prepared statement, or copied SQL.

`[A]` The accepted umbrella deliberately leaves the source-relative owner path open. This draft recommends:

```text
skeleton/runtime/src/platform/registry-operations-cross-guards-v12-schema.ts
```

That path remains **pending a later exact-hash Boss confirmation**. It is not inherited authority, may not
enter a realized shared-interface digest, and may not be implemented from this draft. If Boss selects a
different path, revise this annex and rehash it; do not add an alias, barrel re-export, or compatibility
owner.

Whichever path is selected, its closed export surface is:

```ts
export interface RegistryOperationsCrossGuardsV12SchemaObject;
export type RegistryOperationsCrossGuardsV12ObjectInventory;
export const REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS;
export const REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_FRAGMENT;
export class RegistryOperationsCrossGuardsV12SchemaError;
export function assertRegistryOperationsCrossGuardsV12Schema;
```

The inventory cardinality is exactly three triggers and zero tables/indexes/views. The module owns no writer,
transaction, marker, seed, opener, result, configuration/asset codec, R residual DDL, or B4 facade.

## 8. Accepted current predecessor interfaces

The final inventory must import—not copy—these current owner bytes:

| Owner module | SHA-256 | Exact symbols contributed to the shared inventory |
|---|---|---|
| `skeleton/runtime/src/platform/service-principal-namespace-v12-schema.ts` | `1daa5968d5a0126306564c8b705efa79560c02e333be1dc271747cca30bb8483` | `SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS`, `SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_FRAGMENT`, `assertServicePrincipalNamespaceV12Schema`. |
| `skeleton/runtime/src/platform/control-plane-publication-kernel.ts` | `f8d1945eb65877ff433d68004363036113b61dcb813af947e2dd095e42967874` | `PublicationMutationSql` owner reference used by the exact service-seed writer signature; no generic database grant. |
| `skeleton/runtime/src/platform/service-principal-seed-v1.ts` | `580f2fef7051c2f1fdf3f052548845c2099ca553e285e0f9ded51ab319c78b32` | `PlatformServicePrincipalSeed`, `capturePlatformServicePrincipalSeed`, `assertExactPlatformServicePrincipalSeed`, `writeFreshPlatformServicePrincipalSeed`; this is not a service-auth capability. |
| `skeleton/runtime/src/platform/registry-configuration-c-v12-schema.ts` | `43cb86f47b9d4733a54b1c92c9911669823386ee6431265cbc5feb49628f49cc` | `REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS`, `REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT`, `assertRegistryConfigurationCV12Schema`. |
| `skeleton/runtime/src/platform/registry-configuration-v2.ts` | `d091a658ede0822d2685912572f3d042c424f9390cdca3c0f763942de187b017` | `RegistryConfigurationV2Reference`, `CanonicalAgentConfigurationV2`, `CanonicalResolvedAgentConfigurationV2`, `canonicalAgentConfigurationV2`, `canonicalResolvedAgentConfigurationV2`, `parseCanonicalResolvedAgentConfigurationV2`. |
| `skeleton/runtime/src/platform/registry-agent-assets-v12-schema.ts` | `85c638cf5e83f543bb1147cc74e8537538e4dc944f1c1419fc691bb6ee12d444` | `REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS`, `REGISTRY_AGENT_ASSETS_V12_SCHEMA_FRAGMENT`, `assertRegistryAgentAssetsV12Schema`. |
| `skeleton/runtime/src/platform/registry-agent-assets-v2.ts` | `5bc76abac187115ea553b97d24f149606a53c4e65a3f1672ccba3cbb8a56c924` | `CanonicalToolManifestV2`, `CanonicalSkillVersionV2`, `canonicalToolManifestV2`, `acceptCanonicalToolManifestV2`, `parseStoredToolManifestV2`, `canonicalSkillVersionV2`, `acceptCanonicalSkillVersionV2`, `parseStoredSkillVersionV2`. |
| `skeleton/runtime/src/platform/registry-identity-ingress-v12-schema.ts` | `cc4607b99cd7501e3f20954c5fb1ab598acbb40b748055e07656ed7d06eb1ddd` | `REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS`, `REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT`, `assertRegistryIdentityIngressV12Schema`. |
| `skeleton/runtime/src/platform/identity-ingress-crypto-v2.ts` | `3984206f62e14a4b9be47ecb697f99415dbf1ba181f652124cbe79010e1743da` | `IdentityIngressInstallationVerifierCryptoV2`, `IdentityIngressCallbackCryptoV2`, `IdentityIngressRequestCryptoV2`, and `createIdentityIngressCryptoV2`; never a B7 substitution. |
| `skeleton/runtime/src/platform/session-execution-v12-schema.ts` | `953c2c53188afaedf4ebf64a49dcc817324c8f6fb0ed3a81e1f38a41ca91d470` | `SESSION_EXECUTION_V12_SCHEMA_OBJECTS`, `SESSION_EXECUTION_V12_SCHEMA_FRAGMENT`, `SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL`, `assertSessionExecutionV12Schema`. |
| `skeleton/runtime/src/platform/session-proof-ledger-v12-schema.ts` | `52ad5c07e1dc5e86b8797064ee99d1e68a9e6b41ddd108117f6a3b43bdc94efc` | `SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS`, `SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT`, `assertSessionProofLedgerV12Schema`. |
| `skeleton/runtime/src/platform/ordinary-admin-mutation-purposes-v12-schema.ts` | `f33b6a46f4feb4da26519597b281fc1dea1c026ad7d6b87582f48d25e390ddab` | `ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS`, `ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT`, `assertOrdinaryAdminMutationPurposesV12Schema`. |

These hashes are snapshot pins, not permission to call unrelated exports. A dependent record lists only the
specific imported export/operation it consumes. Source-hash equality cannot replace semantic key, codec,
role, or SQL-hash entries.

P's complete sandbox-profile owner source and model-profile owner source remain `[A]`; no complete AB digest
can exist without them. The sandbox interface must ultimately carry exact
`(sandbox_profile_id, sandbox_profile_digest, base_image_digest)` parent identity and its canonical profile
bytes/adapter/image/resource/network/guest-contract attribution. The model interface must ultimately carry
the exact canonical `model_profile_digest` source consumed by the authority singleton and model client. This
annex chooses neither missing module/path/hash.

## 9. Exact shared-interface inventory and digest grammar

### 9.1 Closed owner groups, annex ids, and cardinalities

The digest input contains exactly 71 records. It uses the following owner-group order, exact annex id, and
exact group cardinality. A group is neither a prefix nor a namespace: only the literal value in this table is
valid.

| Ordinal | Exact owner group | Exact annex id | Required records |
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

Records occur in table order and then in ascending literal UTF-8 bytes of `slot_id`. Sorting by path,
filesystem enumeration, locale, case-folded text, or source declaration order is invalid. The encoder
requires exactly one occurrence of each slot below, exactly the listed group/annex/kind/operation tuple, and
no other record:

| Exact slot id | Owner group | Record kind | Exact owned export or operation |
|---|---|---|---|
| `P_PROFILE_CODEC` | `P_PROFILE` | `CODEC` | `CanonicalFinalV12SandboxProfile` |
| `P_PROFILE_PARENT` | `P_PROFILE` | `SCHEMA_PARENT` | `platform_sandbox_profiles` |
| `P_MODEL_CODEC` | `P_MODEL` | `CODEC` | `CanonicalFinalV12ModelProfile` |
| `P_MODEL_PARENT` | `P_MODEL` | `SCHEMA_PARENT` | `platform_authority_state_model_profile` |
| `P_SERVICE_NAMESPACE` | `P_SERVICE` | `SCHEMA_PARENT` | `SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_FRAGMENT` |
| `P_SERVICE_SEED_WRITE` | `P_SERVICE` | `WRITER` | `writeFreshPlatformServicePrincipalSeed` |
| `R_ASSET_PARENT` | `R_SESSION_WEB_C_ASSET` | `SCHEMA_PARENT` | `REGISTRY_AGENT_ASSETS_V12_SCHEMA_FRAGMENT` |
| `R_CONFIG_CODEC` | `R_SESSION_WEB_C_ASSET` | `CODEC` | `canonicalResolvedAgentConfigurationV2` |
| `R_CONFIG_PARENT` | `R_SESSION_WEB_C_ASSET` | `SCHEMA_PARENT` | `REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT` |
| `R_IDENTITY_PARENT` | `R_SESSION_WEB_C_ASSET` | `SCHEMA_PARENT` | `REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT` |
| `R_IDENTITY_REQUEST_ROLE` | `R_SESSION_WEB_C_ASSET` | `ROLE_CAPABILITY` | `IdentityIngressRequestCryptoV2` |
| `R_SESSION_PARENT` | `R_SESSION_WEB_C_ASSET` | `SCHEMA_PARENT` | `platform_sessions` |
| `R_SKILL_CODEC` | `R_SESSION_WEB_C_ASSET` | `CODEC` | `canonicalSkillVersionV2` |
| `R_TOOL_CODEC` | `R_SESSION_WEB_C_ASSET` | `CODEC` | `canonicalToolManifestV2` |
| `R_WEB_BINDING_PARENT` | `R_SESSION_WEB_C_ASSET` | `SCHEMA_PARENT` | `web_session_bindings` |
| `R_WEB_CONVERSATION_PARENT` | `R_SESSION_WEB_C_ASSET` | `SCHEMA_PARENT` | `web_conversations` |
| `R_ASSERTION_PARENT` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `SCHEMA_PARENT` | `platform_actor_assertions` |
| `R_ASSERTION_PARTITION` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `ASSERTION_PARTITION` | `RegistryAssertionActionPartitionV12` |
| `R_ASSET_OUTCOME` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `CODEC` | `RegistryAssetCommitOutcomeV12` |
| `R_ASSET_RESULT` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `CODEC` | `RegistryAssetPublishResultV12` |
| `R_AUDIT_PARENT` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `SCHEMA_PARENT` | `platform_actor_audit_events` |
| `R_AUTH_REQUEST_ACCEPTOR` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `ROLE_CAPABILITY` | `RegistryAuthenticatedRequestAcceptorV12` |
| `R_AUTH_SERVICE_ACCEPTOR` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `ROLE_CAPABILITY` | `RegistryAuthenticatedServiceAcceptorV12` |
| `R_CONFIG_OUTCOME` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `CODEC` | `RegistryConfigurationCommitOutcomeV12` |
| `R_CONFIG_RESULT` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `CODEC` | `RegistryConfigurationPublishResultV12` |
| `R_HANDLE_ACCEPTOR` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `ROLE_CAPABILITY` | `RegistryVerifiedWriteHandleAcceptorV12` |
| `R_HANDLE_ISSUER` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `ROLE_CAPABILITY` | `RegistryWriteHandleIssuerV12` |
| `R_HANDLE_ISSUE_REQUEST` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `CODEC` | `RegistryWriteHandleIssueRequestV12` |
| `R_INTEGRITY_PORT` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `ROLE_CAPABILITY` | `RegistryActorFactIntegrityPortV12` |
| `R_OPERATION_PARENT` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `SCHEMA_PARENT` | `web_registry_write_operations` |
| `R_PREPARED_WRITE_RESULT` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `CODEC` | `RegistryPreparedWriteResultV12` |
| `R_SESSION_GENESIS_PORT` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `ROLE_CAPABILITY` | `RegistrySessionGenesisPortV12` |
| `R_SESSION_REQUEST_ACCEPTOR` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `ROLE_CAPABILITY` | `RegistrySessionGenesisRequestAcceptorV12` |
| `R_SESSION_REQUEST_ISSUER` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `ROLE_CAPABILITY` | `RegistrySessionGenesisRequestIssuerV12` |
| `R_SESSION_RESULT` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `CODEC` | `RegistrySessionGenesisResultV12` |
| `R_STORED_AGGREGATE_REOPEN_PORT` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `ROLE_CAPABILITY` | `RegistryStoredActorFactAggregateReopenPortV12` |
| `R_STORED_ASSET_FACT` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `CODEC` | `RegistryStoredAssetPublicationFactV12` |
| `R_STORED_CONFIG_FACT` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `CODEC` | `RegistryStoredConfigurationPublicationFactV12` |
| `R_STORED_FACT_PORT` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `ROLE_CAPABILITY` | `RegistryStoredActorFactIntegrityPortV12` |
| `R_WRITER_ERRORS` | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `CODEC` | `RegistryWriterErrorCodeV12` |
| `R_OP_ASSET_READ` | `R_OPERATIONS` | `READER` | `ASSET_PUBLICATION_STORED_FACT_READ` |
| `R_OP_ASSET_REOPEN` | `R_OPERATIONS` | `REOPEN` | `ASSET_PUBLICATION_REOPEN` |
| `R_OP_ASSET_WRITE` | `R_OPERATIONS` | `WRITER` | `ASSET_PUBLICATION_WRITE` |
| `R_OP_CONFIG_READ` | `R_OPERATIONS` | `READER` | `CONFIGURATION_PUBLICATION_STORED_FACT_READ` |
| `R_OP_CONFIG_REOPEN` | `R_OPERATIONS` | `REOPEN` | `CONFIGURATION_PUBLICATION_REOPEN` |
| `R_OP_CONFIG_WRITE` | `R_OPERATIONS` | `WRITER` | `CONFIGURATION_PUBLICATION_WRITE` |
| `R_CROSS_ASSET_AUDIT` | `R_OPERATIONS_CROSS_GUARDS` | `CROSS_GUARD` | `platform_agent_asset_versions_actor_audit_exact` |
| `R_CROSS_CONFIG_AUDIT` | `R_OPERATIONS_CROSS_GUARDS` | `CROSS_GUARD` | `platform_agent_config_versions_actor_audit_exact` |
| `R_CROSS_CONFIG_CURRENT` | `R_OPERATIONS_CROSS_GUARDS` | `CROSS_GUARD` | `platform_agent_config_versions_publish_agent_current` |
| `A_BINDING_CODEC` | `A_LOCAL` | `CODEC` | `CanonicalBindingV4` |
| `A_BINDING_SCHEMA` | `A_LOCAL` | `SCHEMA_PARENT` | `A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT` |
| `A_DATABASE_PORT` | `A_LOCAL` | `ROLE_CAPABILITY` | `ALocalDatabasePublicationPortV1` |
| `A_FILE_PORT` | `A_LOCAL` | `ROLE_CAPABILITY` | `ALocalFilePublicationPortV1` |
| `A_REPAIR_PORT` | `A_LOCAL` | `ROLE_CAPABILITY` | `ALocalRepairProvenancePortV1` |
| `IMPORTED_PSE_SCHEMA` | `IMPORTED_PSE` | `SCHEMA_PARENT` | `SESSION_EXECUTION_V12_SCHEMA_FRAGMENT` |
| `IMPORTED_PROOF_SCHEMA` | `IMPORTED_PROOF` | `SCHEMA_PARENT` | `SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT` |
| `IMPORTED_ORDINARY_SCHEMA` | `IMPORTED_ORDINARY` | `SCHEMA_PARENT` | `ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT` |
| `B2_CONSUMPTION_TABLE` | `B2_ASSERTION_CONSUMPTION` | `CONSUMPTION_TABLE` | `platform_actor_assertion_consumptions` |
| `B2_REVERSE_RESUME_MUTATION` | `B2_ASSERTION_CONSUMPTION` | `CONSUMPTION_REVERSE` | `SESSION_RESUME_MUTATION_REVERSE` |
| `B2_REVERSE_STEERING_EVENT` | `B2_ASSERTION_CONSUMPTION` | `CONSUMPTION_REVERSE` | `SESSION_MESSAGE_STEERING_EVENT_REVERSE` |
| `B2_REVERSE_TREE_MUTATION` | `B2_ASSERTION_CONSUMPTION` | `CONSUMPTION_REVERSE` | `SESSION_TREE_NAVIGATION_MUTATION_REVERSE` |
| `B2_REVERSE_TURN_MUTATION` | `B2_ASSERTION_CONSUMPTION` | `CONSUMPTION_REVERSE` | `SESSION_MESSAGE_TURN_MUTATION_REVERSE` |
| `B1_GENESIS_REOPEN` | `B1` | `REOPEN` | `classifySessionGenesisV12` |
| `B1_GENESIS_ROLE` | `B1` | `ROLE_CAPABILITY` | `B1SessionGenesisRoleV12` |
| `B1_GENESIS_WRITE` | `B1` | `WRITER` | `writeSessionGenesisV12` |
| `B3_ACTION_WRITE` | `B3` | `WRITER` | `writeActionAttemptV12` |
| `B3_EFFECT_WRITE` | `B3` | `WRITER` | `writeEffectIntentV12` |
| `B3_REOPEN` | `B3` | `REOPEN` | `classifyActionTranscriptEffectV12` |
| `B3_TRANSCRIPT_WRITE` | `B3` | `WRITER` | `writeTranscriptEntryV12` |
| `B4_AGGREGATE_REOPEN` | `B4` | `REOPEN` | `assertFinalV12AggregateReopen` |
| `B4_CATALOG_ROLE` | `B4` | `ROLE_CAPABILITY` | `FinalV12ReadOnlyCatalogRole` |

The slot ids and operation names for still-unwritten modules are `[U]` exact research recommendations, not
claims that their physical bytes exist. Adding, removing, splitting, or combining a shared record requires a
new exact annex and Boss confirmation; a later local annex may own additional private operations only when
they do not cross this interface.

### 9.2 Exact record fields and nested signatures

Each record has exactly these fields in this order:

```text
slot_id
owner_group
annex_id
module_path
owned_export_or_operation
record_kind
projection_columns
parent_keys
constraint_signatures
codec_domain
codec_version
sql_statements
result_enum
error_enum
fact_kind_enum
audit_action_enum
actor_fact_closure_arms
role_capability_signature
assertion_action_partition_sha256
owned_payload_sha256
owner_source_sha256
root_inventory_sha256
joint_interface_id
```

`record_kind` is exactly one of `SCHEMA_PARENT | CODEC | ASSERTION_PARTITION | CONSUMPTION_TABLE |
CONSUMPTION_REVERSE | READER | WRITER | REOPEN | ROLE_CAPABILITY | CROSS_GUARD`. Identifiers use ASCII
`[A-Za-z_][A-Za-z0-9_]{0,127}`. A repository-relative path is UTF-8, 1..4,096 bytes, POSIX-separated, and has
no empty, `.` or `..` component, backslash, absolute form, percent escape, URL scheme, NUL, or normalization.

A projection column contains exactly `(ordinal, column_name, affinity, collation, nullability)`. `ordinal`
is a zero-based `u32` and must equal its vector position. Affinity is exactly `INTEGER | REAL | TEXT | BLOB |
ANY`; collation is exactly empty, `BINARY`, `NOCASE`, or `RTRIM`; nullability is exactly `NOT_NULL |
NULLABLE`.

A parent-key signature contains exactly `(table_name, key_name, foreign_key_timing, columns)`. Timing is
exactly `NONE | IMMEDIATE | DEFERRED`; its columns are projection-column records with dense local ordinals.

A constraint signature contains exactly these fields in order:

```text
constraint_kind       PRIMARY_KEY | UNIQUE | FOREIGN_KEY | CHECK_XOR | REVERSE_GUARD
constraint_id
local_table
local_columns
remote_table
remote_columns
foreign_key_timing    NONE | IMMEDIATE | DEFERRED
semantic_arm
predicate_sql_sha256
```

For `PRIMARY_KEY`/`UNIQUE`, remote fields and semantic arm are empty, timing is `NONE`, and predicate hash is
empty. `FOREIGN_KEY` requires nonempty remote table/columns and `IMMEDIATE` or `DEFERRED`, with empty semantic
arm/predicate. `CHECK_XOR` requires empty remote fields, timing `NONE`, semantic arm exactly
`MUTATION|STEERING_EVENT`, and a nonzero predicate hash. `REVERSE_GUARD` requires both table projections,
timing, one exact semantic arm, and a nonzero predicate hash. Column vectors contain 1..128 identifiers,
preserve physical key order, and cannot repeat.

A SQL statement signature contains exactly `(statement_name, statement_sql_sha256,
bind_projection_sha256, row_projection_sha256)`. Name is an identifier. The SQL hash is always nonzero.
The bind projection hash is nonzero for a statement with binds and empty only for zero binds; the row hash is
nonzero for a row-returning statement and empty only for no rows. A nonempty result/error enum contains
1..256 unique NUL-free UTF-8 literals, each 1..256 bytes, sorted by literal bytes. Canonical emptiness is not
a generic zero-entry alternative: it is legal only under the exact per-kind/slot applicability rules below.

`fact_kind_enum` and `audit_action_enum` use the same closed literal-vector encoding. An actor-fact closure
arm contains exactly `(action, fact_kind, audit_action, closure_mode)`; its first three fields must belong to
the record's exact action/fact/audit vectors, and `closure_mode` is exactly `O_A_E_F`. Arms sort by the first
three fields' literal UTF-8 bytes and are unique. These three fields are assertion-joint semantics, not a
generic extension point; every non-`ASSERTION_PARTITION` record carries their canonical empty vectors.

### 9.3 Exact role-capability token grammar

`role_capability_signature` is a flat, length-framed token vector parsed by this closed prefix grammar. The
field name is historical only: the grammar closes both named data types and role interfaces so a shared DTO
cannot drift while its method surface remains unchanged.

```text
signature       := operation_binding? declaration+
operation_binding := BIND_OPERATION:<Identifier>
declaration     := interface | type_alias
interface       := IFACE:<Identifier> method+ END_IFACE
type_alias      := TYPE:<Identifier> type END_TYPE
method          := METHOD:<Identifier> PARAM_COUNT:<CanonicalU32> parameter*
                   RETURN type END_METHOD
parameter       := PARAM:<Identifier> MODE:VALUE|MODE:CAPABILITY
                   REQUIRED|OPTIONAL type END_PARAM
type            := T_STRING | T_BIGINT | T_BOOLEAN | T_VOID | T_UNKNOWN | T_BYTES
                 | T_REF:<Identifier> | T_STRING_LITERAL:<NonNulUtf8>
                 | T_BOOLEAN_LITERAL:TRUE | T_BOOLEAN_LITERAL:FALSE
                 | owner_type_ref
                 | T_NULLABLE_BEGIN type T_NULLABLE_END
                 | T_PROMISE_BEGIN type T_PROMISE_END
                 | T_READONLY_ARRAY_BEGIN type T_READONLY_ARRAY_END
                 | T_READONLY_RECORD_BEGIN FIELD_COUNT:<CanonicalU32> field* T_READONLY_RECORD_END
                 | T_UNION_BEGIN MEMBER_COUNT:<CanonicalU32> type+ T_UNION_END
field           := FIELD:<Identifier> REQUIRED|OPTIONAL type END_FIELD
owner_type_ref  := T_OWNER_REF_BEGIN OWNER_PATH:<CanonicalRepoPath>
                   OWNER_EXPORT:<Identifier> OWNER_SOURCE_SHA256:<LowerHex64>
                   T_OWNER_REF_END
```

Each grammar terminal is one token; spaces and line breaks above are explanatory and are never token bytes.
`CanonicalU32` is ASCII `0` or `[1-9][0-9]{0,9}` whose parsed value is at most `4294967295`; declared counts
must equal parsed children. Declaration names are byte-sorted and unique. Methods retain declared interface
order and are unique within an interface. Parameters/record fields retain declared order. Union members are
sorted by their complete recursively encoded type bytes and are unique. `T_STRING_LITERAL:` retains exact suffix
bytes because the token is length-framed; it permits 1..256 well-formed UTF-8, NUL-free bytes. `T_BYTES`
means owned `Uint8Array` with fresh-copy getters. All records are read-only; there is no mutable-record token.
Every `T_REF` resolves to a `TYPE` declaration in the same signature except the closed schema-owned external
references `RegistryActorFactActionV12` and `RegistryActorFactKindV12`. No other dangling reference is
allowed. An owner reference resolves the exact repo-relative regular-file path/inode, exact exported type
name, and 32 decoded source-hash bytes; changing any of the three rejects before signature comparison.
`LowerHex64` is exactly 64 lowercase hexadecimal characters and is carried as one token but decoded before
source comparison. If the same named `TYPE` occurs in multiple record signatures, its complete recursively encoded
type bytes must be identical. The complete token vector has 1..8,192 tokens and at most 1 MiB of token bytes.
Any TypeScript source text, free-form token, alias spelling, generic, function overload, index signature,
`any`, or unclosed/count-mismatched form rejects.

Each `ROLE_CAPABILITY` slot has exactly one `IFACE` declaration named by
`owned_export_or_operation`, plus every transitively referenced local `TYPE` declaration. Each of the exact
shared-type `CODEC` slots `R_ASSET_OUTCOME`, `R_ASSET_RESULT`, `R_CONFIG_OUTCOME`, `R_CONFIG_RESULT`,
`R_HANDLE_ISSUE_REQUEST`, `R_PREPARED_WRITE_RESULT`, `R_SESSION_RESULT`, `R_STORED_ASSET_FACT`,
`R_STORED_CONFIG_FACT`, and `R_WRITER_ERRORS` has exactly one root `TYPE` declaration named by
`owned_export_or_operation`, plus transitively referenced local types. Other CODEC slots have zero or one
root `TYPE` according to their separately confirmed codec annex. For every shared type repeated in a role
signature, its bytes must equal the root declaration in its sole CODEC slot. This equality, property order,
literal booleans, bare outcome unions, and method order are checked before any record hash is accepted.

Every `READER`, `WRITER`, and `REOPEN` record begins with exactly one operation-binding token whose suffix
byte-equals that record's `owned_export_or_operation`, followed by exactly one root `IFACE` declaration and
only its transitively referenced local `TYPE` declarations. The interface contains 1..64 exact methods in
source order. ROLE_CAPABILITY/CODEC and every other record kind forbid the binding token. Parameter
names/order/modes/requiredness and each return type are therefore inseparable from the owned operation. An
otherwise legal token vector with a missing/different binding, alternate source interface, extra wrapper
method, omitted parameter, unpinned owner reference, or different return type rejects. For an operation
record, `result_enum` contains only exact returned success/discriminant literals. It is empty if and only if
every bound method has exact `RETURN T_VOID`; if any bound method is non-void it contains 1..256 literals.
A non-void operation with no exact success/discriminant literal is therefore not representable by an empty
vector and must be revised in its own exact API annex before realization. `result_enum` never substitutes for
the method return token. CODEC records are not operation records: a nondiscriminated CODEC type may retain the
canonical empty vector only where its slot-specific rule below says so.

For a realized operation record, the integration gate independently AST-resolves the root IFACE name to
exactly one exported role interface or sole-owner internal role at `module_path` (a function is lowered as a
one-method synthetic interface with its own exact name), lowers every method's complete parameter/return
signature through this grammar, prepends the record's binding token, and requires byte equality. Zero
matches, overloads, two matches, an undeclared wrapper, or a token-only signature with no source declaration
rejects. An unwritten source therefore cannot form a concrete operation record or contribute to the shared
digest.

`P_SERVICE_SEED_WRITE` has an empty result enum, exact byte-sorted error enum
`CORRUPT_STORED_SEED | INVALID_INPUT | SEED_MISMATCH`, and exactly this token vector; it thereby records the
actual `void` writer rather than inventing a success result:

```text
BIND_OPERATION:writeFreshPlatformServicePrincipalSeed
IFACE:writeFreshPlatformServicePrincipalSeed
METHOD:writeFreshPlatformServicePrincipalSeed
PARAM_COUNT:2
PARAM:sql
MODE:CAPABILITY
REQUIRED
T_OWNER_REF_BEGIN
OWNER_PATH:skeleton/runtime/src/platform/control-plane-publication-kernel.ts
OWNER_EXPORT:PublicationMutationSql
OWNER_SOURCE_SHA256:f8d1945eb65877ff433d68004363036113b61dcb813af947e2dd095e42967874
T_OWNER_REF_END
END_PARAM
PARAM:seed
MODE:CAPABILITY
REQUIRED
T_OWNER_REF_BEGIN
OWNER_PATH:skeleton/runtime/src/platform/service-principal-seed-v1.ts
OWNER_EXPORT:PlatformServicePrincipalSeed
OWNER_SOURCE_SHA256:580f2fef7051c2f1fdf3f052548845c2099ca553e285e0f9ded51ab319c78b32
T_OWNER_REF_END
END_PARAM
RETURN
T_VOID
END_METHOD
END_IFACE
```

The source hashes above are the section-8 snapshot pins and invalidate this imported record on drift. Raw
publication-facade/SQLite exceptions remain raw as accepted by that owner; listing its three branded error
codes does not coerce unclassified failures into them.

The section-5 TypeScript blocks are the normative source-shape model for lowering. A named interface with
only readonly data properties lowers to `TYPE` plus one `T_READONLY_RECORD`; an interface with methods lowers
to `IFACE`; a type alias lowers to `TYPE`. `Readonly<{...}>` wrappers are erased only as syntax and produce
one `T_READONLY_RECORD`; property order is preserved. `string`, `bigint`, `boolean`, `void`, `unknown`, and
`Uint8Array` lower only to their like-named terminals. `X | null`, promises, literal strings/booleans,
record unions, and named references lower only through the matching productions above. TypeScript union
source order remains fixed in the future source file, while the digest signature sorts union members by
their complete encoded bytes as required above. No implicit optionality, `undefined`, numeric coercion,
intersection, inheritance, mapped/conditional type, or structural-equivalence shortcut exists.

### 9.4 Per-kind applicability and cardinality

`0` means the field must be the canonical empty value. `1` means exactly one nonempty value. A range is an
inclusive accepted count. `hash` means exactly 32 nonzero raw bytes; `empty` means a zero-length frame.
Universal scalar identity fields, `owned_payload_sha256`, `owner_source_sha256`, and
`root_inventory_sha256` are required for every record.

| Kind | columns | parent keys | constraints | codec pair | SQL statements | results | errors | fact kinds | audit actions | closure arms | role tokens | partition hash | joint id |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| `SCHEMA_PARENT` | 1..512 | 0..128 | 1..1,024 | empty | 0 | 0 | 0 | 0 | 0 | 0 | 0 | empty | empty |
| `CODEC` | 0 | 0..128 | 0 | both nonempty | 0 | 0..256 | 0..256 | 0 | 0 | 0 | 0..8,192 | empty | empty |
| `ASSERTION_PARTITION` | 1..512 | 1..128 | 2..1,024 | empty | 0 | 0 | 0 | exactly 9 | exactly 9 | exactly 9 | 0 | hash | `R_ASSERTION_B2_CONSUMPTION_V1` |
| `CONSUMPTION_TABLE` | exactly 11 | 1..128 | exactly 7 | empty | 0 | 0 | 0 | 0 | 0 | 0 | 0 | hash | `R_ASSERTION_B2_CONSUMPTION_V1` |
| `CONSUMPTION_REVERSE` | exactly 11 | 2..128 | exactly 1 | empty | 0 | 0 | 0 | 0 | 0 | 0 | 0 | hash | `R_ASSERTION_B2_CONSUMPTION_V1` |
| `READER` | 1..512 | 1..128 | 0 | both empty or both nonempty | 1..4,096 | 0 iff all bound returns are `T_VOID`; otherwise 1..256 | 0..256 | 0 | 0 | 0 | 1..8,192 | empty | empty |
| `WRITER` | 1..512 | 1..128 | 0..1,024 | both empty or both nonempty | 1..4,096 | 0 iff all bound returns are `T_VOID`; otherwise 1..256 | 0..256 | 0 | 0 | 0 | 1..8,192 | empty | empty |
| `REOPEN` | 1..512 | 1..128 | 0..1,024 | both empty or both nonempty | 1..4,096 | 0 iff all bound returns are `T_VOID`; otherwise 1..256 | 0..256 | 0 | 0 | 0 | 1..8,192 | empty | empty |
| `ROLE_CAPABILITY` | 0 | 0 | 0 | empty | 0 | 0 | 0 | 0 | 0 | 0 | 1..8,192 | empty | empty |
| `CROSS_GUARD` | 0 | 1..128 | exactly 1 | empty | 0 | 0 | 0 | 0 | 0 | 0 | 0 | empty | empty |

For `R_ASSERTION_PARTITION`, the three nine-entry vectors are exactly the section-4.1 fact/audit arrays and
section-4.3 closure-arm vector; no other ASSERTION_PARTITION slot exists. Its result, error, role-token, SQL,
and codec fields are empty as shown, so it cannot smuggle the separately owned operation API surface.

The following shared CODEC enum vectors are additionally exact. Each displayed vector is already in the
required ascending literal-byte order; all unlisted result/error vectors for these slots are empty:

| Slot | Exact result enum | Exact error enum |
|---|---|---|
| `R_ASSET_OUTCOME` | `COMMIT_OUTCOME_UNKNOWN`, `CONTENT_CONVERGED_NO_CAUSAL_PROOF`, `CORRUPT_STORED_STATE`, `EXACT_COMMITTED`, `EXACT_ROLLED_BACK`, `ROLLED_BACK_CONTENT_DIGEST_COLLISION`, `ROLLED_BACK_ID_COLLISION` | empty |
| `R_CONFIG_OUTCOME` | `COMMIT_OUTCOME_UNKNOWN`, `CORRUPT_STORED_STATE`, `EXACT_COMMITTED`, `EXACT_ROLLED_BACK`, `ROLLED_BACK_ID_COLLISION`, `ROLLED_BACK_REVISION_LOST` | empty |
| `R_ASSET_RESULT` | `CONTENT_EXISTS`, `PUBLISHED`, `REPLAYED` | empty |
| `R_CONFIG_RESULT` | `PUBLISHED`, `REPLAYED` | empty |
| `R_SESSION_RESULT` | `CREATED`, `REPLAYED` | empty |
| `R_HANDLE_ISSUE_REQUEST` | empty | empty |
| `R_PREPARED_WRITE_RESULT` | empty | empty |
| `R_STORED_ASSET_FACT` | empty | empty |
| `R_STORED_CONFIG_FACT` | empty | empty |
| `R_WRITER_ERRORS` | empty | `COMMIT_OUTCOME_UNKNOWN`, `CONTENT_DIGEST_COLLISION`, `CORRUPT_STORED_STATE`, `CURSOR_EXPIRED`, `FORBIDDEN`, `IDEMPOTENCY_EXPIRED`, `ID_COLLISION`, `INACTIVE_PARENT`, `INVALID_CURSOR`, `INVALID_INPUT`, `NOT_FOUND`, `RESOLUTION_REJECTED`, `REVISION_CONFLICT`, `UNAUTHENTICATED`, `UNAVAILABLE`, `VERSION_EXHAUSTED` |

For those ten shared CODEC slots, parent keys are exactly empty, the codec domain/version are each exactly
one nonempty scalar selected by the later API-byte annex, SQL is empty, and the role-token vector is
nonempty with exactly the declarations required by section 9.3. This slot-specific rule narrows the general
CODEC row; it does not permit a DTO to acquire a parent key or an arbitrary auxiliary declaration. In
particular, the table's empty vectors for nondiscriminated `R_HANDLE_ISSUE_REQUEST`,
`R_PREPARED_WRITE_RESULT`, `R_STORED_ASSET_FACT`, and `R_STORED_CONFIG_FACT` are CODEC applicability, not a
waiver that permits a non-void READER/WRITER/REOPEN operation to carry an empty result enum.

The `B2_CONSUMPTION_TABLE` seven constraints are exactly: primary key `assertion_id`; unique Session+mutation;
unique Session+provider tuple; the closed XOR; immediate assertion FK; immediate mutation FK; deferred event
FK. Each B2 reverse slot has exactly one `REVERSE_GUARD`, respectively semantic arm
`MUTATION:SESSION_RESUME`, `STEERING_EVENT:SESSION_MESSAGE`,
`MUTATION:SESSION_TREE_NAVIGATION`, or `MUTATION:SESSION_MESSAGE`. Each carries the section-4 eleven-column
projection in physical order and the same partition hash. Each of the three R cross-guard slots carries
exactly its like-named trigger constraint and no other trigger.

All vectors are bounded as shown; a record is at most 16 MiB after framing. The complete 71-record preimage
is at most 512 MiB. Exceeding a count/byte bound rejects before allocation or hashing.

### 9.5 Exact hashing boundary and length framing

Definitions:

```text
u32be(n)       four-byte unsigned big-endian integer; n is 0..4294967295
bytes(s)       exact UTF-8 bytes of validated text s
frame(b)       u32be(b.length) || b
text(s)        frame(bytes(s))
vector(items)  u32be(items.length) || frame(item_0) || ... || frame(item_n)
maybe32(h)     frame(empty) or frame(exactly 32 raw bytes)
raw32(h)       exactly 32 decoded bytes, never hexadecimal text
```

Nested records encode their listed fields in listed order with `text`, `u32be`, `vector`, `maybe32`, or
`raw32` according to type. The interface record is exactly:

```text
text(slot_id) || text(owner_group) || text(annex_id) || text(module_path)
|| text(owned_export_or_operation) || text(record_kind)
|| vector(projection_column_records) || vector(parent_key_records)
|| vector(constraint_signature_records) || text(codec_domain) || text(codec_version)
|| vector(sql_statement_records) || vector(result_enum_text_records)
|| vector(error_enum_text_records) || vector(fact_kind_enum_text_records)
|| vector(audit_action_enum_text_records) || vector(actor_fact_closure_arm_records)
|| vector(role_capability_text_tokens)
|| maybe32(assertion_action_partition_sha256)
|| raw32(owned_payload_sha256) || raw32(owner_source_sha256)
|| raw32(root_inventory_sha256) || text(joint_interface_id)
```

`owner_source_sha256` hashes the exact raw regular-file bytes read from `module_path` after repository-root
containment and native-realpath identity checks: no decoding, newline conversion, BOM removal, source-map
substitution, bundling, normalization, or generated equivalent. A symlink path rejects. The same module may
legitimately supply several records with the same source hash.

Each statement SQL hash is SHA-256 over the exact UTF-8 bytes of the JavaScript string passed to the one
driver `prepare` call. No trim, SQL normalization, comment removal, semicolon insertion/removal, newline
conversion, `sqlite_schema.sql` reserialization, or concatenated multi-statement string is allowed. Schema
and cross-guard object payloads instead frame, in install order, exact `(object_type, object_name,
table_name, SQL-string-bytes)` supplied to the fragment executor.

`owned_payload_sha256` is domain-separated by record kind:

- schema/consumption-table/cross-guard: hash the framed exact object vector above;
- codec: hash `ASCII("agent-platform/final-v12/codec-contract/v1") || 0x00`, codec domain/version, and the
  complete separately confirmed ordered golden-input/output/error vector;
- assertion partition: the section-4 domain-separated joint-semantics preimage containing the raw 302-byte
  partition hash plus exact fact/audit/closure-arm vectors;
- consumption reverse: hash its exact projection, parent, constraint, partition-hash, and semantic-arm
  encodings under `ASCII("agent-platform/final-v12/consumption-reverse/v1") || 0x00`;
- reader/writer/reopen: hash the exact SQL-statement vector, result/error vectors, and role token vector under
  `ASCII("agent-platform/final-v12/operation-contract/v1") || 0x00`; and
- role capability: hash the exact token vector under
  `ASCII("agent-platform/final-v12/role-capability/v1") || 0x00`.

The payload preimage never contains its own hash. Closed enum vectors use ascending literal UTF-8 byte order;
SQL statements use declared execution order. Every hash is decoded from exactly 64 lowercase hexadecimal
characters and cannot be all zero.

The complete shared-interface preimage is exactly:

```text
ASCII("agent-platform/final-v12/shared-interface-digest/v1") || 0x00
|| raw32(root_inventory_sha256)
|| u32be(71)
|| frame(record_0) || ... || frame(record_70)
```

Every record must repeat the header's one root-inventory hash. The digest is `SHA-256(preimage)` and the
future exported symbol is exactly `FINAL_V12_SHARED_INTERFACE_DIGEST_V1`. Missing/extra/duplicate slots,
wrong group/annex/kind/operation, applicability or cardinality error, unresolved path/hash, source drift,
joint-set mismatch, or sort deviation rejects before hashing. Prose, absolute paths, timing results,
filesystem `dev:ino`, timestamps, and the future global SQLite object enumeration are excluded.

### 9.6 Acyclic digest artifact ownership

The 71-record set contains no `ROOT_CATALOG`, digest-artifact, encoder, loader, test, or gate record. This is
required, not an omission. The exact dependency direction is:

```text
canonical semantic root inventory -> root_inventory_sha256
semantic owner sources + exact 71 records + root_inventory_sha256 -> shared-interface digest D
D + root_inventory_sha256 -> derived constant source bytes -> derived source hash
derived source + catalog raw file + encoders/loaders/gate + every production/nonproduction closure -> closure receipt
later final manifest -> pins root_inventory_sha256, D, derived source hash, and closure-receipt hash
```

`[A]` The recommended derived source candidate is
`skeleton/runtime/src/platform/final-v12-shared-interface-digest-v1.ts`; its path still needs exact-hash Boss
confirmation. It has zero imports and exports only the lowercase-hex constants
`FINAL_V12_SHARED_INTERFACE_DIGEST_V1` and `FINAL_V12_DEPLOYABLE_ROOT_INVENTORY_SHA256_V1`. Its canonical raw
source template is fixed by its later artifact annex after both values exist. Its raw source hash is computed
after D and is never an `owner_source_sha256`, root entry source hash, launcher-owner hash, or input to D.
It may be a transitive dependency but may not be a deployable root or launcher owner.

The catalog semantic hash does not contain the raw catalog-file hash. The raw catalog hash, derived constant
source hash, digest encoder, catalog parser, integration gate, and any loader/helper source hashes appear
only in the post-D closure receipt specified in section 10.5. That receipt does not feed back into the root
inventory or D and does not contain its own raw-file hash. Any attempted self-reference, fixed-point search,
placeholder hash, generated-source-before-D path, or second digest artifact rejects.

### 9.7 Current resolvability ledger

| Group/artifact | Current state | Why no final record or artifact exists yet |
|---|---|---|
| `P_PROFILE` | `[A] BLOCKED` | Final canonical profile owner path/export/source hash is unselected. |
| `P_MODEL` | `[A] BLOCKED` | Final canonical model-profile owner path/export/source hash is unselected. |
| `P_SERVICE` | `[V] PINNED INPUT` | Current #49/#50 sources are pinned; final root and operation record remain. |
| `R_SESSION_WEB_C_ASSET` | `[U] PARTIAL` | #51/#53/#54 imports are pinned; R Session/Web bytes do not exist. |
| `R_ASSERTION_ACTION_OPERATION_AUDIT` | `[U] SPECIFIED` | Contract slots are fixed; source/DDL/API bytes do not exist. |
| `R_OPERATIONS` | `[U] SPECIFIED` | Six asset/config purpose-operation slots are fixed; reader/writer/reopen SQL/factory bytes do not exist. |
| `R_OPERATIONS_CROSS_GUARDS` | `[A] BLOCKED` | Exact group/annex/three records are fixed; physical module path/SQL bytes remain unselected. |
| `A_LOCAL` | `[A] BLOCKED` | Exact A-local bytes/path/hash are a later annex. |
| imported PSE/proof/ordinary | `[V] PINNED INPUT` | Current sources are pinned; final records still require the root hash. |
| `B2_ASSERTION_CONSUMPTION` | `[U] SPECIFIED` | Five slots/topology are fixed; module/DDL/guard SQL bytes do not exist. |
| `B1`, `B3`, `B4` | `[A] BLOCKED` | Physical modules and exact SQL/API/reopen bytes do not exist. |
| root inventory | `[A] BLOCKED` | Final root/nonproduction classifications, launch declarations, and allow maps do not exist. |
| derived digest source/closure receipt | `[A] BLOCKED` | They are post-D artifacts and cannot precede the missing inputs. |

Therefore this draft publishes **no** value for `FINAL_V12_SHARED_INTERFACE_DIGEST_V1`. Empty, zero,
placeholder, partial, prose-derived, locally guessed, R-only/B2-only, or self-referential values are invalid.

## 10. Canonical deployable-root catalog interface

### 10.1 Format and ownership

`[A]` The final catalog path is not selected by existing authority. This draft recommends the candidate:

```text
skeleton/runtime/final-v12-deployable-root-inventory-v1.json
```

The path remains **pending a later exact-hash Boss confirmation** and must not be created or referenced as
authority from this draft. The catalog is gate input, not a product runtime configuration or user-editable
allowlist.

The semantic catalog interface is exactly:

```ts
export type FinalV12DeployableRootKind =
  | "BUNDLE"
  | "CHILD_PROCESS"
  | "CLI"
  | "DATA_LOADER"
  | "DYNAMIC_IMPORT"
  | "INITIALIZER"
  | "NATIVE_ADDON"
  | "PROGRAMMATIC_LOADER"
  | "RUNTIME"
  | "VM_GUEST"
  | "WEB"
  | "WORKER";

export type FinalV12LaunchDeclarationKind =
  | "ARGV_ENTRY"
  | "ARGV_PRELOAD"
  | "AST_LOADER"
  | "BUNDLE_CONFIG"
  | "NATIVE_BINDING"
  | "OS_LAUNCHER"
  | "PACKAGE_BIN"
  | "PACKAGE_ENTRY"
  | "PACKAGE_SCRIPT"
  | "RAW_DATA"
  | "VM_CONFIG";

export type FinalV12NonProductionLaunchClass =
  | "BUILD"
  | "TEST";

export interface FinalV12LaunchDeclarationV1 {
  readonly kind: FinalV12LaunchDeclarationKind;
  readonly ownerPath: string;
  readonly ownerSourceSha256: string;
  readonly selector: string;
  readonly descriptorBytesSha256: string;
}

export interface FinalV12DeployableRootInventoryEntryV1 {
  readonly rootId: string;
  readonly kind: FinalV12DeployableRootKind;
  readonly packagePath: string;
  readonly entryPath: string;
  readonly entrySourceSha256: string;
  readonly launchDeclarations: readonly FinalV12LaunchDeclarationV1[];
}

export interface FinalV12NonProductionLaunchV1 {
  readonly launchId: string;
  readonly classification: FinalV12NonProductionLaunchClass;
  readonly packagePath: string;
  readonly entryPath: string;
  readonly entrySourceSha256: string;
  readonly launchDeclarations: readonly FinalV12LaunchDeclarationV1[];
}

export interface FinalV12AllowedDirectImporterV1 {
  readonly importerPath: string;
  readonly importerSourceSha256: string;
}

export interface FinalV12AuthorityOwnerAllowMapV1 {
  readonly ownerId: string;
  readonly ownerPath: string;
  readonly ownerSourceSha256: string;
  readonly allowedDirectImporters: readonly FinalV12AllowedDirectImporterV1[];
  readonly allowedProductionRootIds: readonly string[];
}

export interface FinalV12DeployableRootInventoryV1 {
  readonly format: "agent-platform-final-v12-deployable-root-inventory/v1";
  readonly roots: readonly FinalV12DeployableRootInventoryEntryV1[];
  readonly nonProductionLaunches: readonly FinalV12NonProductionLaunchV1[];
  readonly authorityOwners: readonly FinalV12AuthorityOwnerAllowMapV1[];
}
```

JSON bytes use UTF-8 without BOM, LF only, two ASCII spaces per nesting level, no trailing whitespace, one
terminal LF, double-quoted strings with only the required JSON escapes, no escaped solidus, and object keys
in the interface order above. Roots are sorted by `rootId`; nonproduction launches by `launchId`; authority owners by `ownerId`; launch
declarations by `(ownerPath, kind, selector)`; direct importers by `importerPath`; allowed root ids by
`rootId`, always using ascending literal UTF-8 bytes. Every such key is unique in its vector.

The final catalog has 1..4,096 roots, 0..4,096 nonproduction launches, and 1..4,096 authority owners. A root
or nonproduction launch has 1..64 launch declarations; an
authority owner has 0..4,096 direct importers and 0..4,096 allowed production roots. Identifiers are at most
128 ASCII bytes, selectors are 1..4,096 UTF-8 bytes, paths are 1..4,096 bytes under section 9's path grammar,
and canonical raw JSON is at most 64 MiB. Hashes are lowercase 64-hex and nonzero. Unknown/duplicate keys,
comments, numeric values, globs, directories, symlink spellings, disabled/optional records, or exceeded
bounds reject before allocation or hashing.

The sole path exception is `packagePath`: a package rooted at `repoRoot` is spelled exactly `.`, while every
other package uses the section-9 repository-relative path grammar. The sentinel `.` is invalid for every
other path field and resolves only to the already-verified `repoRoot`; it is never joined before that check.

### 10.2 Deterministic root, nonproduction-launch, and owner identities

The declaration-vector digest is:

```text
SHA-256(
  ASCII("agent-platform/final-v12/launch-declarations/v1") || 0x00
  || vector(each declaration as text(kind) || text(ownerPath)
            || raw32(ownerSourceSha256) || text(selector)
            || raw32(descriptorBytesSha256))
)
```

The exact kind slug is the lower-case kind with `_` replaced by `-`. `rootId` is not caller-selected. It is:

```text
kind_slug || "-" || first_24_lowercase_hex_chars(SHA-256(
  ASCII("agent-platform/final-v12/deployable-root-id/v1") || 0x00
  || text(kind) || text(packagePath) || text(entryPath)
  || raw32(declaration_vector_sha256)
))
```

The resulting id must match `[a-z0-9]+(?:-[a-z0-9]+)*`; a 96-bit prefix collision rejects the entire
catalog and requires a new confirmed format version, never an ad-hoc longer suffix. A nonproduction launch
id is also derived, never authored:

```text
"nonprod-" || class_slug || "-" || first_24_lowercase_hex_chars(SHA-256(
  ASCII("agent-platform/final-v12/nonproduction-launch-id/v1") || 0x00
  || text(classification) || text(packagePath) || text(entryPath)
  || raw32(declaration_vector_sha256)
))
```

That value is `launchId`; `class_slug` lowercases ASCII without locale and replaces `_` with `-`, so the id
obeys `[a-z0-9]+(?:-[a-z0-9]+)*`. A 96-bit
collision has the same whole-catalog failure rule as `rootId`. A production `rootId` and nonproduction
`launchId` are disjoint by prefix and no entry/declaration vector may occur in both sets.

`ownerId` is likewise derived, never authored:

```text
"owner-" || first_24_lowercase_hex_chars(SHA-256(
  ASCII("agent-platform/final-v12/source-owner-id/v1") || 0x00 || text(ownerPath)
))
```

The same owner path/inode cannot appear twice. The derived values in JSON must byte-equal recomputation.

One semantic launch surface receives exactly one catalog classification: one production root kind or one
nonproduction `BUILD | TEST` class, never both. Exactly two post-D support surfaces are excluded from the
semantic catalog and are closed only by section 10.5's integration-gate launch record: the sole
source-owner integration-gate package-script launcher and the sole probe-helper `CHILD_PROCESS` surface
owned by that gate. They are different observations with different owners/selectors and can never collapse
to one declaration. Production syntactic evidence uses this descending priority:

```text
NATIVE_ADDON > VM_GUEST > CHILD_PROCESS > WORKER > DYNAMIC_IMPORT
> PROGRAMMATIC_LOADER > DATA_LOADER > BUNDLE
> INITIALIZER > WEB > CLI > RUNTIME
```

The section-10.3.2 direct-terminal `.node` wrapper, VM boot config, child-process creation, Worker creation,
literal dynamic import/CJS, programmatic module APIs, raw-data loader, and bundle config determine the first
eight kinds directly; a transitive native dependency never creates a `NATIVE_ADDON` root. A terminal with
one of those first eight syntactic kinds forbids `FINAL_V12_DEPLOYABLE_KIND`. Only a direct production
package/OS/argv terminal with none of the first eight observations must contain exactly one source-owned
literal declaration `FINAL_V12_DEPLOYABLE_KIND` equal to `INITIALIZER | WEB | CLI | RUNTIME`;
`package.json.bin` in that marker-selected branch additionally requires `CLI`. A missing required marker,
marker on a syntactic-kind terminal, two markers, or disagreement rejects. Priority resolves
only multiple syntactic observations of the same launch surface; it never overrides two explicit markers.
All declarations resolving to the same `(kind, packagePath, entryPath)` are collected before its id is
derived, so adding/removing a launcher changes the id and catalog hash.

The marker has one accepted AST form: a top-level ESM named export containing one `const` declarator whose
identifier is exactly `FINAL_V12_DEPLOYABLE_KIND`, with no type annotation, assertion, wrapper, or sibling
declarator, and whose initializer is one direct string literal from the four values above. Equivalently, its
source skeleton is `export const FINAL_V12_DEPLOYABLE_KIND = "<value>";`; quote style and trivia may differ
only because the complete raw variable-statement range is selected and hashed as
`PACKAGE_ENTRY / BYTES:<start>:<length>`. A re-export, CommonJS assignment, alias, computed name, template,
conditional, imported value, `as const`, two declarations in one file, marker outside the terminal entry, or
the same identifier anywhere else in repository source rejects. Thus the marker observation, its terminal
file, selector, and chosen kind are independently reproducible; a catalog kind cannot create the marker.

Nonproduction classification is an exact Boss-confirmed allowlist inside this one catalog, not a script-name
heuristic. Every such entry carries the same terminal entry/hash and complete declaration vector as a root.
`BUILD` and `TEST` entries must be production-unreachable. The exact integration-gate package-script surface
and its exact probe-helper child surface are neither roots nor nonproduction catalog entries. The first
owner/hash/selector/entry is recorded once under `SOURCE_OWNER_INTEGRATION_GATE`; the second is recorded once
as the gate-owned probe-helper launch record. Each is subtracted only after independent discovery byte-equals
its distinct post-D record, and neither record can match or waive any third surface. A changed class,
undeclared test/build command, or relabeling a production surface as nonproduction changes the catalog hash
and requires a new exact confirmation; the gate never infers class from `test`, `dev`, or another name.

### 10.3 Repository/package containment and complete discovery scope

`repoRoot` is the native realpath of `git rev-parse --show-toplevel` and must equal the expected checkout
root used by the gate. Discovery walks every directory entry beneath it without following symlinks. It
excludes only `.git/**` and any path containing a `node_modules` component from repository-source discovery;
a symlink, unreadable entry, socket/device/FIFO, case-colliding path, or realpath escape fails rather than
being silently skipped. Installed bare-package closure is inspected separately under each package's exact
`node_modules`.

The package set is every regular `package.json` found by that walk. `packagePath` is exactly its containing
repository-relative directory, using the root-package sentinel above when applicable. `entryPath`, every launch owner, authority owner, and direct importer is a
regular file inside `repoRoot`; each root entry is also realpath-contained in its declared `packagePath`.
Two textual paths resolving to one `dev:ino`, or one path resolving to another case/Unicode spelling, fail.

The independent discovery algorithm is closed and runs in this exact order:

1. Walk the full repository scope above and parse every `package.json`. Every `scripts` member and every
   `bin` member is a launch surface. `main` is a dependency entry only when reached by a bare-package edge;
   it is not silently promoted to a root. `imports` and `exports` remain forbidden by section 11.
2. Enumerate every checked-in executable-bit or shebang wrapper and every descriptor whose repo-relative
   basename is exactly `Dockerfile`, begins `Dockerfile.`, or is exactly `Procfile`, `compose.yml`,
   `compose.yaml`, `docker-compose.yml`, or `docker-compose.yaml`, plus suffixes `.service`, `.socket`,
   `.timer`, `.plist`, `.container`, `.kube.yml`, `.kube.yaml`, `.vm.json`, `.vm.yml`, `.vm.yaml`, and the
   exact bundle-config basename grammar `(esbuild|rollup|vite|webpack).config.(js|cjs|mjs|ts|cts|mts)`.
   These and only these checked-in descriptor grammars are accepted in v1; an external or differently named
   launcher has no authority until a new exact annex revises the grammar. The exact section-10.5
   probe-helper coordinate is the sole carve-out: its executable-bit/native-magic observation is attached
   as evidence to its one gate-owned `CHILD_PROCESS` support surface and is not emitted as a second standalone
   OS-launch surface. This carve-out activates only after coordinate, raw hash, gate call selector, empty
   argument/environment vectors, and helper record all byte-equal the receipt; any other executable remains
   subject to this step.
3. Parse every command in those owners with sections 10.3.1 and 10.3.3's closed literal script/argv and
   descriptor parsers. They record the executable, every terminal entry, every argument, `--import`,
   `--require`, environment assignment/unset, npm-bin resolution, and wrapper hop. Wrapper expansion is
   inode-cycle-free, has at most 128 hops, and each
   simple command ends in the exact terminal set selected below; every hop contributes a launch declaration
   with full owner/source/selector/selected-byte hashes.
4. Parse every repository source file with extension `.ts | .tsx | .mts | .cts | .js | .jsx | .mjs | .cjs`
   using the same independent AST/CJS resolver. Produce a launch surface for every literal dynamic/CJS
   entry, Worker, child, VM, direct-terminal native wrapper, programmatic loader, bundle entry, data loader,
   and code-generator entry, including the exact gate-owned probe-helper child form below. Other native observations are transitive closure edges or explicit unowned
   surfaces under section 10.3.2, never roots. Static imports are closure edges, not roots. Nonliteral or
   unresolved targets reject rather than disappear from the vector.
5. For each code-generator edge, require literal generator input and output paths; hash the generator owner,
   command/source selector, every input, and every generated output. Then recursively enumerate every reached
   regular JSON, HTML, native, generated, bundle, guest, executable, and other raw asset. Directory, glob,
   runtime-discovered, missing, or unowned outputs reject.
6. Canonicalize each discovered launch surface as `(declaration_kind, owner_path, owner_source_sha256,
   selector, descriptor_bytes_sha256, package_path, terminal_entry_path, terminal_entry_source_sha256)`,
   sort by those fields' literal bytes, and reject duplicates with unequal evidence. Flatten the catalog's
   root and nonproduction declaration vectors to the same shape. Remove exactly one post-D integration-gate
   `PACKAGE_SCRIPT` surface and exactly one post-D probe-helper `CHILD_PROCESS` surface, independently and
   only after each byte-equals its differently typed record in section 10.5; a missing, duplicate, swapped,
   or partially equal record rejects. Before that receipt exists, no realized final gate/digest claim is
   possible. The remaining two vectors must be exactly equal
   in both directions before root/launch ids are derived. This is the one discovery result; a second manual
   entry list, ignored script, sampled directory, or catalog parser used as its own oracle is invalid.

#### 10.3.1 Closed package-script, shell, npm-bin, and Node argv grammar

The v1 package-script parser consumes the decoded JSON string but retains a byte map back to the strict raw
JSON lexer. It accepts only this grammar; the displayed ASCII spaces are exactly one U+0020 byte and are
required. Leading/trailing space, tab, CR/LF, two adjacent separators, and an empty word reject.

```text
script          := simple_command (SP "&&" SP simple_command){0,255}
simple_command  := word (SP word){0,1023}
word            := bare | single_quoted | double_quoted
single_quoted   := "'" single_body "'"
double_quoted   := '"' double_body '"'
```

`bare` is 1..4,096 bytes of well-formed NFC UTF-8 with no Unicode whitespace, NUL, control byte, quote,
backslash, dollar, backtick, semicolon, pipe, ampersand, redirect, parenthesis, brace, bracket, glob byte
`*|?|!`, tilde, or comment byte `#`; the unquoted exact token `&&` is reserved to the production above.
`single_body` is 1..4,096 well-formed NFC UTF-8 bytes other than single quote, NUL, CR, or LF and is decoded
literally. `double_body` has the same bounds but additionally excludes double quote, backslash, dollar, and
backtick; it is also decoded literally. Adjacent atom concatenation (`a"b"`, `'a'b`), every escape sequence,
and an empty quoted word reject. Thus quoting changes token boundaries only; it never enables expansion.
The decoded script is at most 1 MiB. `||`, `;`, a single `&`, pipeline, redirect, heredoc, background job,
subshell, function, assignment expansion, command/process substitution, glob, brace expansion, `eval`, and
platform branch are outside the grammar and fail the entire discovery rather than being skipped.

Each simple command is independently lowered after one optional exact `env` wrapper:

```text
lowered_command    := payload
                    | "env" (SP "-u" SP EnvName)* (SP assignment)* SP payload
payload            := "node" (SP word)* | LockSelectedNpmBin (SP word)*
assignment         := EnvName "=" LiteralValue
EnvName            := [A-Z_][A-Z0-9_]{0,127}
```

All `-u` pairs precede assignments, names are unique across both sets, `-uNAME`, `--unset`, `--ignore-environment`,
an assignment without a value, and an `env` with no payload reject. `LiteralValue` is the already decoded
remainder of that one word after the first `=` and may be empty. Assignment of `NODE_OPTIONS`, `NODE_PATH`,
`NODE_PRESERVE_SYMLINKS`, `NODE_REPL_EXTERNAL_MODULE`, or `TSX_TSCONFIG_PATH` rejects; literal unsetting is
recorded and remains subject to the trusted-parent preflight. This admits the current exact form
`env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 ...` without admitting a generic
shell. The whole script, each command, wrapper, option, and terminal/preload token retains its exact selector;
changing an unset, assignment, quote, chain position, or otherwise unused argument changes launch evidence.

After `env`, the executable is exactly `node` or one lock-selected npm bin. The `node` token must resolve to
the native-realpath executable whose raw hash and version occur in section 10.5's execution-target record;
`nodejs`, an absolute/relative substitute, shell shim, or PATH-selected second binary rejects. Before the
first entry operand, Node argv accepts only these spellings:

```text
--experimental-import-meta-resolve
--import <LiteralSpecifier>       --import=<LiteralSpecifier>
--require <LiteralSpecifier>      --require=<LiteralSpecifier>
-r <LiteralSpecifier>
--test
```

Options keep source order; each preload value is nonempty, literal, independently resolved, and recorded as
`ARGV_PRELOAD`: `--import` uses `NODE_IMPORT_PRELOAD` with the target ESM conditions, while `--require` and
`-r` use `NODE_REQUIRE_PRELOAD` with the target CJS conditions. `--test` occurs at most once. Without
`--test`, exactly one positional repo-contained regular
entry is required and 0..1,023 later words are opaque application arguments covered by the complete command
descriptor; after terminal selection they are never reinterpreted as Node options. With `--test`, one or more positional repo-contained regular test entries are required and each
becomes a separate `TEST` launch surface in argv order. Implicit test discovery, stdin, `-e`/`--eval`, `-p`,
`--`, loader/inspect/watch/permission flags before terminal selection, or a terminal/test operand that is a
directory, glob, missing, or unresolved rejects. The terminal declaration is `ARGV_ENTRY`; section 10.2 then
selects exactly one syntactic-kind terminal with no marker, ordinary marker-selected production entry, or
Boss-confirmed `TEST` class.
`--import tsx --test ...`, the current `--experimental-import-meta-resolve`, and their current ordering are
therefore literal accepted cases, not examples from which other Node flags are inferred.

A bare non-Node executable is never resolved from ambient PATH or `node_modules/.bin`. The parser uses the
owning repository package's strict `dependencies`/`devDependencies`, nearest governing lockfile, exact lock
node, installed package manifest, and its string-or-object `bin` member. Exactly one package instance and one
bin target must own the exact command name; the derived native-realpath target must stay within that instance
and byte-equal its manifest spelling. The `.bin` shim/symlink is evidence only and is never followed as
authority. `npm`, `npx`, `pnpm`, `yarn`, `bun`, a global bin, duplicate bin name, missing lock node, package
script recursion, and an undeclared/transitive-only command reject.

V1 has exactly two npm-bin semantic adapters because they are the only forms in the pinned current package:

- lock-selected `tsx` with package name/bin name both exactly `tsx` accepts exactly one first positional
  repo-contained source entry and then opaque application arguments. The installed bin and its complete
  transitive preload closure are wrapper evidence; the source operand is the initial `ARGV_ENTRY` and owns
  its section-10.2 syntactic observation, production marker, or nonproduction class;
- lock-selected `typescript` bin `tsc` accepts only argv `--noEmit`. Its lock-selected installed bin target is
  the terminal entry and the surface is eligible only for a Boss-confirmed `BUILD` classification; it can
  never be a production root.

Any other npm bin is recorded with its installed bin target as terminal but is unclassifiable in v1 and
therefore makes the root/nonproduction equality fail until a later exact-hash annex adds one named adapter.
No catalog row, script name, or manual allow entry can expand this parser.

Every package script attaches one `PACKAGE_SCRIPT` declaration selecting the complete manifest string. Each
command/token additionally uses the exact decoded substring selector defined below, so a chained script with
multiple Node test entries yields one surface per terminal, each retaining the whole-script declaration plus
only its own wrapper/preload/entry declarations. Command order is never collapsed into a set.

#### 10.3.2 Closed source/descriptor AST lowering and terminal choice

The source scanner resolves callee provenance through ESM/CJS imports and an acyclic chain of immutable
single-assignment `const` identifier or namespace-property aliases. Reassignment, computed property, spread,
getter/proxy, wrapper function, mutable/destructured alias, scope shadow, two possible bindings, or unresolved
type/value provenance rejects. Each accepted observation's selector is the `BYTES` range of the complete
outermost AST expression, measured in raw owner UTF-8 bytes; comments and whitespace inside that range remain
hashed. These are the only accepted launch-producing forms:

| Semantic form | Exact accepted AST/API shape | Terminal entry and declaration/root kind |
|---|---|---|
| dynamic ESM/CJS | `import(LiteralSpecifier)`; or a non-top-level direct `require(LiteralSpecifier)` whose binding is the module-local CJS require | independently resolved target; `AST_LOADER / DYNAMIC_IMPORT` |
| Worker | `new Worker(LiteralPathOrImportMetaUrl, ClosedWorkerOptions?)` from `node:worker_threads` | resolved worker module; `AST_LOADER / WORKER` |
| child module | `fork(LiteralPathOrImportMetaUrl, LiteralArgArray?, ClosedForkOptions?)` from `node:child_process` | resolved module; `AST_LOADER / CHILD_PROCESS` |
| child argv | `spawn|spawnSync|execFile|execFileSync` from `node:child_process`, with exact `process.execPath|"node"|lock-selected npm-bin`, a literal string array, and `ClosedExecOptions` | recursively lowered by section 10.3.1's Node/npm-bin argv rules; `AST_LOADER / CHILD_PROCESS` |
| post-D probe helper | only in the exact `SOURCE_OWNER_INTEGRATION_GATE` file: `spawnSync(LiteralProbeHelperExecutable, [], ClosedProbeHelperOptions)` from `node:child_process` | section-10.5 exact helper coordinate; support-only `AST_LOADER / CHILD_PROCESS`, never a root/nonproduction entry |
| VM guest | `new SourceTextModule(readFileSync(LiteralPathOrImportMetaUrl,"utf8"),ClosedVmOptions?)` or `new Script(...)` with that same direct literal read, all bindings from `node:vm`/`node:fs` | resolved literal guest file; `VM_CONFIG / VM_GUEST` |
| programmatic loader | `register(LiteralSpecifier,ImportMetaUrl?)` from `node:module`, with no options/data/transfer list | resolved registered module; `AST_LOADER / PROGRAMMATIC_LOADER` |
| native addon | one direct-terminal wrapper form below; every transitive literal `.node` require/dlopen is closure-only | section 10.5's verified native target; `NATIVE_BINDING / NATIVE_ADDON` only in the direct-terminal context below |
| bundle entry | one `ClosedBundleConfig` outer AST below in a section-10.3 bundle-config basename | its one resolved entry; `BUNDLE_CONFIG / BUNDLE` |
| raw/data/codegen edge | direct `readFile|readFileSync|createReadStream` from `node:fs` with a literal path, or an exact generator input/output scalar/array in a recognized bundle config | `RAW_DATA` declaration and `RAW_ASSET|DATA` edge only; it is not promoted to a root without a separately confirmed exact DATA_LOADER owner/API |

`LiteralSpecifier`, `LiteralPathOrImportMetaUrl`, and every literal array are a string literal or a no-substitution
template literal; an import-meta URL is exactly `new URL(literal, import.meta.url)`. The four option grammars
are finite: `ClosedWorkerOptions` is absent or the exact direct object `{ type: "module" }`;
`ClosedForkOptions` is absent or the exact empty direct object; `ClosedExecOptions` is the exact direct object
`{ shell: false }`; and `ClosedVmOptions` is absent or the exact empty direct object. Property spelling/order,
literal type/value, and cardinality must match those forms. In those four ordinary grammars, an `argv`,
`execArgv`, `env`, `cwd`, `stdio`,
`workerData`, resource-limit, signal, timeout, import callback, unknown, spread, accessor, method, shorthand,
or computed property rejects. The gate hashes the complete outer expression, so trivia and every literal
argument remain evidence even when they do not affect terminal choice.

`LiteralProbeHelperExecutable` is exactly
`realpathSync(fileURLToPath(new URL(LiteralRepoRelativeHelperPath, import.meta.url)))`, with the three callees
resolved directly from `node:fs`, `node:url`, and the intrinsic `URL`; the literal must resolve to the one
REPO-space helper coordinate recorded below. `ClosedProbeHelperOptions` is the direct object, in exactly this
property order, `{ env: {}, input: ProbeInput, shell: false, windowsHide: true, maxBuffer: 1073741824 }`.
`ProbeInput` is one immutable single-assignment Buffer identifier whose complete data flow byte-equals the
section-10.5 framed probe input; it has no other writer or consumer. The literal empty argument array and
literal empty ordinary `env` object encode zero helper arguments and zero environment entries. A wrapper,
alternate child API, variable executable/options object, extra/missing/reordered property, inherited env,
cwd, shell, PATH lookup, argv word, or second qualifying call site rejects. This is one syntactic support
surface even though the gate executes that exact call site twice for the sole selected addon.

`ClosedBundleConfig` has exactly one of two outer forms: a top-level ESM `export default` of a direct object
literal, or a top-level CJS `module.exports =` assignment of that object. Apart from imports/directive prologue
and this one statement, the config Program has no executable statement. The object has exactly two unique
ordinary data properties in either order: exactly one of `entry` as a direct literal or `entryPoints` as a
one-element direct literal array, plus `outfile` as one direct literal repo-relative output path. Every path
resolves inside the owning repository package; entry and output differ. `outdir`, multiple entries/outputs,
`input`, nested `build`/`rollupOptions`, builder/defineConfig call, variable/alias, method, spread, accessor,
computed/shorthand key, plugin, function, conditional, or other property rejects. The complete outer statement
is the `BYTES` selector; the entry is the `BUNDLE` terminal and the literal outfile is its generated-output
edge. A recognized bundle basename outside these two ASTs fails closed.

A native addon becomes a semantic `NATIVE_ADDON` root only when an already independently discovered direct
package/OS/argv terminal source has, after a directive prologue, exactly one executable statement of the form
`module.exports = require(LiteralDotNode);` and the `require` binding is the module-local CJS require. The
resolved `.node` file is the terminal entry and the wrapper contributes the `NATIVE_BINDING` declaration.
The same literal require encountered while walking another root is only its `STATIC_CJS` plus `NATIVE`
closure edge; an exact `process.dlopen(module, LiteralDotNode)` is only a `NATIVE` edge. Neither creates a
second root. A full-repository scan observation with neither a direct terminal declaration nor transitive
reachability from any classified root/nonproduction launch is recorded as an unowned native-binding
surface and makes catalog equality fail; it is not promoted. Any other top-level/native wrapper shape rejects.

Top-level static ESM import/export and top-level literal CJS require are closure edges, not roots, except only
the direct-terminal native-wrapper carve-out above; every other `.node` target invokes the native closure
algorithm without root promotion. `exec`/`execSync`, child `shell:true`, string commands,
nonliteral specifiers/paths/arrays/options, `eval`, `Function`, arbitrary VM source, data URL, loader callback,
`createRequire` at a caller-selected base, module internals, `process.binding`, unresolved platform branch, or
any host-capable call outside the table rejects. The probe-helper row is a support-context exception only to
the ordinary child executable/options forms, not to provenance, literal, selector, or containment checks.
`FINAL_V12_DEPLOYABLE_KIND` selects a kind only after one of
these exact terminal forms exists; it cannot turn an otherwise unparsed call into a launch surface.

A selector is exactly one of `JSON:<RFC6901-pointer>`,
`JSON_UTF8:<pointer_byte_length>:<RFC6901-pointer>:<start>:<length>`, or
`BYTES:<start>:<length>`, with canonical unsigned decimal numbers. `pointer_byte_length` frames the exact
well-formed UTF-8 pointer and makes colons inside a member name unambiguous. A `JSON` selector selects one
complete decoded manifest value; `JSON_UTF8` selects an exact UTF-8 byte range inside one decoded JSON string;
`BYTES` selects an exact raw-file byte range. Bounds are checked before slicing and zero length rejects.
`descriptorBytesSha256` hashes the selected decoded JSON/string bytes for the first two forms and exact raw
bytes for the third. `ownerSourceSha256` always hashes the complete raw owner file. Invalid UTF-8 is permitted
only for a raw/native descriptor selected by bytes; the hash remains over exact bytes. Any selector spelling
outside these three productions rejects rather than being interpreted by a caller-selected parser.

#### 10.3.3 Closed checked-in wrapper and OS-descriptor lowering

Recognition of a basename is not permission to guess its launch semantics. After strict UTF-8/LF and
duplicate-key checks, v1 accepts only the launch-bearing fields below. YAML forbids aliases, anchors, tags,
merge keys, duplicate keys, implicit non-string scalars, and multi-document streams; plist is canonical XML
plist with one root dictionary and no binary form. Docker JSON arrays and JSON/YAML/plist argv arrays contain
1..1,024 nonempty literal strings, each at most 4,096 UTF-8 bytes. Any launch-bearing directive/key not in
this table, two conflicting values, shell-form value where an array is required, or parser disagreement
rejects the whole discovery.

| Owner grammar | Exact launch-bearing form | Selector and terminal lowering |
|---|---|---|
| checked-in executable/shebang | native executable magic; JavaScript source with first line exactly `#!/usr/bin/env node`; or no shebang plus a section-10.3.2 source form | complete-file `BYTES`; the file itself is the terminal. Native magic invokes section 10.5 and is nonproduction-only absent an owning descriptor; JavaScript is `OS_LAUNCHER` and requires the normal marker/class. Every other shebang/interpreter or opaque executable format rejects. |
| `Dockerfile*` | a strict Dockerfile lexer records every stage and accepts launch from exactly one exec-form JSON `ENTRYPOINT`, followed by zero or one exec-form JSON `CMD`; shell-form ENTRYPOINT/CMD, `SHELL`, `ONBUILD`, heredoc, variable expansion in either array, or two effective launch definitions reject | `BYTES` over each complete instruction; concatenate ENTRYPOINT then CMD. The first word must resolve through a checked-in `COPY` source map to one repo-contained regular file; a stage-generated/image-only/PATH terminal rejects until a separately hash-pinned build adapter exists. |
| `Procfile` | each noncomment line is `<ASCII_NAME>:<SP><section-10.3.1 script>`; names are unique and match `[A-Za-z][A-Za-z0-9_-]{0,127}` | `BYTES` over the complete line; each simple command lowers independently through section 10.3.1. |
| `.service`, `.socket`, `.timer`, `.container` | duplicate-free UTF-8 INI with exact section/key pairs `[Service]/ExecStart`, `[Container]/Exec`, `[Socket]/Service`, or `[Timer]/Unit`; continuations, specifiers, environment files, `Exec*Pre`, `Exec*Post`, and reset/empty assignments reject | `BYTES` over the complete value. `ExecStart`/`Exec` uses section-10.3.1; `Service`/`Unit` must select exactly one repo-contained recognized descriptor which is recursively lowered with an inode cycle check. |
| `.plist` | root `ProgramArguments` is one nonempty array of strings; `Program`, `EnvironmentVariables`, and all other process-launch keys are absent | `BYTES` over the complete XML array node; lower the array as literal argv below. |
| compose spellings | each service has at most one literal-string-array `entrypoint` and at most one literal-string-array `command`; `extends`, profiles, interpolation, build-generated entry, scalar shell form, and external include reject | `BYTES` over each complete YAML node; concatenate entrypoint then command and lower as literal argv below. |
| `.kube.yml|.kube.yaml` | every selected Pod/template container has a nonempty literal-string-array `command` and optional literal-string-array `args`; init/ephemeral containers follow the same rule | `BYTES` over each complete container mapping; concatenate command then args and lower as literal argv below. |
| `.vm.json|.vm.yml|.vm.yaml` | exactly one root `command` literal-string array plus optional root `args` literal-string array; no guest-provided or external config include | `JSON`/`BYTES` over the complete field nodes; concatenate command then args and lower as literal argv below. |
| recognized bundle config | only section 10.3.2's exact AST `entry|entryPoints` and literal-output forms | section 10.3.2 `BYTES` selector and `BUNDLE_CONFIG / BUNDLE` terminal. |

Literal argv lowering takes the first word as executable and never joins the array into shell text. Exact
`node` and lock-selected npm bins reuse section 10.3.1, including Node option order and preload evidence. The
only other accepted first word is a literal relative path that native-realpath resolves to one repo-contained
checked-in executable admitted by the first table row; it becomes `OS_LAUNCHER` and its remaining words are
opaque arguments covered by the descriptor selector. Absolute/image-only commands, ambient PATH names,
directories, missing files, globs, variables, or two resolutions reject. Every accepted descriptor surface
therefore has one terminal entry, declaration kind, semantic kind/class decision under section 10.2, and
exact selector; everything outside these rows fails closed rather than becoming an unrecorded root.

After subtracting exactly the two typed post-D surfaces above, the declared roots plus nonproduction
allowlist must partition the independently discovered launch vector.
The production subset then must equal the declared root set by derived id, kind, package, entry, entry hash,
and complete launch-declaration vector. Missing, extra, stale, alias, multiply classified, unclassified,
unowned, or unhashed surfaces fail. Current research contributes zero roots and zero nonproduction entries because the final product
composition and catalog do not yet exist; the final nonempty bound applies only when the catalog is frozen.

### 10.4 Canonical inventory preimage and exact importer allow-map

The canonical inventory digest preimage is independent of JSON parser/property order:

```text
ASCII("agent-platform/final-v12/deployable-root-inventory/v1") || 0x00
|| u32be(root_count)
|| for each root in rootId byte order:
     text(rootId)
  || text(kind)
  || text(packagePath)
  || text(entryPath)
  || raw32(entrySourceSha256)
  || vector(exact launch-declaration records)
|| u32be(nonproduction_launch_count)
|| for each nonproduction launch in launchId byte order:
     text(launchId)
  || text(classification)
  || text(packagePath)
  || text(entryPath)
  || raw32(entrySourceSha256)
  || vector(exact launch-declaration records)
|| u32be(authority_owner_count)
|| for each owner in ownerId byte order:
     text(ownerId) || text(ownerPath) || raw32(ownerSourceSha256)
  || vector(each importer as text(importerPath) || raw32(importerSourceSha256))
  || vector(each allowed production root id as text(rootId))
```

The one catalog hash is `SHA-256(preimage)`. Each section-9 interface record carries that same raw hash.
Changing any root, nonproduction classification/declaration, or owner byte invalidates the catalog hash and
the whole shared-interface digest.

For each semantic authority source—every module supplying a section-9 record plus every other raw authority
signature owner—the catalog contains exactly one allow-map entry. The independently observed direct-importer
set, resolved by native realpath/inode across extension substitutions and URL spellings, must equal the
declared `(path, raw source hash)` set. The independently observed set of production roots whose closure
reaches that owner must equal `allowedProductionRootIds`. Missing and extra importers/roots both fail;
catalog membership never grants a new importer. Derived digest/catalog support sources are deliberately
excluded here and closed post-D below, so no allow-map value is self-referential.

### 10.5 Post-D exact closure receipt

After the shared digest and its derived source exist, one non-input closure receipt closes transitive drift.
Its support-owner roles are exactly `ROOT_CATALOG_FILE | SHARED_DIGEST_ARTIFACT | ROOT_CATALOG_PARSER |
SHARED_DIGEST_ENCODER | SOURCE_OWNER_INTEGRATION_GATE | CLOSURE_RECEIPT_ENCODER`, each exactly once with a
distinct regular-file inode and in exactly that displayed order. Each support record contains, in order,
`(role, path, raw_source_or_file_sha256, allowed_direct_loaders_or_importers,
allowed_production_root_ids)`. A direct loader/importer is exactly `(path, raw_source_sha256)`. Loader vectors
sort by path and root-id vectors by root id, using literal UTF-8 byte order; paths and ids are unique. Each
vector has 0..4,096 entries, each support path obeys the section-9 path grammar, and the full receipt
preimage is at most 1 GiB. Paths and hashes remain `[A]` until their later annex is confirmed.

The support-role closure map is exact and directional (`target <- direct loader/importer`):

```text
ROOT_CATALOG_FILE          <- ROOT_CATALOG_PARSER, SOURCE_OWNER_INTEGRATION_GATE
SHARED_DIGEST_ARTIFACT     <- SOURCE_OWNER_INTEGRATION_GATE + exact confirmed final consumer paths
ROOT_CATALOG_PARSER        <- SOURCE_OWNER_INTEGRATION_GATE
SHARED_DIGEST_ENCODER      <- SOURCE_OWNER_INTEGRATION_GATE
SOURCE_OWNER_INTEGRATION_GATE <- no source importer; exactly one confirmed package-script launcher owner
CLOSURE_RECEIPT_ENCODER    <- SOURCE_OWNER_INTEGRATION_GATE
```

Role substitution expands to the one selected path/source hash for that role. Only
`SHARED_DIGEST_ARTIFACT` may additionally list product-source consumers, and their path/hash set must equal
the independently observed direct consumers. Only `SOURCE_OWNER_INTEGRATION_GATE` may additionally list a
non-source launcher, and it is represented as its exact package-script owner path/hash plus selector in the
gate's launch evidence. The gate's outgoing probe-helper child is not a seventh role or incoming loader; it
is the separately typed launch record below. `ROOT_CATALOG_FILE`, `ROOT_CATALOG_PARSER`, `SHARED_DIGEST_ENCODER`,
`SOURCE_OWNER_INTEGRATION_GATE`, and `CLOSURE_RECEIPT_ENCODER` have an empty allowed-production-root vector;
production reachability to any of them fails. The digest artifact's allowed-production-root vector equals
exactly the discovered roots reaching its confirmed final consumers. Any omitted required edge, alternate
helper/call site, extra importer, barrel, generated sibling, test importer, direct catalog read, or production reach
fails even if output bytes are unchanged.

The one integration-gate launch record contains, in order, `(package_path, entry_path,
entry_source_sha256, package_launch_declarations, probe_helper_launch_record, file_records, edge_records,
reproduced_gate_closure_sha256)`. Its entry path/hash must equal the `SOURCE_OWNER_INTEGRATION_GATE` support
record. Its package declarations flatten to exactly the one package-script support surface removed in
section 10.3.

The one probe-helper launch record is exactly `(launch_surface_record, support_surface_kind,
helper_executable_coordinate, helper_raw_sha256, helper_terminal_evidence, helper_argv_tail, helper_environment,
stdin_contract, invocation_count, execution_target_sha256)`. `launch_surface_record` is the exact canonical
eight-field section-10.3 surface record. Its declaration kind is `AST_LOADER`; `support_surface_kind` is
`CHILD_PROCESS`; its owner path/source hash/package path equal the gate record; and its terminal path/hash
equal the REPO-space helper coordinate/raw hash. The selector and selected-byte hash cover the complete exact
`spawnSync` expression. `helper_terminal_evidence` is exactly
`POSIX_MODE_0100755_AND_TARGET_NATIVE_MAGIC` on Linux/Darwin or
`WIN32_REGULAR_PE_EXECUTABLE_AND_TARGET_ARCHITECTURE` on win32. The complete file must parse as the target's
native executable format/architecture and the target OS must report it directly launchable. This is the
encoded executable-mode/native-magic observation attached to the child, not an unrecorded second surface.
No second helper-native candidate may occur in the full repository inventory. `helper_argv_tail` and
`helper_environment` are both canonical zero-length vectors;
the native-realpath executable used as OS `argv[0]` is derived only from `helper_executable_coordinate` and is
not encoded as a host absolute path. `stdin_contract` is the one literal
`TARGET_BASE_ADDON_COORDINATE_RAW_SHA256_V1`, `invocation_count` is exactly `2`, and the target hash equals the
enclosing execution-target record. The gate file vector contains the helper exactly once as `GATE_SUPPORT`;
its edge vector contains exactly one matching `CHILD / LITERAL_PATH` edge from the gate to the helper and no
other edge with that target. Path, hash, selector, call bytes, argv, environment, stdin contract, invocation
count, and edge are independently derived before comparison; the receipt cannot create the exception.

The integration-gate closure digest is:

```text
SHA-256(ASCII("agent-platform/final-v12/support-gate-launch-closure/v1") || 0x00
  || text(package_path) || text(entry_path) || raw32(entry_source_sha256)
  || vector(package_launch_declaration_records) || frame(probe_helper_launch_record)
  || vector(file_records) || vector(edge_records))
```

The gate closure includes the catalog, digest artifact, parser, both encoders, gate source, every transitive
repo/installed/native dependency, preload, and raw asset under the coordinate grammar below. It is post-D
receipt evidence only and never enters the semantic catalog/shared digest.

Each production root and nonproduction launch closure contains a byte-sorted file vector and edge vector.
A file coordinate is exactly `(coordinate_space, container_id, relative_path)`, where space is `REPO |
INSTALLED_PACKAGE`. For `REPO`, `container_id` is empty and `relative_path` is the exact repo-relative path.
For `INSTALLED_PACKAGE`, `container_id` is one lowercase 64-hex `package_instance_id` and `relative_path` is
relative to that package's verified native-realpath root. Absolute checkout/install paths never enter a
coordinate.

Both relative-path forms are 1..4,096 UTF-8 bytes, POSIX `/` separated, already Unicode NFC, and contain no
empty, `.` or `..` component, backslash, NUL, percent escape, or URL/scheme spelling. The gate validates NFC
and exact directory-entry byte/case spelling but never normalizes. It rejects symlinks, hardlink aliases,
case/Unicode collisions, containment escape, or two coordinates resolving to one `dev:ino`. Coordinate sort
order is `REPO` before `INSTALLED_PACKAGE`, then `container_id`, then `relative_path`, all by literal bytes.

The post-D receipt is target-specific even though the semantic catalog is not. It contains exactly one
execution-target record. The already trusted gate process captures its Node/platform/condition base fields
before discovery; native fixed-point discovery then closes the final `system_native_libraries` vector before
the record or any edge hash is encoded. Its fields are in this order:

```text
node_version
node_module_abi
node_executable_sha256
platform                 linux | darwin | win32
architecture             x64 | arm64
libc_family              glibc | musl | none
libc_version
esm_condition_names
cjs_condition_names
native_loader_environment_rules
native_loader_environment
native_loader_state_records
native_product_allowmap_records
selected_product_native_record
native_probe_oracle_coordinate
native_probe_oracle_sha256
native_probe_oracle_audit_profile
native_probe_records
system_native_libraries
```

Version/ABI/libc strings are 1..256 printable ASCII bytes (`libc_version` is empty only with family `none`),
the Node executable hash is 32 nonzero raw bytes, and condition names match
`[A-Za-z][A-Za-z0-9_-]{0,63}`. Each condition vector has 1..64 byte-sorted unique names and is derived from
the exact no-extra-`--conditions` Node runtime, never supplied by the catalog. The gate obtains the tuple from
`process.version`, `process.versions.modules`, native `process.platform`/`process.arch`, and the exact
`process.report` libc fields, then independently proves it with ESM/CJS conditional-export probe packages;
missing, contradictory, or additional conditions reject. `default` export fallback is encoded by the
independent resolver algorithm, not fabricated as an active condition.

Before any target capture, the gate re-executes the captured absolute Node executable without a shell and
with an exactly empty environment block; the child requires `Object.keys(process.env).length === 0`. All
discovery, independent resolution, native parsing, and probe work occurs only in that child. The encoded
`native_loader_environment` vector is therefore canonically empty. The byte-sorted unique
`native_loader_environment_rules` vector is exactly the two entries `EXACT:GLIBC_TUNABLES`, `PREFIX:LD_`
on Linux; the one entry `PREFIX:DYLD_` on Darwin; and the two entries `ASCII_CI_EXACT:PATH`,
`ASCII_CI_EXACT:PATHEXT` on win32. Those displayed orders are their literal-byte sort order. The rules are
matched against the inherited parent before re-exec and against every probe/helper child; a match or any
nonempty child environment rejects. No variable is silently sanitized while its value remains authority.

A native-loader-state record is exactly `(state_kind, selector, value_sha256)`, with a 1..128-byte ASCII
kind, a 1..4,096-byte NUL-free UTF-8 selector, and 32 nonzero raw hash bytes. The allowed kind set is exact:

- Linux: `AUXV_LOADER_FIELDS`, `LD_SO_CACHE_FILE`, `LD_SO_CONF_FILE`, `DEFAULT_LIBRARY_DIRECTORY`;
- Darwin: `DYLD_CACHE_COMPONENT`, `DYLD_PLATFORM_POLICY`, `DEFAULT_FALLBACK_DIRECTORY`; and
- win32: `API_SET_SCHEMA`, `KNOWN_DLLS_REGISTRY`, `SAFE_DLL_SEARCH_MODE_REGISTRY`,
  `DEFAULT_DLL_DIRECTORIES`, `APPLICATION_DIRECTORY`, `SYSTEM_DIRECTORY`, `WINDOWS_DIRECTORY`,
  `CURRENT_DIRECTORY`, `SET_DLL_DIRECTORY_VALUE`, `USER_DLL_DIRECTORY`.

The platform probe oracle enumerates every consulted loader input in that set. File records select the exact
native-realpath file bytes; directory records hash the canonical realpath spelling; registry/AUXV/policy/API-
set records hash a length-framed canonical key/type/value or numeric vector. Linux `ld.so.conf` includes are
expanded by the oracle and every matched file is a separate record; Darwin split-cache components are all
records; Windows registry enumeration is case-insensitive but stores the exact returned key/value spelling.
An ELF empty/relative RPATH/RUNPATH component rejects. The win32 helper calls `SetDllDirectoryW(L"")` and
`SetDefaultDllDirectories(LOAD_LIBRARY_SEARCH_APPLICATION_DIR | LOAD_LIBRARY_SEARCH_SYSTEM32)` before its
baseline; the encoded directory-state records must prove that exact
state and zero user directories, so current-directory/PATH search is not authority.
Records sort by kind then selector bytes, are unique, and number 1..65,536. A missing expected input, an input
kind outside the list, two values, a parse/read race, or disagreement between the OS query and independent
format parser rejects. This vector, not the phrase “system default,” is the native search authority.

`native_probe_oracle_coordinate` is exactly one REPO-space coordinate whose file record is `GATE_SUPPORT`;
`native_probe_oracle_sha256` is its nonzero raw SHA-256. The pair byte-equals the helper terminal and hash in
the integration-gate launch record. The platform-specific native executable is a separate TCB seed, not a
seventh support-owner role, semantic-catalog entry, product-native admission, or standalone OS launch; its
only direct launcher is the exact gate record. Its audit profile is the one literal
`PROBE_HELPER_SELECTED_ADDON_ONLY`. The profile grants that exact helper byte only the pre-root ability to
load the one target-selected addon from framed stdin once per process; it grants no argv, environment,
package lookup, second addon, production reachability, or product API. The helper's dependency-table closure
is independently resolved and hashed as part of the system vector below.

A native-probe record is exactly
`(addon_coordinate, addon_raw_sha256, baseline_image_set_sha256, loaded_delta_images)`, where a delta image is
`(image_kind, resolved_image_identity_sha256, raw_sha256)` using the exact image grammar below. Records sort
by encoded addon coordinate and the vector contains exactly one record for the exactly one
`selected_product_native_record`; delta images sort by image kind/identity/raw hash and are unique. All hashes
are 32 nonzero raw bytes; there are 1..65,536 delta images, and the delta must contain the selected addon's exact identity
and raw hash. Its image kind is `REGULAR_FILE`, and its identity is exactly the REPO/INSTALLED
importer-identity formula below evaluated over the selected addon coordinate; the helper has a different
coordinate identity and can never satisfy it.
The baseline image set uses the same three-field image records and sort order, and its digest is exactly
`SHA-256(ASCII("agent-platform/final-v12/native-probe-baseline/v1") || 0x00 ||
vector(text(image_kind) || raw32(resolved_image_identity_sha256) || raw32(raw_sha256)))`. A delta is exact
post-snapshot set subtraction by the complete encoded record; changed bytes/identity appear as remove+add and
reject rather than being collapsed by basename.

For the sole selected INSTALLED_PACKAGE `.node` coordinate, the gate launches exactly two fresh processes of
that exact native-realpath helper executable through the one recorded call site, zero argv tail, empty
environment, and serialized loader-state vector. The framed stdin is
`frame(execution_target_base_without_probe_or_system_vectors) || frame(addon_coordinate) ||
raw32(addon_raw_sha256)` and there is no argv/path lookup. The helper snapshots loaded images, invokes the one
addon once through the platform's Node-addon loader, snapshots again, and emits the baseline-set digest and
delta vector. On Linux, `dl_iterate_phdr` and `/proc/self/maps`; on Darwin, the dyld image APIs and task dyld-
info array; on win32, `EnumProcessModulesEx` and the PEB loader list must independently agree before output.
The named base is exactly the target-record encoding prefix from `text(node_version)` through
`text(native_probe_oracle_audit_profile)` below, with neither of the final probe/system vectors or their counts.
Both fresh runs must byte-equal. Every delta image must be either the selected product-addon seed's exact
identity/raw hash or one system record statically reachable from that seed, not merely the helper seed, with
the same kind/identity/raw hash; an initialization-time dynamic extra, omitted image, oracle error,
or run-to-run difference rejects. Thus the deterministic observed initialization set is encoded in the
receipt while the static dependency union remains the complete accepted set.

A system-native-library record is exactly
`(importer_identity_sha256, importer_raw_sha256, loader_token, image_kind,
resolved_image_identity_sha256, raw_sha256)`. `image_kind` is exactly `REGULAR_FILE |
DYLD_SHARED_CACHE_IMAGE | PE_KNOWN_DLL_IMAGE`; each hash is 32 nonzero raw bytes. Each `raw_sha256` hashes the
exact standalone-file bytes or the exact logical Mach-O/PE image bytes extracted by the independent target-
format parser from the loader cache before rebasing/fixups. For a REPO/INSTALLED_PACKAGE importing image,
`importer_identity_sha256` is
`SHA-256(ASCII("agent-platform/final-v12/native-importer-coordinate/v1") || 0x00 ||
frame(encoded_coordinate))`; for a system importing image it is that image's
`resolved_image_identity_sha256`.
`loader_token` is the exact 1..4,096-byte printable-ASCII ELF `DT_NEEDED`, Mach-O load-command, or PE import
token and forbids only NUL/CR/LF; absolute `/usr/lib/...`, `@rpath/...`, `@loader_path/...`, and Windows
loader spellings are therefore retained rather than normalized away. For `REGULAR_FILE`, the identity is
`SHA-256(ASCII("agent-platform/final-v12/regular-native-image/v1") || 0x00 ||
text(target_native_realpath))`. For a cache image it is
`SHA-256(ASCII("agent-platform/final-v12/cache-native-image/v1") || 0x00 || text(image_kind) ||
vector(text(cache_component_native_realpath) || raw32(cache_component_sha256)) ||
text(exact_install_name_or_KnownDLL_name))`; cache components sort by native-realpath bytes and are nonempty.
Absolute paths never become file coordinates. Records
sort by importer identity hash, importer raw hash, loader-token bytes, image kind, resolved-image identity,
then raw hash and are unique.
The vector has 0..65,536 records; exceeding the bound rejects before allocation or hashing.

The native fixed point has exactly two seed classes in this order: `PRODUCT_ADDON`, the sole selected product
record below, and `PROBE_HELPER_TCB`, the exact helper coordinate/hash above. For each seed independently, the
gate parses the target architecture's dependency table, resolves each loader token with that importing
image's exact ELF RPATH/RUNPATH, Mach-O LC_RPATH/install-name, or PE search state under the exact empty
environment and encoded loader-state vector, hashes the one resolved standalone or loader-cache image, and
repeats from that image to a fixed point. Every dependency must resolve to a system image record; another
REPO/INSTALLED_PACKAGE native coordinate, including a helper sidecar or second copy of an allowlisted hash,
rejects rather than becoming an ordinary edge. The original two seed files remain respectively one
`NATIVE_BINARY` and one `GATE_SUPPORT` file; their separate importer identity/raw hash makes every direct and
transitive system edge attributable to the correct seed. A loader symlink is resolved once to its native
realpath and is not itself authority. Two viable resolutions, a missing dependency, a
realpath/cache-image identity or case/Unicode ambiguity, target-architecture mismatch,
dependency-table/loader disagreement, a missing helper dependency, or any controlled-probe delta image absent
from the `PRODUCT_ADDON` fixed point rejects. The independent verifier repeats both seed closures from the
recorded importer images and requires the same complete record vector; a matching basename or union that
cannot reproduce each seed's reachability is insufficient.

V1 admits no arbitrary product-native bytes and makes no universal safety claim from a finite symbol
denylist. A product-native coordinate is every ELF/Mach-O/PE/native-addon byte under REPO found by the full
repository inventory, plus every such INSTALLED_PACKAGE byte reached by any production, nonproduction, or
gate closure, excluding only the separately
typed exact probe-helper TCB coordinate. The Node executable and the recursively resolved system images are
target TCB records, not product-native coordinates. The complete product-native allowmap has exactly eight
records. Each record is `(target_key, package_name, package_version, relative_path, raw_sha256,
audit_profile)`, with package/version exactly `better-sqlite3`/`13.0.3`, path exactly
`prebuilds/<target_key>.node`, profile exactly `BETTER_SQLITE3_13_0_3_EXTENSION_ONLY`, and one row from this
literal-byte-sorted `(target_key, raw_sha256)` table:

```text
darwin-arm64       98e0e8acd01c632fe5615243e1296af0372826f8783b18fc31c506f73c47459c
darwin-x64         e6db154afe9d250e242e2ea3d45d273718ab80a0751d08873637553031752d21
linux-arm64        8ba771f284dfd9430e3ef8e2ffc373ed7cc5a92fc7c4c0c7baf39dd672863485
linux-x64          6fd4292c6c5f352436cd85c9e1cb286978efa43c20ae350973f83414ced9991d
linuxmusl-arm64    09d5927246024b6d93c079ae1079554cbdd85790792342bf24636987dce7a786
linuxmusl-x64      d661495d2dd4a026ccda893dd8ea1e2c245c3a681bd28224064953c8a9cc0a72
win32-arm64        a47870d114b98baecaff0baa51cfb93d6280d43f064280adaadefafb6949f1bf
win32-x64          e21e5efd71fba66578e95b62554d9028064a80dafd7221bf8a8ef155de8d240a
```

`target_key` is uniquely derived: `darwin-<architecture>` iff platform/libc are `darwin/none`;
`linux-<architecture>` iff they are `linux/glibc`; `linuxmusl-<architecture>` iff they are `linux/musl`; and
`win32-<architecture>` iff they are `win32/none`. No other platform/libc/architecture tuple has a row. The
execution-target record encodes all eight allowmap records and exactly one selected-product record
`(target_key, addon_coordinate, addon_raw_sha256, audit_profile)`. Its coordinate must be in exactly one
lock-selected `better-sqlite3@13.0.3` package instance, have the row's exact relative path and raw hash, and
be the only distinct product-native coordinate in the union of all closure file vectors. Repeated occurrence
of that same coordinate in multiple closures is one selection; two coordinates/instances, another native
byte, a target without a row, a row addition/removal/reorder, or package/path/profile drift rejects. No
catalog or package name can add an allowmap row.

The two profile names are exact-byte TCB grants, not extensible loader-name rules. For only a selected byte
whose hash is one of the eight rows, `BETTER_SQLITE3_13_0_3_EXTENSION_ONLY` asserts that its complete native
loader/mapping capability—including direct OS APIs, library wrappers, indirect dispatch, and manual executable
mapping—is confined to SQLite extension-loading entry points. Section 11's constructor/API/SQL audit must
independently prove `loadExtension`, `enableLoadExtension`, SQL `load_extension`, and every alias are
unreachable from every accepted root. For only the separately recorded helper byte,
`PROBE_HELPER_SELECTED_ADDON_ONLY` permits the exact pre-root one-addon action above and no later or alternate
load. A wrapper/manual mapper cannot obtain admission by evading a symbol list: any such product code outside
the eight exact bytes, or any helper byte outside its one confirmed coordinate/hash, fails before reachability
analysis. A future native byte or broader capability therefore requires a new exact annex and target record;
there is no fallback audit, package wildcard, or compatibility branch.

The helper's own system dependencies and the selected addon's system dependencies remain completely hashed
by the two-seed static fixed point. The two fresh addon probes prove initialization images are a subset of
the selected addon's static closure; they do not broaden either exact-byte profile. A probe delta beyond that
closure, any reachable post-initialization product load outside the extension-only profile, or any attempt to
route a product load through the helper/system TCB rejects. No receipt row can waive this conjunction.

The target record encodes
`text(node_version) || text(node_module_abi) || raw32(node_executable_sha256) || text(platform) ||
text(architecture) || text(libc_family) || text(libc_version) || vector(text(esm_condition_name)) ||
vector(text(cjs_condition_name)) || vector(text(native_loader_environment_rule)) ||
vector(text(native_loader_environment_name) || text(native_loader_environment_value)) ||
vector(text(state_kind) || text(selector) || raw32(value_sha256)) ||
vector(text(target_key) || text(package_name) || text(package_version) || text(relative_path) ||
raw32(raw_sha256) || text(audit_profile)) ||
frame(text(selected_target_key) || frame(encoded_addon_coordinate) || raw32(addon_raw_sha256) ||
text(selected_audit_profile)) || frame(encoded_native_probe_oracle_coordinate) ||
raw32(native_probe_oracle_sha256) || text(native_probe_oracle_audit_profile) ||
vector(frame(addon_coordinate) || raw32(addon_raw_sha256) || raw32(baseline_image_set_sha256) ||
vector(text(image_kind) || raw32(resolved_image_identity_sha256) || raw32(raw_sha256))) ||
vector(raw32(importer_identity_sha256) || raw32(importer_raw_sha256) || text(loader_token) ||
text(image_kind) || raw32(resolved_image_identity_sha256) || raw32(raw_sha256))`. Its hash is
`SHA-256(ASCII("agent-platform/final-v12/execution-target/v1") || 0x00 || frame(encoded_record))`.
Every closure edge carries this one raw target hash, so target, condition, Node-binary, or native-system drift
changes the encoded closure rather than silently selecting another file.

A package-instance record is exactly `(package_instance_id, lockfile_path, lock_node_key, package_name,
package_version, package_integrity, package_json_sha256)`. `lockfile_path` is a REPO path to the nearest
ancestor `package-lock.json` governing the importing repository package. `lock_node_key` uses the relative
path grammar, begins `node_modules/`, and is the exact package-lock node selected by importer-relative Node
resolution. The resolved package root must byte/realpath-equal `dirname(lockfile_path)/lock_node_key` and
its package JSON name/version/integrity/hash must equal the lock record. Package names match ASCII
`(?:@[a-z0-9][a-z0-9._-]*/)?[a-z0-9][a-z0-9._-]*`; version and integrity are 1..1,024 printable ASCII bytes
without whitespace. Missing integrity, link/workspace escape, lock ambiguity, or resolution outside that
root rejects. The id is all 64 lowercase hex characters of:

```text
SHA-256(ASCII("agent-platform/final-v12/package-instance/v1") || 0x00
  || text(lockfile_path) || text(lock_node_key) || text(package_name)
  || text(package_version) || text(package_integrity) || raw32(package_json_sha256))
```

Package-instance records sort by id, are unique, number 0..65,536, and are encoded once in the receipt.
Every installed coordinate must reference one record; every record must be reached by at least one encoded
bare-package, Node-preload, or package-bin edge, directly or through an installed dependency reached from one
of those seed edges. There is no host-global package coordinate or absolute-path fallback.

Installed discovery is a deterministic work queue, not a directory sample. A repo source/preload/npm-bin edge
seeds an exact `(importer_coordinate, literal_specifier_bytes, resolution_mode)` item. Modes are exactly
`ESM_IMPORT | CJS_REQUIRE | NODE_IMPORT_PRELOAD | NODE_REQUIRE_PRELOAD | PACKAGE_BIN | LITERAL_PATH |
NATIVE_TARGET`. `ESM_IMPORT` and `NODE_IMPORT_PRELOAD` use the target ESM condition vector;
`CJS_REQUIRE` and `NODE_REQUIRE_PRELOAD` use the target CJS condition vector. Those four bare-package modes
are resolved twice: once by the captured Node executable (`import.meta.resolve` or a
`createRequire(importer_url).resolve` used only inside the gate) and once by an independent package-json
resolver implementing exact package name/subpath, `main`/`exports`, extension, and directory rules with the
target record's like-named condition vector. Both must return the same native-realpath regular file and the
same nearest package root. `PACKAGE_BIN` uses only section 10.3.1's manifest/lock algorithm; `LITERAL_PATH`
uses no package condition and must preserve the importer's coordinate space and container id; a relative path
that escapes its REPO package or installed package instance, or crosses coordinate spaces, rejects.
`NATIVE_TARGET` uses the native rules below. URL, percent, case, Unicode, extension,
package-root, or condition disagreement rejects.

The resolved package root is mapped importer-relatively to exactly one governing lock node and package-instance
record before its entry is queued. Each newly reached installed source is parsed, its literal static/dynamic/
raw/native edges are enqueued, and each newly reached package manifest/source/raw/native byte becomes one file
record. Nested `node_modules` is never absorbed into its parent coordinate: a reached nested dependency forms
its own lock-derived instance. Queue identity is the encoded coordinate; revisiting it with unequal file hash,
package instance, mode, condition vector, or native `dev:ino` rejects. Processing continues to a fixed point,
with at most 65,536 instances, 1,048,576 files, 4,194,304 edges, and 128 resolution/wrapper hops per path.
Unresolved/nonliteral edges, a runtime-computed directory/glob, unparsed executable source, or a limit breach
fails closed; no installed source or native branch is omitted because it was inconvenient to evaluate.

Each resolution observation records the exact resolved-target tuple
`(resolution_mode, package_instance_id_or_empty, resolved_coordinate, resolution_conditions,
execution_target_sha256)`. The package id is required whenever `resolved_coordinate` is in
`INSTALLED_PACKAGE` space and byte-equals that coordinate's `container_id`; it is empty only for a REPO
target. Conditions are the target ESM/CJS name vector for the corresponding import/require/preload mode;
canonical empty for literal/bin resolution; and for native resolution the byte-sorted exact predicates
`platform=<value>`, `architecture=<value>`, `libc=<value>`, `binary-slice-sha256=<lowerhex64>`, plus every
`exists:<path_byte_length>:<package-relative-path>:true|false` predicate actually evaluated.
`path_byte_length` is canonical unsigned decimal and frames the exact UTF-8 path, so colon/space bytes in a
legal component are unambiguous. A condition/predicate is 1..8,192 well-formed UTF-8 bytes without NUL and
the vector has 0..256 byte-sorted unique entries. This tuple is
encoded in its edge record below; the selected path alone is never sufficient evidence.

Native discovery starts whenever a resolved target has suffix `.node`, an exact `process.dlopen` form is
reached, or an installed source's closed symbolic evaluator produces a native filename. Before adding a file
or edge it must classify the candidate as the one exact selected-product record; every other candidate
rejects. It validates the binary magic, platform, architecture, and Node module/N-API compatibility against
the execution-target record, adds that sole `NATIVE_BINARY` file and `NATIVE_TARGET` edge, and closes its
system dependencies through the exact two-seed algorithm above. The helper is seeded only by its typed TCB
record, never by this product path. For a fat/universal binary, the target architecture selects exactly one slice;
that slice's raw bytes/hash are recorded in the edge conditions and all other slices remain covered by the
whole-file raw hash. A missing or duplicate target slice rejects, but an additional non-target architecture
slice is not an alternate candidate and does not by itself reject.

The only v1 exception to the general nonliteral-target rejection is the current pinned
`better-sqlite3@13.0.3` default call chain, whose installed raw source hashes are exactly
`0d56e190de8623278641b613433e89c4af2e5c90092c9c6e425f873d7fbc7ccf` (`lib/index.js`),
`539315c97591561394d2a0f257632305c3af1e32915a123aa8cc9032056d8ae2` (`lib/database.js`), and
`4fe0f892facc02af7db0a1770150565d2e944e7da3c6493116d8e2a01a0f9b19` (`lib/binding.js`). All three must
be reached through the lock-selected instance and recorded before the evaluator activates. The exception is
an exact symbolic evaluator, not a package-name allow bypass:

1. production constructor analysis must already prove the closed options object has no own `nativeBinding`,
   so the closed installed `database.js` ternary binds its local `nativeBinding` to exact `null` and `getBinding` receives
   that same value. This file must be reached as a module with `require.main !== module`; the string/object
   override arms, `__non_webpack_require__`, and direct-execution stdout arm are therefore unreachable. An
   override, non-null/unknown argument, or unknown entry context rejects;
2. after verifying the complete source hash, the parser requires the exact pinned full AST. In the surviving
   default-binding slice the evaluator interprets only that AST's direct functions/returns/assignments,
   `if`, `typeof`, unary-not, strict equality, boolean conjunction, literal arrays/strings/null, the exact
   `process.platform`, `process.arch`, and `process.report` glibc expressions, literal template concatenation,
   `Array.includes`, `path.join|resolve`, the shown `.node` suffix replacement, and `fs.existsSync` against
   already enumerated package coordinates; any unsupported reachable target-producing node rejects;
3. it inlines the exact `getPrebuildPath()` and `isLinuxMusl()` calls, converts the initial
   `let filename = getPrebuildPath()`, the later two `filename = ...` assignments, and both `if` joins into
   source-ordered SSA versions under the execution-target predicates. The `DEFAULT_ADDON` cache arm can only
   return the already established singleton from an earlier identical call and cannot add a target. Mutation
   from a closure, loop, callback, property alias, two live values, or a value outside the package root rejects;
4. at each of the exact two syntactic `require(filename)` sites that survives its target-specific branch,
   `filename` must have the same one singleton selected-product coordinate: the target row's exact
   `prebuilds/<target_key>.node`. Its `existsSync` predicate must be `true`; both source-ordered
   Debug/Release fallback arms must be unreachable. A missing prebuild, selected fallback build, zero or
   multiple live coordinates, or disagreement between the two call sites rejects; and
5. the resulting native edge records the four target predicates, every evaluated `exists:` predicate, package
   instance id, selected native coordinate, target hash, and the exact nonliteral `require(filename)` source-
   slice hash; the binding source itself is the already required installed file record before normal recursive
   native verification continues.

The platform-specific literal `better-sqlite3` subpath entries remain ordinary literal CJS/native edges. Any
version, binding-source byte, control-flow shape, accepted primitive, or target spelling drift invalidates the
special evaluator and requires a new exact-hash review; it never falls back to executing the package to ask
which addon it loaded.

A file record is exactly `(coordinate, file_kind, raw_sha256)`, where kind is `REPO_SOURCE |
REPO_RAW_ASSET | PACKAGE_MANIFEST | INSTALLED_PACKAGE_SOURCE | NATIVE_BINARY | LAUNCH_DESCRIPTOR |
DERIVED_DIGEST_SOURCE | GATE_SUPPORT`. `REPO_SOURCE`, `REPO_RAW_ASSET`, `LAUNCH_DESCRIPTOR`,
`DERIVED_DIGEST_SOURCE`, and `GATE_SUPPORT` require REPO space; `INSTALLED_PACKAGE_SOURCE` requires installed
space; `PACKAGE_MANIFEST` admits either space; and `NATIVE_BINARY` requires INSTALLED_PACKAGE space and exact
equality to the sole selected-product record. The helper remains the one REPO `GATE_SUPPORT` file even though
its native dependency table is a TCB seed. An edge is exactly `(from_coordinate,
to_coordinate, edge_kind, resolution_mode, package_instance_id_or_empty, resolution_conditions,
execution_target_sha256, specifier_bytes_sha256)`, where kind is `LAUNCH | ARGV_PRELOAD | STATIC_ESM |
STATIC_CJS | DYNAMIC_ESM | DYNAMIC_CJS | WORKER | CHILD | VM | NATIVE | DATA | PROGRAMMATIC | RAW_ASSET |
BARE_PACKAGE`. Files sort by encoded coordinate. Edges sort by encoded from-coordinate, to-coordinate,
edge-kind, resolution-mode, package-instance id, condition vector, target hash, then specifier hash. The
specifier hash is over the exact literal token/source slice, never the resolved or normalized coordinate.
Every edge endpoint must occur exactly once in that closure's file vector. Edge/package/condition applicability
must equal the resolved-target tuple rules above; an empty value where one is required, or a populated value
where canonical empty is required, rejects.

The per-root closure digest is:

```text
SHA-256(ASCII("agent-platform/final-v12/root-closure/v1") || 0x00
  || text(rootId) || vector(file_records) || vector(edge_records))
```

The nonproduction closure digest substitutes domain
`agent-platform/final-v12/nonproduction-launch-closure/v1` and `text(launchId)` in the same frame positions.

Each coordinate encodes `text(coordinate_space) || text(container_id) || text(relative_path)`. Each file
record encodes `frame(coordinate) || text(file_kind) || raw32(raw_sha256)`. Each edge record encodes
`frame(from_coordinate) || frame(to_coordinate) || text(edge_kind) || text(resolution_mode) ||
text(package_instance_id_or_empty) || vector(text(resolution_condition)) ||
raw32(execution_target_sha256) || raw32(specifier_bytes_sha256)`. Each support record
encodes `text(role) || text(path) || raw32(raw_source_or_file_sha256) || vector(direct records) ||
vector(text(rootId))`; a direct record is `text(path) || raw32(raw_source_sha256)`. Each authority observation
encodes `text(ownerId) || text(ownerPath) || raw32(ownerSourceSha256) || vector(direct records) ||
vector(text(rootId))`. Authority observations are sorted by owner id and must be exactly one-for-one with
the catalog allow map.

The receipt semantic preimage is exactly:

```text
ASCII("agent-platform/final-v12/source-closure-receipt/v1") || 0x00
|| raw32(root_inventory_sha256)
|| raw32(shared_interface_digest)
|| raw32(derived_constant_source_sha256)
|| frame(execution_target_record)
|| u32be(6) || frame(support_record_0) || ... || frame(support_record_5)
|| frame(integration_gate_launch_record)
|| u32be(package_instance_count)
|| frame(package_instance_record_0) || ... || frame(package_instance_record_p)
|| u32be(root_count)
|| for each root in rootId byte order:
     text(rootId) || vector(file_records) || vector(edge_records)
     || raw32(reproduced_root_closure_sha256)
|| u32be(nonproduction_launch_count)
|| for each launch in launchId byte order:
     text(launchId) || text(classification)
     || vector(file_records) || vector(edge_records)
     || raw32(reproduced_nonproduction_closure_sha256)
|| u32be(authority_owner_count)
|| frame(authority_observation_0) || ... || frame(authority_observation_n)
```

Its semantic hash is SHA-256 of that preimage. It excludes only its own semantic/raw hash and output path.
The independently discovered vectors are encoded, not merely their digest, and each reproduced production
or nonproduction closure digest must equal recomputation before the receipt is hashed. Package-instance
records encode `text(id) || text(lockfile_path) || text(lock_node_key) || text(name) || text(version) ||
text(integrity) || raw32(package_json_sha256)`. The integration-gate launch record encodes
`text(package_path) || text(entry_path) || raw32(entry_source_sha256) ||
vector(package_launch_declarations) || frame(probe_helper_launch_record) || vector(file_records) ||
vector(edge_records) || raw32(reproduced_gate_closure_sha256)`. The helper's nested launch-surface record
encodes `text(declaration_kind) || text(owner_path) || raw32(owner_source_sha256) || text(selector) ||
raw32(descriptor_bytes_sha256) || text(package_path) || text(terminal_entry_path) ||
raw32(terminal_entry_source_sha256)`. The full helper record then encodes
`frame(launch_surface_record) || text(support_surface_kind) || frame(helper_executable_coordinate) ||
raw32(helper_raw_sha256) || text(helper_terminal_evidence) || vector(text(helper_argv_tail_word)) ||
vector(text(environment_name) || text(environment_value)) || text(stdin_contract) ||
u32be(invocation_count) || raw32(execution_target_sha256)`. Both vectors are required empty; a zero-length
frame cannot stand in for either counted vector. The later final
manifest, not the receipt, pins the receipt's
exact raw bytes/hash.

Thus every direct **and** transitive importer, raw asset, installed package, catalog reader, digest consumer,
encoder, gate, argv preload, helper child/TCB dependency, and loader edge is byte-accounted. Any helper import, source byte, closure edge,
allowed root, catalog loader, or artifact consumer drift changes or invalidates the receipt. The receipt is
evidence over the one canonical catalog, not a second root catalog, and never feeds back into the catalog or
shared digest.

## 11. Same-strength successor to the #54 owner gate

The recommended eventual test owner is:

```text
skeleton/runtime/src/platform/final-v12-source-owner-integration.test.ts
```

The recommended eventual package gate name is:

```text
final-v12-source-owner-integration
```

These are recommendations in this exact draft and become selected only if Boss confirms this annex's exact
postimage. No file or script is authorized now.

The successor replaces the current pre-integration direct-importer map; it does not wrap it, run a mutually
exclusive second map, keep an alias, or preserve a compatibility branch. Before integration, the unchanged
current test at SHA `c1b60f...` remains mandatory predecessor evidence. At the integration landing, its
accepted algorithms and negative vectors move wholesale into the successor, the old test/script is removed
in the same exact-hash-confirmed change, and the canonical root catalog becomes the sole root-map authority.
The old gate is not required to stay green after real production importers exist.

The successor is same-or-stronger only if all of these properties remain:

1. Every `.ts/.tsx/.mts/.cts/.js/.jsx/.mjs/.cjs` source is independently bundled as an esbuild entry with
   `treeShaking: false` and packages external; proper dependency and ownership closure are compared by
   realpath `dev:ino`.
2. Direct resolution covers extension substitution, escaped/percent/file-URL spelling, generated siblings,
   symlinks, hardlinks, self-owner, and transitive bundle identity.
3. Recursive raw enumeration follows directory identities, rejects escape, and scans every regular
   deployable byte, including JSON, HTML, native, worker, generated, fixture, bundle, and other asset bytes.
4. Every authority signature has one exact nonempty owner-inode set and appears nowhere else. Copied DDL,
   codec, domain, trigger, capability, error, digest, loader, and historical-owner signature fails.
5. Every repository-owned `package.json` keeps both `imports` and `exports` absent; installed-package
   manifests retain their exact lock-selected `exports` bytes and are consumed only by section 10.5's dual
   resolver. Repository `tsconfig.json` and
   `jsconfig.json` keep `baseUrl` and `paths` absent. `#`, absolute, `file:`, synthetic-scheme, and production
   alias imports reject.
6. Bare-package resolution is importer-relative and realpath-contained in the installed `node_modules`.
   The accepted production allowlist remains exactly `@earendil-works/pi-agent-core`,
   `@earendil-works/pi-ai`, `@earendil-works/pi-ai/api/openai-responses.lazy`, `@grpc/grpc-js`,
   `@grpc/proto-loader`, `better-sqlite3`, and `yaml`; `@earendil-works/pi-agent-core/node` rejects.
   Host-capable dependencies receive exact importer/closure ownership.
7. Production cannot reach tests or byte-pinned nonproduct helper/child files. Test-only reachability cannot
   launder production authority.
8. The AST audit retains all `module`/`node:module`, `cluster`, `repl`, `inspector`, `vm`, `worker_threads`,
   `tsx`, nonliteral dynamic/CJS, module-internal/register/createRequire/getBuiltinModule, `eval`/Function/
   constructor, Worker, child, process binding/dlopen/execve/chdir/loadEnvFile, and alias/new-expression
   controls, with the finite option/bundle grammars and direct-terminal-native context above.
9. Parent environment and every direct/aliased mutation path for `NODE_OPTIONS`, `NODE_PATH`,
   `NODE_PRESERVE_SYMLINKS`, `NODE_REPL_EXTERNAL_MODULE`, and `TSX_TSCONFIG_PATH` remain closed; native
   discovery additionally uses the encoded empty environment, loader-state vector, and duplicate probe.
10. Child-process imports remain confined to exact SHA-pinned TCB owners; current nonproduct child hashes and
    production non-reachability remain exact. The future probe helper has exactly one gate call selector,
    coordinate/hash, empty argv/environment, framed input, two invocations, and separately hashed TCB native
    closure. A new child root requires a catalog entry plus an independently confirmed TCB owner/hash;
    catalog membership alone is insufficient.
11. SQLite constructor aliases require literal closed options; extension enablement, `nativeBinding`,
    `loadExtension`, `enableLoadExtension`, SQL `load_extension`, generic opener/raw database/SQL handle,
    writable attached database, TEMP authority, incompatible driver path, and post-initialization native
    loader reachability remain closed. Product native admission is exactly one target-selected coordinate
    under the literal eight-row `better-sqlite3@13.0.3` map; every other product native byte fails closed.
12. Current `manifest-check.ts` Function and `ui.html` escape anchors retain exact byte/hash seals until a
    separately confirmed owner change. No generalized exception is added.
13. Historical and final-v12 owners cannot coexist in one allowed production closure or successful install.
    Both install orders fail atomically at the exact duplicate authority boundary.
14. Independent object/column/key/collation/FK/autoindex/trigger oracles cover both SQLite drivers, recursive
    triggers ON/OFF, missing/extra/reordered/case/TEMP/attached/shadow objects, and every PK/UNIQUE conflict.
15. Fail-after-each-object, nested savepoint, caller outer rollback, opposite install order, exact-complete
    reopen, and mixed-owner attempts leave zero partial seed/marker; a markerless fragment leaves its caller
    transaction active.
16. The canonical catalog's roots plus nonproduction allowlist and exactly two typed post-D support surfaces
    (one gate package script and one gate-owned probe-helper child) partition the independently discovered
    every-script/bin/descriptor/wrapper/entry/loader vector. A second catalog, name heuristic,
    denylist-only scan, grep-only owner proof, or manual direct-importer list is insufficient.

The successor executes the following closed order; changing the order or accepting a partial comparison is
weaker than the #54 predecessor and earns zero credit:

```text
trusted-parent-environment preflight
-> repository/package realpath and file-kind inventory
-> strict duplicate-key JSON parse + canonical catalog byte round-trip
-> recompute every root/nonproduction/owner id and catalog hash
-> independent categorical launch discovery and exact root/nonproduction/two-surface post-D partition equality
-> every-source esbuild closure with treeShaking:false/packages:external
-> independent AST/CJS/dynamic/loader/raw-asset edge discovery
-> capture execution-target base/empty environment/loader-state vector, encode the eight-row native allowmap
   and sole target selection, dual-resolve every installed edge, close the product-addon/helper two-seed
   system-library fixed point, and run the exact two helper probes
-> finalize one execution-target record and inject its hash into every resolved edge record
-> realpath dev:ino direct-importer equality for every authority owner
-> production-root reachability equality for every authority owner
-> bare-package/alias/environment/TCB/native/SQLite audits
-> exact package-instance/coordinate/file/edge vectors and independently reproduced production/nonproduction closure digests
-> support-owner direct-loader/importer and root-reachability equality
-> canonical post-D closure receipt reproduction
```

The gate may use catalog-declared allow maps only as the expected set; it must derive the observed set from
source/AST/resolution and compare both directions. It similarly derives closure vectors before comparing
their digest. A matching digest without matching vectors, or matching vectors produced by the same catalog
parser as both expected and oracle, is insufficient. An independent test encoder must reproduce the root
inventory, record, role-token, root-closure, and receipt preimages from literal fixtures.

The catalog raw file is loadable only by the one selected parser and the integration gate. The derived
digest source is importable only by its exact final consumers and the gate. Parser, record encoder, receipt
encoder, gate, and any raw catalog loader have exact support-owner paths, raw hashes, direct importer/loader
sets, and allowed production-root sets in the post-D receipt. An added helper import, barrel, test, generated
sibling, alternate JSON reader, dynamic loader, or production reachability edge fails even if semantic output
is unchanged. This is the successor equivalent of #54's exact direct/transitive allowlists, extended from
three local owners to every final authority owner/root/support artifact.

The carried-forward child/loader TCB pin set is exactly:

```text
docker-workspace-controller.ts       5aecf6a0e9625a9a773cb6798bef451e622bddcf34fbb391f9a36fb7ae73bed7
fleet.ts                             92b1178e24b7fca58fd2bca9fe2821a94424e917ee47272acfb5304ad8a415f2
fleet-crash-matrix.ts                3f1d424c31455e8db25d1928178dc0c20e3955525a134480f011550ae6246b45
fleet-isolation.ts                   a0d4404202007a9c5f3c06f5897d8c15678583013a53ea54ad796a182db9472f
fleet-lifecycle-check.ts             0180c7f79e291014777991d851c91cf428786036255de60b2082076e783c77c2
fleet-route-rotation.ts              12137abd9dbecbac1bb85661f863e717a1de92026e6487f7c4542157d7298e08
manifest-check.ts                    5e0e2834eb5be554a52a8ecf7d2b4f9b963b7350a998b759c19aa72b749ad68a
fleet-server-http-test-support.ts    85a3b74497a901146fd263dbb08e75eec9719e5c56de9a3911361a10373888f5
fleet-server-shutdown-child.ts       3243f92a51cd634135bbc88be3dedf83ff65d3d454503e5c7738bc796bb5c38c
fleet-hard-loss-runtime-child.ts     ad5d05ecb6992933d5bac637b165203bf5ff70fb4d3c6a411a979bd432492d17
```

The exact `manifest-check.ts` permitted Function anchor remains
`` const esc = new Function(`${escSrc} return esc;`)() ``. The extracted `ui.html` escape expression remains
149 UTF-8 bytes with SHA-256
`13b2b7911c81246e6fa9e4994402beaac1025ad16c8de12a69c5737228446140`. Any byte drift requires an explicit
new owner decision; it does not broaden either exception.

The successor additionally owns exact signature sets for all new R, cross-guard, A-local, B1-B4, digest,
catalog, capability, and final owner bytes. It must preserve every current #54 RED control while adding
positive controls that distinguish a legitimate new production importer from an unauthorized copied owner.

## 12. RED-first evidence matrix

Every row begins RED against unchanged production. A test written after GREEN, a test that imports the
production constant as its only oracle, a skipped/todo test, or a failure caused only by a missing file earns
zero evidence.

| ID | RED mutation/control | Required GREEN evidence | Credit boundary |
|---|---|---|---|
| I1 | Swap one actor-fact and consumable action; add unknown action; duplicate action across sets. | Independent action-partition encoder rejects; all exact literals pass. | Joint R/B2 interface only. |
| I2 | Remove/reorder one of the exact six R/B2 joint slots; alter the action hash, any of nine fact/audit/closure arms, joint id, parent key, XOR, unique, FK, or reverse signature. | Shared encoder refuses partial/mismatched joint semantics and slots; independent implementation reproduces the 302-byte hash and extended joint payload. | No final digest until all groups complete. |
| I3 | Actor-fact assertion commits without O/E/F, or consumable assertion gains E/F. | Statement/COMMIT fails for all eight actor-fact actions; only three consumable actions admit retained assertion-only state. | R/B2 closure only. |
| I4 | MUTATION/provider XOR partial, scope swap, valid foreign assertion/consumer, duplicate Session consumer. | Exact XOR, unique domains, immediate/deferred parents, and byte-equal reverse edges fail under both recursive settings. | B2 physical slice only. |
| I5 | R issues Session DML, accepts raw DB, or B1 calls R facade/accepts a callback. | Static/AST owner gate and type/runtime negatives leave only request pair + private B1 port. | Interface ownership only. |
| I6 | Omit/swap/change each Session-genesis node; bind before E; leave each strict subset after simulated loss. | B1 statement/COMMIT/reopen accepts only clean prestate or complete binding-last graph on both drivers. | B1 only after exact annex. |
| I7 | Forge/copy/proxy/serialize/cross-pair each capability; digest-only write-handle comparison. | Rejects before id/time/SQL; same-factory complete owned bytes pass. | Capability boundary only. |
| I8 | Change bigint through `number`; feed `9007199254740993`; use noncanonical public decimal. | Both drivers read exact bigint; default rounding paths are negative controls; canonical decimal only. | Reader/API representation only. |
| I9 | Copy one cross-guard into #51/#53/B4, use another group/annex, duplicate/omit a slot, or let B4 install SQL. | Exactly `R_OPERATIONS_CROSS_GUARDS/R_OPERATIONS_CROSS_GUARDS_V1`, three records, one selected owner inode; B4 only asserts hashes. | Cross-guard annex only. |
| I10 | Alter a pinned #51/#53 source byte while leaving copied equivalent SQL. | Pin and inode/signature gate fail; no semantic-equivalence waiver. | Imported-owner closure only. |
| I11 | Missing/extra/out-of-order/duplicate root or nonproduction launch, manually chosen id, invented path/class, stale source/declaration hash, or local overlay. | Strict parser, both id derivations, categorical launch-vector partition, canonical encoder, and independent equality reject; one catalog hash is shared by all records. | Catalog only; no product root credit. |
| I12 | Symlink/hardlink/percent/file-URL/extension/generated sibling reaches an owner or root. | Realpath `dev:ino` closure and direct-resolution controls reject every alias. | Source identity only. |
| I13 | Hide copied DDL/domain in JSON/HTML/native/worker/generated asset or outside parsed source. | Recursive raw every-regular-file scan finds it and rejects escape. | Raw-artifact closure only. |
| I14 | Nonliteral dynamic import/require, module internals, VM/Worker/eval/Function/constructor alias. | AST/alias/new-expression controls reject all inherited #54 vectors. | Loader closure only. |
| I15 | `NODE_OPTIONS`/path/symlink/tsx env injection by assignment, alias, delete, define/assign/reflect. | Parent preflight and mutation AST audit reject before graph analysis. | Loader environment only. |
| I16 | Unlisted bare package, importer-relative package escape, host-capable transitive dependency, or direct importer/root reachability drift. | Installed realpath containment and exact two-way authority-owner allow-map checks reject. | Dependency closure only. |
| I17 | New child-process owner, changed current TCB byte, or production reach to a nonproduct child. | Exact TCB hashes and reachability fail; catalog membership cannot waive them. | Child/TCB closure only. |
| I18 | SQLite extension/native binding/attached writable/TEMP/generic opener/raw handle escape. | Constructor/AST/raw SQL/role owner audits reject every inherited vector. | Database-loader closure only. |
| I19 | Install historical then final, final then historical, with both drivers and recursive triggers ON/OFF. | Exact duplicate boundary fails and rolls back to zero partial seed/marker in every matrix cell. | Replacement, not compatibility. |
| I20 | Fail after each object, nested savepoint, caller rollback, unknown COMMIT, corrupt reopen; for asset clean-id classification distinguish byte-identical content, same digest/different canonical bytes, partial selector, and absent selector. | Exact transaction ownership and exhaustive outcomes, including `CONTENT_CONVERGED_NO_CAUSAL_PROOF`, `ROLLED_BACK_CONTENT_DIGEST_COLLISION`, corruption, and exact rollback; no partial authority or blind retry. | Purpose module only. |
| I21 | Hash prose, absolute path, duration, filesystem order, hex text, or unresolved/zero hash. | Independent byte fixture matches exact framing and rejects all excluded forms. | Digest grammar only. |
| I22 | Publish partial `FINAL_V12_SHARED_INTERFACE_DIGEST_V1` or claim final roots before owners exist. | Build/evidence gate fails until every group and root hash is concrete and independently reproduced. | Zero product/global credit. |
| I23 | Add/drop a slot, substitute group/annex/kind/operation, populate an inapplicable field, exceed a vector bound, use a free-form role token, bind an operation to a differently named interface/method, leave a non-void operation result enum empty, or populate a void operation result enum. | Exact 71-slot plan, applicability matrix, owned-operation method/return equality, void/non-void enum rule, closed role grammar, and independent encoder reject. | Interface grammar only. |
| I24 | Normalize SQL, hash `sqlite_schema.sql`, change a source newline/BOM, hash bundle output, concatenate statements, or use hex text where raw32 is required. | Exact runtime SQL-string/source raw-byte fixtures change the expected payload/source/record digest and reject. | Byte ownership only. |
| I25 | Include the digest source, catalog raw-file hash, encoder, loader, gate, or closure receipt inside its own upstream hash; try a placeholder/fixed point. | Acyclic stage validator rejects; post-D derived source and receipt are the only accepted direction. | Digest artifact only. |
| I26 | Ambiguous kind/class, conflicting role marker, cross-package entry, rejected shell operator/quote/escape/env form, PATH or `.bin` authority, unsupported Node flag/order/test operand, changed Worker/child/VM option, bundle outer/property drift, added import/require preload, selector drift, or id prefix collision. | Closed script/env/Node/npm-bin, finite option/bundle, direct-native context, exact AST terminal lowering, priority/marker, partition, containment, launch-vector, id, and bound checks reject. | Root discovery only. |
| I27 | Add/remove/rename a catalog parser, digest consumer, encoder, raw catalog loader, test importer, barrel, or generated sibling; bypass one required support-role edge. | The six-role closed map plus exact path/hash direct importer/loader and root-reachability sets reject in both directions. | Integration support closure only. |
| I28 | Keep an expected closure digest while changing a transitive file, edge, literal specifier, raw asset, installed package/native byte, package instance, target condition, Node/helper executable, loader environment/state, probe delta, system library, architecture slice, coordinate, or allowed root. | Dual resolution plus independently derived target/allowmap/state/probe/package-instance/coordinate/file/edge/two-seed native vectors and production/nonproduction closure digests disagree and reject. | Transitive closure only. |
| I29 | Reorder a shared DTO field/method, merge or object-wrap outcome unions, change a public decimal/digest to bigint/bytes or vice versa, widen a literal boolean, or define/re-export an equivalent local type. | Exact TYPE/IFACE tokens, enum vectors, sole source owner/inode, direct-importer map, and canonical public-value validators reject every mutation. | Shared result/outcome/error ownership only. |
| I30 | Validate a historical asset content hit/config-resolution asset/all-scope reopen by forging a current handle, accepting a partial stored fact, returning row/existence data, adding generic repository access, giving B4 SQL, or passing B4 the full two-method integrity port. | Two factory-private single-row methods plus the separately minted one-method aggregate port reject each mismatch without disclosure; B4 receives only aggregate + two purpose reopen ports. | Historical fact/reopen boundary only. |
| I31 | Copy B7 signer/claim bytes into operational code, pass an unknown signer bag, use the acceptor to mint, share issuer/acceptor identity, expose handle claims, or alter prepared-result property/decimal shape. | Exact issue-request equality, distinct factory-private issuer/acceptor provenance, B7-only signing, opaque handle, and prepared-result TYPE/source-owner gates reject. | B7 issuance boundary only. |
| I32 | Give `writeFreshPlatformServicePrincipalSeed` a fabricated success enum/result, change either parameter owner/type/mode/order, or bind a wrapper method. | Exact owner-ref hashes, interface/method equality, two parameters, empty result enum, and `RETURN T_VOID` reproduce the current owner signature. | Imported service-seed writer only. |
| I33 | Omit/reclassify one package script/bin/descriptor/wrapper/loader/codegen surface, hide an argv preload, accept a nonliteral AST/API/output, choose another terminal/selector, or classify by script-name heuristic. | Full-repo discovery through the closed command and AST tables yields one canonical surface vector exactly partitioned by roots, Boss-confirmed nonproduction entries, and the two differently typed post-D support surfaces. | Launch discovery only. |
| I34 | Encode an absolute installed path, normalize case/Unicode, swap lock node/integrity, alias one inode, omit an instance, mix import/require conditions, promote a transitive `.node` to root, select another `better-sqlite3` SSA value, omit one native import/probe image, or permit an unadmitted product-native byte. | Structured coordinates, context rule, lock-bound instances, dual resolver/target tuple, pinned binding evaluator/eight-row prebuild map, exact-one selection, two-seed fixed point, containment/inode, and receipt reproduction reject. | Closure coordinates only. |
| I35 | Omit/duplicate the helper child, treat its executable bit as a standalone launch, change its gate selector/path/hash/mode/magic/argv/env/input/invocation count, or subtract a different child surface. | Independent discovery yields exactly one helper `CHILD_PROCESS`; the nested receipt record, terminal evidence, empty vectors, target hash, one closure edge, and two fresh runs must all byte-equal before only that surface is removed. | Probe-helper launch carve-out only. |
| I36 | Add a ninth allowmap row, use the right hash at a second coordinate/instance or wrong target/path, admit a build fallback/native sidecar, omit a helper system dependency, or introduce a wrapper/manual mapper under new bytes. | Literal eight-row vector, sole selected product record, exact two TCB profiles, per-seed recursive system records, and fail-closed native classification reject before catalog equality. | Native TCB admission only. |

Required aggregate execution after future implementation is: every #49-#54 local gate; Session execution and
proof gates; configuration-v2/C and asset gates; publication foundation; both-driver object/oracle and fault
matrices; the successor source-owner integration gate; typecheck; exact source/package/lock diff; independent
current-byte P0-P3 review; and mandatory current-byte Fable review, all with zero skip/todo. Local green does
not imply a final manifest, initializer, opener, OIDC, UI, CLI, Runtime, deployment, or product.

## 13. Confirmation blockers and required next decisions

This draft cannot produce implementation authority or a realized shared digest until Boss confirms later
exact postimages that resolve all of these:

1. `[A]` the sole three-trigger cross-guard module path (section 7 candidate or a replacement);
2. `[A]` the canonical root catalog path and its eventual complete root/nonproduction entries/hash;
3. `[A]` the P sandbox-profile and model-profile physical owner paths, exports, and source hashes;
4. `[A]` the B1, B2, B3, B4 physical module paths and their literal DDL/SQL/API/reopen bytes;
5. `[A]` exact R residual DDL/source bytes, B7 crypto/source bytes, and operational writer/reader bytes;
6. `[A]` A-local exact bytes and every imported interface record after its source is current;
7. `[A]` all six post-D support paths/hashes, the exact gate package launcher, and each target's sole
   probe-helper coordinate/raw hash/terminal evidence under its closed audit profile; and
8. `[A]` the independently reproduced complete `FINAL_V12_SHARED_INTERFACE_DIGEST_V1` postimage.

The future final root list is expected to grow as real product composition lands. That is not permission to
guess entries now: the format and equality algorithm are frozen here, while each concrete root arrives only
through its separately confirmed owner annex and forces a catalog/shared-interface rehash.

## 14. Zero-credit and implementation prohibition

**DO NOT IMPLEMENT THIS DRAFT.** It authorizes no production source, test source, package script, dependency,
generated file, catalog file, schema install, SQL, DML, marker, manifest, initializer, opener, HTTP/UI/CLI,
secret adapter, or live-document edit. It grants no compatibility exception. It does not make the proposed
module/catalog paths current authority.

No credit is earned by:

- computing only the action-partition hash or a partial shared digest;
- adding a local package root list, wrapper gate, short denylist, or grep scan;
- keeping the old and successor importer maps green through aliases;
- copying accepted #51/#53/#54 bytes into a new owner;
- passing a schema/codec/unit test without real RED history and the complete aggregate gate;
- treating a row, id, digest, service-principal spelling, or structural TypeScript object as capability; or
- presenting a local fragment as Admin UI, Session, O12, Stage 04, global publication, Fable, security,
  deployment, or product completion.

The permitted next action after independent review is to publish this annex's exact SHA-256 and ask Boss to
accept or reject that exact postimage. Only acceptance makes the non-`[A]` recommendations eligible inputs
to later literal annexes. Each later annex still requires its own exact-hash confirmation before RED or code.

## 15. Self-adversarial P0-P3 review

### P0 — blockers

1. **False final digest:** prevented by the encoder's nonempty concrete source/root hash requirements and the
   explicit no-value ledger in section 9.7.
2. **R-only assertion finality:** prevented by the exact six-record R-partition/B2-table/four-reverse joint
   set, one partition hash, and refusal to confirm either R or B2 independently final.
3. **Dual Session writer:** prevented by R table/preparation ownership, B1-only DML/reopen, a one-way opaque
   request capability, and no callback/raw handle.
4. **Open path silently selected:** cross-guard and catalog candidates remain `[A]`; unresolved paths cannot
   enter a record or digest.
5. **Weaker replacement gate:** all accepted #54 algorithms/vectors are enumerated as minimums; the old
   mutually exclusive importer map is replaced rather than required alongside the final map.
6. **Operational copies B7 authority:** prevented by the exact issue request, distinct factory-private
   issuer/acceptor roles, B7-only signing, and opaque two-field prepared result.
7. **Joint record overclaims unwritten APIs:** prevented by limiting the six-slot cutline to its action hash,
   exact fact/audit/closure arms, projections, keys, and constraints; operation API bytes stay in their own
   records.

### P1 — likely authority/recovery failures

1. **B4 becomes SQL owner:** closed by zero statement/guard/install ownership and hash-only catalog/assertion.
2. **Historical facts require forged current provenance:** closed by the two-method non-disclosing single-row
   port, separate one-method aggregate port, exact full records, purpose-private scanners, R orchestration,
   and zero B4 SQL/full-port access.
3. **Result/type drift between successor and operational owners:** closed by one API-module definition,
   exact TYPE/IFACE token equality, enum vectors, direct type-only imports, and no re-export/alias.
4. **Digest-only outcome recovery:** closed by mandatory complete canonical bytes plus verified claims.
5. **Service row becomes authentication:** closed by distinct authenticated-service capability and locked
   byte comparison to the namespace.
6. **Inode identity becomes a portable manifest field:** closed by keeping runtime `dev:ino` as evidence while
   catalog bytes use canonical path and source hash.
7. **Future roots invented now:** current contribution is explicitly zero; discovery and exact equality
   force later real entries.
8. **Support helper laundering:** closed by the six-role edge map, exact path/hash substitutions, empty
   production reach for five support roles, plus one separately encoded gate-owned helper child bound to its
   call selector, coordinate/hash, empty argv/env, target, TCB dependency closure, and post-D receipt.
9. **Void writer gains a fake result or arbitrary role tokens:** closed by operation binding, AST-lowered
   source equality, pinned owner references, and the service writer's exact `RETURN T_VOID` vector.
10. **Launch or installed-path ambiguity:** closed by the literal script/env/Node/npm-bin grammar, finite
    option/bundle and native-root context rules, wrapper/OS-descriptor and AST/API terminal selectors,
    categorical root/nonproduction equality, dual target-conditioned package resolution, structured
    coordinates, lock-derived instances, the pinned `better-sqlite3` SSA evaluator, encoded literal eight-row
    native map and sole target selection, loader state, duplicate image probes, and recursive two-seed
    target/native/system-library closure.
11. **Finite loader-symbol audit overclaims arbitrary native safety:** closed by admitting exactly one product
    coordinate under eight target-specific raw hashes, one exact helper TCB coordinate/hash, two closed audit
    profiles, and no generic native-byte fallback. New wrapper/manual-mapper bytes fail before reachability.

### P2 — operability/evidence risks

1. Independent encoders must use literal fixtures and raw bytes; importing production constants as the sole
   oracle is rejected.
2. Every-entry/recursive raw scans, both native dependency seeds, and the two fresh selected-addon probes may
   be expensive, but reducing them to sampled roots, one probe, or a denylist is not an allowed optimization.
3. Root/source changes intentionally force cascading rehash and review; a cache may accelerate computation
   only if the uncached result is byte-identical and independently checked.

These are bounded execution costs, not open P2 correctness findings; weakening completeness to remove them
would reopen P1 authority drift.

### P3 — deferred without weakening this boundary

1. Concrete secret adapters, OIDC deployment profile, capacity limits, login audit, lifecycle matrices,
   final object inventory, and product route/UI details remain separate decisions.
2. The root catalog may remain incomplete throughout zero-credit slice work; it becomes final only when all
   production entry/load surfaces exist and receive an exact confirmation.

**Self-review verdict:** `RESEARCH_DRAFT_READY_FOR_SAME-REVIEWER CURRENT-BYTE RE-REVIEW — P0:0 P1:0 P2:0
P3:0 / EXPLICIT [A] FUTURE-BYTE BLOCKERS / NO REALIZED SHARED DIGEST / NO IMPLEMENTATION OR PRODUCT CREDIT`.
This self-verdict is not acceptance. The same independent reviewer that issued the prior HOLD must review
this exact new postimage; any nonzero finding returns the annex to HOLD and requires another hash.
