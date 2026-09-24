# Stage5 F05/F06/F09/F10 — closed provider and structural construction proposal

[A] **RECOMMENDATION FOR THE COMPLETE F01–F18/C3 PACKET; NOT ACCEPTED.**
No runtime postimage, source/import vector, factory identifier or protocol is
selected by this document. It carries forward accepted D0/#68 and the F07/F08
acquisition recommendation without repeating the D0 review or recovering missing
history. It provides complete logical input/authority allocation, not placeholder
TypeScript presented as a buildable literal annex.

## 1. Product boundary and result choice

[V] Accepted T1 gives each logical database operation one native connection and
one transaction owned by the joint-provider source. Standard completed, U13 Jdb
and ACTIVE are different nominal one-shot operations with different recipients.
The provider does no owner-row interpretation or file I/O. Root constructs and
transfers fixed capabilities; it never dispatches native or semantic work.

[A] Recommend **PROVIDER-RESULT-PER-MODE** for F06: three distinct construction
factory values in the SAME joint-provider source, each returning only its one
fixed operation type. There is no common public factory accepting a mode, union,
callback or contribution list. The three factory values are construction-only;
no product caller, Web route, B4 or B1 receives reusable provider-mint authority.

| Construction branch | Sole returned operation | Sole permitted downstream transfer |
|---|---|---|
| Standard completed | `RegistryJointDatabaseCompletedReopenOperationV12` | R-owned outward aggregate, then existing B4 outward aggregate role only |
| U13 database conjunct | `RegistryJointDatabaseFullRestoreCompletedReopenOperationV12` | exact B1 full-restore coordinator; A's final file validator arrives by its separate accepted edge |
| ACTIVE classification | `RegistryJointDatabaseUnknownCommitClassifierOperationV12` | one terminal pre-activation temporal completion associated with the same configured owner |

[A] Rationale: constructing standard completion must not mint a usable U13
restoration operation or ACTIVE classifier. Per-mode inputs also avoid capturing
irrelevant owner factories, the A correlation identity or a Node opener in a
completed-only branch. It changes construction surface count, not native-session
count: each eventual operation still opens/adopts exactly one connection once.
The already accepted configured/temporal lifecycle remains singular; it is not
duplicated by three independent configured owners.

[A] Compared alternatives: fixed-three is finite but creates two unwanted
operation identities for a one-branch construction and requires source disposal
proof; named mints avoid early unused handles but retain extra mint methods and
replay/retention states. Both were viable alternatives, not security defects.
Per-mode has a larger static declaration surface and may repeat lifecycle call
sites; accept that cost to keep capability issuance exact. No generic internal
mode-dispatch/callback engine is introduced to hide it. Small native primitives
may be shared only without gaining contribution dispatch or owner SQL authority.

[A] Every returned operation remains frozen, nominal, factory-private and
one-shot. A successful operation cannot replay success; a failed operation
retains its exact primary. Construction of a genuinely different logical
operation is not retry or hot replacement of a failed operation. Exact source
dataflow must prove that distinction and that no old operation leaks into a
new branch. No new lifecycle exemption is implied by the three factory values.

## 2. F05 — exact closed logical input allocation

[A] Recommend a separate flat closed input record for each of the three factory
values. There are no optional/nullable union members, nested phase selector,
spread extension, array, map, registry or caller-defined contributor. The ordered
coordinates below are complete logical positions; final property/type identifiers
and each owner-captured context must be printed with atomic F18, not inferred
from these labels. They are construction capabilities, not semantic result DTOs.

### Standard completed input: 13 positions

| Position | Logical input | Responsibility |
|---:|---|---|
| S01 | PI-C-OPEN | sole Better existing-only/read-only/query-only/zero-wait opener/adoption capability |
| S02 | PI-STRUCT | sole structural outer factory; completed subcap is selected by this fixed source branch |
| S03 | PI-C-PS | P_SERVICE completed construction factory |
| S04 | PI-C-PP | P_PROFILE completed construction factory |
| S05 | PI-C-A | A completed construction factory; includes model DB-parent closure |
| S06 | PI-C-B1 | B1 completed construction factory |
| S07 | PI-C-B2 | B2 completed construction factory |
| S08 | PI-C-B3 | B3 completed construction factory |
| S09 | PI-C-PSE | PSE completed residual construction factory |
| S10 | PI-C-AST | asset completed construction factory |
| S11 | PI-C-CFG | configuration completed construction factory |
| S12 | PI-C-R | R-common completed construction factory |
| S13 | PI-C-R-AGG | R-owned three-role aggregate construction factory |

### U13 Jdb input: 14 positions

[A] Use the same ordered logical S01–S13 positions, with one mandatory
`PI-U13-A-DB` position immediately after PI-C-A (U06; remaining positions shift
by one). This is a distinct containing input contract, not an optional field on
the standard record or a type alias. The A-owned identity is immutable, sealed
and bound to the exact restore operation/correlation. Provider transports it
only into A's C04 construction; A authenticates and interprets it. No raw path,
file bytes, file helper, final validator or caller correlation record enters Jdb.
The additional input is NOT another role or semantic contribution.

### ACTIVE input: 13 positions

| Position | Logical input | Responsibility |
|---:|---|---|
| A01 | PI-A-OPEN | sole Node existing-only/read-only/query-only/zero-wait native opener/adoption capability |
| A02 | PI-STRUCT | same singular structural outer factory; ACTIVE subcap selected by this fixed source branch |
| A03 | PI-A-PS | P_SERVICE ACTIVE construction factory |
| A04 | PI-A-PP | P_PROFILE ACTIVE construction factory |
| A05 | PI-A-A | A ACTIVE construction factory, including conditional P_MODEL closure |
| A06 | PI-A-AST | asset ACTIVE construction factory |
| A07 | PI-A-CFG | configuration ACTIVE construction factory |
| A08 | PI-A-B1 | B1 ACTIVE construction factory/referral producer |
| A09 | PI-A-B2 | B2 ACTIVE construction factory/referral producer |
| A10 | PI-A-B3 | B3 ACTIVE construction factory/referral producer |
| A11 | PI-A-PSE | PSE ACTIVE construction factory/referral consumer |
| A12 | PI-A-R / B0 outer | exact assembly-produced outer route factory, unchanged identity |
| A13 | PI-A-R / A0 bridge | exact configured-result bridge claimed through A12 |

[V] B0 requires two distinct transport fields for the outer and bridge; neither
is the native opener. The configured **role** opener remains captured through
the unchanged main-seven assembly input and never becomes PI-A-OPEN. [A] This
proposal accounts for all 25 inherited PI logical rows; splitting PI-A-R yields
26 distinct transport coordinates across the three input families and 40 field
occurrences (13+14+13). These counts are not shared-slot or semantic arity counts.

[A] ACTIVE construction claims A13 through A12 exactly once before exposing its
operation or completing temporal wiring, retains only the genuine route-bound
inner, then drops both construction references. Standard/U13 construction never
claims an R route bridge. Invocation-time raw construction still uses the prior
F08 vector, where R is first; input property order is not construction order.
No eighth R main input, new configured outer-factory property, or second native
opener is introduced.

[A] Owner-specific frozen contexts, where required, are captured by their
respective construction capabilities or explicitly typed in their complete
owner declarations. They cannot be replaced by a provider-decoded id/route bag.
The full packet must enumerate each actual context; the 25-row membership is
not permission to omit required parameters from a purported complete interface.

## 3. F09 — singular structural factory with incompatible phase subcaps

[V] Preserve the accepted semantic contract and fixed outer factory identifier:
`ControlPlanePublicationStructuralSessionRoleV12` exposes only
`assertGlobalPublicationStructureExactInJointSession(): void`, and
`ControlPlanePublicationStructuralSessionRoleFactoryV12` stays singular.

[A] Recommend STRUCT-ONE-FACTORY-TWO-SUBCAPS. One frozen outer factory has exactly
two mandatory readonly phase-specific construction capabilities in the order
completed, ACTIVE. Each capability has its own create and immediate accept/assert
members, native Better/Node parameter type, private provenance domain and
session association. There is no generic database type or phase argument. Each
role remains bound to its exact factory, phase and F04 session; copying methods
or cross-using shape-identical roles cannot authenticate it.

[A] The structural owner, not provider or root, owns the role implementation,
fixed prepared statements, rows and the void/throw decision. Provider may retain
the selected phase subcap for its fixed operation but never query its private
map, inspect schema results or brand a returned role as authentic. Creation is
followed immediately by own accept/assert before the acquisition ledger. The
role's semantic method remains one-shot and rejects after shared invalidation.

[A] F09 does not merge structural validity with semantic validity. Its complete
responsibility remains exact global object/BINARY tuples, separate NOCASE
namespace, exact permitted internal-schema closure, both markers and their
native storage/time/order facts, applicable sequence/table relations, non-owner
global structural constraints, empty FK check, and exactly one quick-check `ok`.
Settings, keys/verifiers, singleton seeds, configuration, Session, Fleet and
Action/effect business rows stay with their semantic owners.

## 4. F10 — no-argument creator justified by source-owned static inputs

[A] Recommend a **creator function with no construction arguments**, returning
one fresh singular structural outer factory with the two phase subcaps. Do not
use a module-global constant shared across compositions and do not accept a
caller-supplied manifest, marker version, SQL array, generic read facade, policy
callback, decoder, seed or provider table selector. The native identity and F04
halves arrive only at the per-session fixed create cut, never root construction.
Exact creator name and exports remain in atomic F18.

[A] This is not inferred from the singular interface name. Its reason is the
dependency split: structural expectations are compile-time owner-controlled
metadata, while target/native policy belongs to provider and runtime business
seeds belong to semantic owners. The structural owner requires no caller-owned
variable input to decide whether a database matches the one selected generation.
Its factory-private phase/session maps need fresh construction identity, hence
a creator rather than one ambient shared constant.

[V] New frozen-input census
`stage-05-structural-input-census-20260917.json`, SHA-256
`2c09719ae9c59ec9788e7ca76d3c0c2536d07898459ea3574804d9e1827850bc`,
reconstructs all 656 Stage4 owner objects plus the four existing publication
catalog objects on both native drivers. Both report exactly 660 explicit objects,
87 tables and 255 implicit indexes, with identical per-object origin/native-SQL
hashes and internal-object vectors. Every table remains empty, including markers;
no publisher or seed/marker write is executed. No whole-database success is claimed.

[V] Every one of the 660 `sqlite_schema.sql` values equals its original frozen
source string byte-for-byte. Nine would differ from `.trim()`. No sqlite_sequence
exists in this complete reconstructed schema. The 255 internal records are exact
observed implicit indexes with NULL SQL, not permission to accept arbitrary
`sqlite_*` objects, stats tables or an unrelated sequence table.

[A] The full literal generation must derive a closed immutable expected tuple
vector and permitted internal identities from the frozen owner metadata, retain
the unique source of each executed owner SQL literal, and freeze its exact
source/import provenance. Expected SQL **metadata comparison** is not permission
for structural code to execute foreign business queries. No runtime initializer
or caller may replace expected tuples. Do not normalize SQL with trim/case-fold;
BINARY tuple comparison and NOCASE collision checks are separate operations.

[U] Stage5's changed owner contracts still require manifest/source metadata
regeneration and exact F18 import proof; the old manifest hash is a predecessor
input, not a claimed final hash. Stage6 retains publisher, root/shared catalog,
digest and secure filesystem production composition. This census supplies
structural inputs, not any of those Stage6 outputs or a structural-role PASS.

## 5. Required negative controls and source closure

[A] Full literal tests must cover these independently, using genuine owner
positive controls and executed source mutants where exclusion is source-only:

1. Each per-mode constructor issues exactly one matching nominal operation;
   wrong coordinator, cross-mode substitution, copied/Proxy receiver, repeated
   success and failure replay reject with no new native work. Construction
   itself opens zero connections; no unused operation or reusable mint escapes.
2. Every one of the 25 PI rows has its exact fixed position. Missing/extra/
   optional/union/dynamic contributors and same-shaped wrong phase/factory values
   cannot be accepted as the full record. Both B0 fields retain exact identity;
   first foreign genuine bridge exclusion is source proof, not invented runtime
   expected-origin comparison.
3. Structural completed/ACTIVE subcaps reject cross-phase roles and native driver
   swaps; provenance is checked before semantic dispatch and invalidation before
   end/close. Check all relevant F07/F08 fault positions, not only schema success.
4. Mutate each explicit BINARY tuple, NOCASE alias, permitted internal relation,
   marker count/storage/version/time/order, sequence applicability, FK result and
   quick-check cardinality/value. No structural success for an altered expected
   manifest supplied by a caller; no semantic source predicate is silently moved
   into structural code. Empty markerless census databases remain invalid for
   full completion even though their DDL is useful structural input.
5. Static no-argument creation has no hidden environment/file/path/seed lookup,
   mutable expected-manifest setter, owner-query callback or root native work.
   Enumerate all factory value/type importers and prove the complete F18 DAG;
   no barrel, alias, migration, fallback, second opener or partial publisher.

[A] These are required future tests, not executed formal gates. Current executed
evidence is the dual-driver input census. No cross-phase role, provider factory,
structural role or full postimage exists on this document's authority.

## 6. Integration boundary

[A] Combine this F05/F06/F09/F10 recommendation with the concrete F07/F08 vector,
the F01/F02/F03 direct/phase-private/create+accept direction, accepted F04/F11/F12,
and remaining F13/F14/F15/F16/F18/C3 declarations. Material selection must see
one coherent complete packet. Do not ask Boss to choose a single property name,
claim inferred types are complete declarations, or implement one convenient
subset before the complete source/test annex and its applicable single review.
