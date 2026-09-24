# Stage5 AST/CFG-to-R publication relation disposition

[A] Full-packet preparation under accepted Decision #69, not a selected ABI,
runtime implementation, separate scope request or review PASS. This narrows the
conditional scalar recommendation in `stage-05-minimum-recipient-projection-proposal-20260917.md`
without rewriting that hashed historical proposal.

## 1. Verified preimage and the rejected shortcut

[V] `stage-05-publication-relation-audit-20260917.json`, reproducible with
`node docs/research/.stage-05-publication-relation-audit-20260917.mjs`, records
exact TypeScript declarations, construction expressions and direct R `fact`
property-use locations. All eleven asset and twelve configuration fields occur
in their respective R consumers. This is a syntactic observation, not proof
that all fields are irreducible or that an entire classifier is correct.

[V] In `skeleton/runtime/src/platform/`, AST
`registry-agent-assets-v12-operations.ts:1720` reconstructs canonical content,
checks its digest/count/size and at 1740 constructs the eleven-field fact.
CFG `registry-agent-configuration-v12-operations.ts:1800` validates configuration,
resolved references and its publication graph before constructing twelve fields
at 1952. Their calls at 1754 and 1967 respectively enter R's stored-fact port.

[V] `registry-admin-policy-v12-stored-fact-integrity-sqlite.ts:1942` and 1960
call `withFreshSnapshot`; its body at 1851 adopts another connection, begins a
transaction, verifies, rolls back and closes. These existing calls are not
same-session join operations and cannot remain reachable in the new ACTIVE
single-snapshot path. This observation alone does not authorize deleting their
ordinary/preflight consumers; the C3 replacement ledger must dispose of those.

[R] Independent AST/CFG success scalars do not discharge the R comparisons
listed below. Keeping the old stored port to obtain those comparisons introduces
a second connection and runs R work before the final R join. Corrected
recommendation: the purpose owner seals locally validated publication coordinates;
only the authenticated, same-F04 R recipient reads the necessary coordinates and
compares its own retained O/A/E graph. No provider/root reader or cross-owner SQL
rescan is substituted for this relation.

## 2. Relation-to-validator ledger

[V] The preimage comparisons below are in the R stored-fact file:
`assertAssetOperation` 1015, `assertConfigurationOperation` 1047,
`assertAssetFactRow` 1075, `assertConfigurationFactRow` 1101,
`assertOperationCore` 923 and `assertConfigurationPrestate` 1665.
The JSON records individual use lines and hashes rather than relying on these
human-readable line references alone.

| Owner coordinates | Existing receiving predicate | Proposed Stage5 responsibility |
|---|---|---|
| AST `orgId`, `agentId`, `assetVersionId` | Purpose lookup and operation identity equality | AST validates its exact parent/children; R compares its operation scope and target; foreign scope is not replaced by current request scope |
| AST `assetKind`, `assetDigest` | Operation arm and digest equality; kind-dependent aggregate limits | AST validates canonical content, digest, count and size; R checks its closed asset arm and digest against the authenticated coordinates |
| AST `createdByActorId`, `createdByActorAssertionId` | Operation actor, assertion and asset-fact assertion equality | AST retains exact creator identity; R validates and correlates its own attribution graph |
| AST `createdByServicePrincipalId` | Executor service equality | AST validates its retained creator field; R checks the operation executor, with PS retaining its own service-parent proof |
| AST `createdTraceId`, `createdAtMs` | Operation trace, commit time and validity interval | AST validates native/domain values; R compares trace/time and validates its interval |
| AST `requestCanonicalBytes` | Byte-for-byte equality to operation request, then independent stored SHA-256 check | AST reconstructs purpose-owned inner bytes and exact outer request; R compares bytes, not just digest or length |
| CFG `orgId`, `agentId`, `configVersion` | Purpose key, operation scope/version and counter transition | CFG validates exact configuration identity; R compares its operation and Agent prestate/current retained counters |
| CFG `configurationDigest`, `resolvedBundleDigest` | Operation digest equality | CFG owns canonical configuration/reference resolution and both recomputations; R compares its stored operation digests |
| CFG `createdByActorId`, `createdByActorAssertionId` | Operation actor/assertion/config-fact assertion equality | CFG retains creators; R owns attribution graph validation and equality |
| CFG `createdTraceId`, `createdAtMs` | Trace/commit equality, operation interval and retained prestate chronology | CFG validates native/domain values; R owns operation chronology and retained Agent prestate checks |
| CFG `expectedAgentRowVersion`, `agentRowVersion` | Expected equals configuration version; resulting equals version plus one; retained Agent row version is at least resulting | See explicit derivation below; the predicates are retained even if duplicate coordinates are removed |
| CFG `requestCanonicalBytes` | Exact operation request bytes and independent stored digest | CFG owns inner configuration reconstruction; R owns exact operation-frame equality and digest integrity |

[A] This responsibility split does not transfer AST content parsing to R or R
authorization to CFG. Existing CFG O/A/E checks are preimage responsibilities
requiring explicit lowering, not a reason to duplicate them through a new peer
reader or execute the old R port. All proof occurs against the selected shared
snapshot and fixed owner SQL, with the final join last.

[V] A second dependency must also be lowered: CFG `resolveConfiguration` at 872
calls `resolveToolManifestReference` and `resolveSkillVersionReference` and
uses canonical asset digest, byte size, names, file paths and allowed Tools to
validate bundle limits and policy. The current AST resolver at 3113 uses
`withBetterReopenSnapshot` in DORMANT and `openClassifier`/`closeFresh` otherwise;
its asset verification also invokes the old stored-fact integrity port.

[U] The ledger preserves those resolution obligations but does not yet supply
their same-snapshot lowering. Decision #69 does not authorize a new CFG evidence
recipient, an AST-to-CFG decoded reader, or R taking over purpose resolution.
The complete packet must reconcile the accepted shared-prerequisite/owner
contracts with this reference dependency. Merely forwarding the existing
resolver, asserting a digest match, or claiming the eleven/ten publication
coordinates close all AST/CFG work is insufficient. This is an explicit next
source/contract mapping obligation, not a silently added authority exception.

## 3. Concrete minimum recommendation and retained conditions

[A] For each necessary AST publication relation, retain the eleven named
coordinates above in the R-only authenticated projection. For CFG, propose the
ten coordinates obtained by excluding `expectedAgentRowVersion` and
`agentRowVersion` from the existing twelve-field fact. This is a per-relation
payload recommendation, not carrier count, an exported generic DTO, or permission
to disclose all rows. R state and relation payload must be distinct: a parent
publication relation does not make the attempted operation newly current.

[V] CFG constructs `agentRowVersion` as `expectedAgentRowVersion + 1n` at 1963.
R prestate requires expected version equal configuration version and resulting
version equal configuration version plus one at 1673–1675. Neither field may
be dropped from validation simply because its transport is redundant.

[A] Lower the two redundant coordinates as follows: CFG validates the accepted
counter equation and exact reconstructed request; R independently compares its
stored expected Agent row version to the authenticated `configVersion`, checks
the signed-64 increment bound before deriving `configVersion + 1n`, and verifies
current Agent row version is at least that result. Retain the previous/current
configuration, creator, status and chronology conditions of the accepted R
prestate. If literal lowering cannot prove these equations at the selected
ownership cut, retain the two coordinates rather than weakening a predicate.

[A] A byte payload requires detached exact copying at issuance and recipient
read; freezing a containing object does not freeze a typed array. R must never
receive an alias of owner-private canonical bytes. Provider/root receives only
opaque evidence. Do not replace byte equality with SHA-only equality, reparse
purpose content in R, or expose a configurable byte-reader callback.

[U] Eleven/ten is not a proof of global minimum or collection totality. A field
may be removed only where the final authenticated method-private context already
provides the same required coordinate. Current-operation context cannot replace
foreign graph coordinates. The full packet must bind every relation to its
issuer/factory/operation/F04/evidence/recipient and exact position provenance;
list order or a copied assertion string alone is insufficient authentication.

[A] Do not invent a single-foreign-graph restriction. Multiple disjoint complete
foreign graphs are allowed by the accepted lower-bound audit. The owner keeps
complete foreign validation responsibility; R's necessary correlations do not
authorize a scan of another owner's tables. Fixed owner/route methods must prove
coverage of current, reference-only and foreign publication relations without
an arbitrary collection cap, dynamic contributor registry or partial publisher.

## 4. Adversarial obligations for the full literal packet

[A] Allocate real source/test postimages that reject: (1) a genuine publication
contribution spliced to a different genuine R graph, including same local IDs
under a different organization/Agent; (2) altered canonical bytes with unchanged
length or claimed digest, and mutation through an aliased view; (3) valid CFG
digests with wrong expected/current Agent counters, overflow or chronology;
(4) a reference-complete AST/CFG contribution labeled newly current; and
(5) retaining the old fresh opener in ACTIVE, even when every local check passes.
Include positive current/reference/complete-foreign controls and all applicable
native drivers. These are unexecuted allocations, not newly green tests.

[U] Still required: exact publication relation selection/cardinality for all
routes, all other owner-to-R relation maps, PSE referral totality, fixed reader
signatures and non-escape import closure, F16 semantic annex and atomic F18,
complete literal source/test postimages and the single applicable Claude review.
This disposition resolves the unsupported scalar shortcut; it does not close
Stage5 or authorize implementing a partial packet.
