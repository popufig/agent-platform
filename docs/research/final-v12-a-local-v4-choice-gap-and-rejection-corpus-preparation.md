# Final-v12 A-local binding-v4 choice/gap and rejection-corpus preparation

**Status:** `[U] RESEARCH-ONLY PRECHOICE PREPARATION / DO NOT IMPLEMENT / DO NOT TREAT AS AN EXACT
ANNEX.` This document prepares the smallest safe decision surface for A-local. It records accepted semantic
invariants, predecessor dependencies, required responsibility boundaries, present evidence, and concrete
missing choices. It selects no physical source path, module split, export signature, DDL, SQL, codec byte,
error/result spelling, provider or connection lifecycle, composition root, source-owner set, root catalog,
shared digest, compatibility path, or migration.

This document changes no production source, test, package script, decision, buildable specification,
milestone, marker, manifest, schema, database, or filesystem protocol. The current BindingV3 and historical
binding-authority sources are a **rejection corpus only**. Nothing in those sources is an import, fixture,
fallback, golden, or implementation template for final-v12 A-local.

## 1. Snapshot, authority, and invalidation

Snapshot: 2026-08-21, repository `HEAD` `1c8f675f5443bd48f4b37bea404a2e9e7d90ebad`.

### 1.1 Governing and accepted inputs

| Input | Current SHA-256 | Authority used here |
|---|---|---|
| `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` | Repository process, evidence, language, and confirmation rules. |
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | Normative product and trust-boundary contract. |
| `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` | Latest accepted mechanism, especially Decision #45's binding-v4 and offline-restore revisions. |
| `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | Rejected dual authority, BindingV3-credit, structural provenance, and replacement-guard branches. |
| `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | Non-conflicting buildable binding-v4, projection, publication, loader, and restore gates. |
| `docs/specs/durable-store.md` | `04b96f761ae2c370dc1023edf90ab17babe7a4de13d35d978d9400fd77693450` | Non-conflicting backup/restore contract only; its stale V3 wording is isolated in section 10 rather than used. |
| `docs/research/final-v12-prerequisite-semantic-confirmation-packet.md` | `108a14ae1b5a86f459f281291bcc93b8c61e0cf3312e47a2f451333e08a118a5` | Boss-accepted research semantics U10 and U13; no literal-byte authority. |
| `docs/research/final-v12-prerequisite-semantic-acceptance-receipt.md` | `82f7a6cffdabd4073541f76d46cbb44421023a42aa79107c6bd78ef56daf8c21` | Evidence that Boss accepted the exact semantic packet only for later research drafting and review. |
| `docs/research/mutation-route-final-v12-prerequisite-sequencing-packet.md` | `fff3b43f965c72f7b101dd94fa898de551e6be619a873a26bba5bfe23f7e7c6c` | Incorporated A-local responsibility detail and negative evidence, subordinate where the accepted umbrella overlaps it. |

`[V]` The acceptance receipt records Boss's exact-postimage acceptance and limits it to later research
drafting and independent review; it explicitly withholds literal-byte and implementation authority
(`final-v12-prerequisite-semantic-acceptance-receipt.md:3-16`). `[V]` The accepted packet requires an
A-local-first, zero-credit annex followed by reimport and rehash in coupled Package AB; A-local is never
independently usable (`final-v12-prerequisite-semantic-confirmation-packet.md:315-335`).

### 1.2 Safe-prechoice inputs, not accepted literal authority

| Input | Current SHA-256 | Permitted use |
|---|---|---|
| `docs/research/final-v12-shared-interface-owner-gate-exact-draft.md` | `2243b2667e568c6e7e4c2c6c128356ab8ae34e3c40729b9bdeb722c0401be1fa` | Supplies the five proposed shared slot/export names only; its own lines 919-922 say unwritten-module names remain exact research recommendations. |
| `docs/research/final-v12-joint-source-owner-completion-preparation.md` | `08f1fe6ae9e498c0d4e6f7386f34767f8e4fa751856229c0bfcd1227c1df269f` | Confirms that all five A-local source/API/codec/schema/role postimages and source closure remain missing. |

The proposed names are:

1. `CanonicalBindingV4`;
2. `A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT`;
3. `ALocalDatabasePublicationPortV1`;
4. `ALocalFilePublicationPortV1`; and
5. `ALocalRepairProvenancePortV1`.

`[U]` These names identify responsibility slots for this preparation. They do not choose TypeScript
signatures, paths, files, method names, result types, error enums, role lifetimes, or implementation bytes.
Any material change to a governing pin requires semantic diff review. Any future exact annex requires its
own complete current-byte pins, independent review, and explicit Boss confirmation before RED or
implementation. There is no compatibility interpretation of changed input bytes.

## 2. First-principles invariant and trust boundary

The underlying problem is not “upgrade a V3 file.” It is to make one durable control-plane deployment
selection reconstructible from exact retained authority after retry, process loss, or offline restore,
without trusting a cache file, a derived member relation, a sandbox, a caller DTO, or a historical codec.

The state ownership is therefore:

| State or decision | Owner/boundary |
|---|---|
| Exact deployment selection, publication epoch, active pointer, binding history, and restore epoch edge | A-local control-plane authority. |
| Canonical binding content | Retained canonical v4 bytes owned by A-local, not its projection and not its named file. |
| Ordered binding membership used by SQL parents | A-local derived projection, sealed against the canonical parent in both directions. |
| Product Session, configuration C, Tool/Skill, profile/model, and service-principal facts | Their exact predecessor R or P owners; A-local consumes them but does not recreate or own them. |
| Immutable named binding file | A-local cache/handoff protocol; never authority. |
| Full offline-restore coordination, attribution, epoch advance/fencing transaction, outcome classification, and completed DB+file reopen | B1 inside the coupled AB authority, not A-local. |
| Repair admission | A-owned closure-private one-use provenance; composition passes only the narrow B1-facing capability. |

`[R]` Treating the cache file as authority would invert the control-plane boundary. `[R]` Treating the
projection as co-authority creates two possible answers for ordered membership. The falsification ledger
therefore requires canonical bytes as sole content authority and child-first, parent-last, fully
reconstructed projection equality (`docs/falsified.md:846-854`).

## 3. Accepted A-local invariant inventory

This section records only already accepted semantics. It does not turn them into literal API or schema
choices.

### 3.1 One complete A-owned singleton

The final A-local annex must account for one complete `platform_authority_state(singleton = 1)` declaration,
not a fragment that assumes another package will add fields later. Its accepted responsibilities include:

- the positive global deployment epoch;
- the all-null/all-non-null active binding id/digest/publication-epoch triple;
- the positive next-binding-publication-epoch counter;
- the active sandbox-profile selector;
- the immutable `model_profile_digest` parent derived from the deployment-owned canonical model source, with
  no separate model selector;
- the retained timestamp/audit state needed by the accepted transitions; and
- exact-one, immutability, retention, no-replace, pointer-shape, publication-monotonicity, and restore-edge
  closure.

`[V]` The accepted A-local boundary assigns the sandbox-profile selector, model-profile digest parent, epoch,
binding pointer/counter, and complete singleton declaration to A itself, not to P
(`mutation-route-final-v12-prerequisite-sequencing-packet.md:
179-198`). `[U]` Exact column order, names beyond already accepted names, affinities, collations, CHECK text,
FKs, trigger split, object count, and SQL bytes remain for a later exact choice.

### 3.2 Canonical v4 bytes are sole binding content authority

The future codec responsibility must create, accept, parse, and exact-re-encode only the closed v4 domain;
derive the content identities from exact canonical payload bytes; preserve the accepted declared member and
asset ordering; and reject every V3/V2 document rather than convert or alias it.

Accepted semantic facts include:

- `document_version = 4`;
- the canonical member field is `configuration_digest`, not V3's `config_digest`;
- binding id and binding digest are absent from the payload and are derived from its exact hash;
- the envelope is the accepted closed four-key envelope;
- full SHA-256 text is used in the binding domain, with one strict boundary to predecessor bare digests; and
- the member-array digest and outer binding digest are distinct domains and must be recomputed.

`[V]` Decision #45 fixes this v4 direction and makes version 3 an unpublished predecessor
(`docs/decisions.md:1994-2022`). `[U]` This preparation intentionally does not reproduce a literal payload
key list, canonical encoder algorithm, byte vector, limit constant declaration, TypeScript representation,
or error spelling. Those are exact-annex bytes, not safe prechoice output.

### 3.3 Child-first projection, binding-last parent seal

For a new binding, every SQL member row is derived from canonical v4 member bytes and inserted child-first.
The binding parent is inserted last—the accepted child-first/binding-last relation—and seals the complete
contiguous derived set. The active pointer cannot
publish until that parent seal succeeds. Fixed readers and completed reopen must reconstruct the parent and
projection in both directions and compare exact bytes; count-only, digest-only, or projection-only agreement
is insufficient.

`[V]` The buildable authority contract requires member rows first with immediate Session/C parents and a
deferred future binding parent, then a parent-last completeness seal (`route-turn-authority.md:3825-3838`).
`[U]` Exact member columns, keys, ordinals, collations, FK timing declarations, count fields, indexes, trigger
bodies, statement order within each fixed phase, and object inventory remain unselected literal choices.

### 3.4 File-before-DB; DB commit is the only publication point

The accepted crash order is:

1. validate trusted service attribution and exact predecessor facts;
2. install or prove the exact immutable owner-only named v4 envelope file and durably complete its file-side
   protocol;
3. in one A-owned writer transaction, lock the singleton, revalidate exact P/R facts and current pointer,
   insert derived members child-first, insert the binding parent last, and allow its guarded transition to
   publish the pointer; and
4. treat the successful DB commit—not file installation or an alias—as publication.

The exact file plus zero target members, zero target parent, and no target pointer is the one accepted
file-only inactive pre-state. It may be retried only after the observed singleton pre-state is revalidated.
A changed pointer requires fresh locked validation and ordinarily a typed stale result. Member-only,
parent-without-complete-members, pointer-to-absent-target, mismatched bytes, or a missing file behind committed
authority is fatal outside the separately attributed repair/restore protocol. A retained exact historical
row must never be reactivated.

`[V]` Decision #45 and the buildable spec make the immutable file a cache/handoff, install it before the DB
transaction, and make the DB commit the sole publication point (`docs/decisions.md:2024-2051`;
`route-turn-authority.md:3856-3897`). `[U]` The exact file-port calls, OS adapter, physical source path,
temporary-name format, return values, and error enum remain unselected.

### 3.5 A-local owns only the local restore seam

A-local's restore responsibility is structurally narrow:

- declare and assert the exact retained local restore-attribution row;
- own its local shape, immutability, retention, no-replace, and history closure;
- expose the sole schema-valid relationship that can advance the singleton deployment epoch by exactly one;
- own byte-exact file validation/rebuild logic that never opens SQLite; and
- own the closure-private repair provenance needed to authorize that file action.

A-local must not own the full restore transaction, read B1 types, open the database from its file helper,
insert restore attribution from the helper, advance the epoch from the helper, fence handles, classify an
unknown commit, or claim completed cross-SCC reopen.

B1 alone owns existing-only preflight; authorized file verify/rebuild and fsync outside a DB transaction;
one DB-only `BEGIN IMMEDIATE` attribution/epoch/fence transaction with no filesystem I/O; unknown-commit
classification; and completed DB+file reopen before any operational capability escapes.

`[V]` This ownership split is the Boss-accepted U13 branch
(`final-v12-prerequisite-semantic-confirmation-packet.md:378-390`). The accepted inactive restore state is an
exact completed file plus absent restore row, old epoch, and unfenced handles. Only that exact pre-state and
the complete post-state are admissible; row-only, epoch-only, partly fenced, wrong-attribution, and
post-commit file mismatch are fatal.

### 3.6 One-use, A-owned repair provenance

Repair admission is an authority boundary, not a structural TypeScript type:

- A owns the mint and accept closures and the repair behavior;
- provenance is factory/closure-private and not serializable authority;
- one accepted permit authorizes at most one dispatch;
- reentrancy, replay, cross-factory, forged shape, copied properties, Proxy/look-alike, and direct raw-acceptor
  use must fail before filesystem mutation;
- the helper consumes only already-authorized retained exact envelope bytes in a clean staged target;
- B1 receives only the frozen narrow B1-facing repair capability injected by exact composition; and
- A imports no B1 type, source path, token spelling, provenance checker, or callback into a B1 public facade.

`[V]` The accepted detailed boundary requires A to own both provenance closures and forbids B1 forgery,
inspection, replay, or raw acceptor access (`mutation-route-final-v12-prerequisite-sequencing-packet.md:
212-241`). `[R]` A visible brand, pair id, serialized token, or structural shape is forgeable
(`docs/falsified.md:1119-1131`). `[R]` Marking a one-shot capability consumed only after dispatch leaves
reentrancy and post-dispatch retry windows (`docs/falsified.md:587-592`).

### 3.7 Zero independent product credit

A-local may be drafted, reviewed, and eventually tested as a zero-credit slice only. Its current bytes and
exact predecessor interfaces must later be reimported into one coupled Package-AB confirmation and shared
interface seal. A-local cannot publish a final-v12 database, create a usable Session, prove full offline
restore, earn a marker, or escape AB rereview by passing local tests.

## 4. Exact predecessor responsibility dependencies

A future exact A-local annex is blocked on current physical predecessor interfaces, not on fixtures or prose.
This preparation freezes only their required responsibilities:

| Owner | Exact responsibility A-local must consume later | What A-local must not infer |
|---|---|---|
| P sandbox profile | Immutable selected sandbox-profile parent and exact image/profile digest boundary. | No authority selector, epoch, Session, binding, or restore ownership. |
| P model profile | One deployment-owned canonical model source and digest parent used by the singleton. | No A-owned model selector or mutable policy projection. |
| P service namespace/seed | Exact service-principal attribution parent used by first-creator and restore attribution. | No generic text principal or copied parent DDL. |
| R Product Session | Exact BINARY identity, ACTIVE/status facts, and immutable creation/configuration facts required by binding validation. | No historical Registry fixture and no claim that R's public facade creates the full Session graph. |
| R configuration C | Completeness-sealed C parent and children, exact digest boundary, current-C selection, and raw canonical reconstruction. | No V1 configuration, `config_revision`, aggregate-only digest, or permissive parent shim. |
| R Agent assets | Exact immutable Tool/Skill parents, ordinals, full/bare digest boundary, complete codecs, and current Agent/config selection. | No mutable source-tree read, copied DDL, or V3 asset projection. |

`[V]` These dependencies are the accepted predecessor minimum
(`mutation-route-final-v12-prerequisite-sequencing-packet.md:174-191`). `[U]` Their final owner paths, exact
source postimages, export signatures, source hashes, direct importer sets, and production-root reachability
are not yet frozen here. No transient R draft hash may become an A-local pin.

The dependency direction is:

```text
P exact profile/model/service parents --------+
                                               |
R exact Session/C/asset parents ---------------+--> A-local exact postimage
                                                      |
                                                      +--> later coupled AB reimport/rehash/review
```

There is no reverse A-local callback into P or R, no copied parent schema, and no parent compatibility shim.

## 5. Responsibility-only ledger for the five A-local slots

The following table enumerates what a later exact choice must cover. It does **not** select a signature.

| Slot/export recommendation | Required responsibility | Deliberately unresolved exact bytes |
|---|---|---|
| `CanonicalBindingV4` | Own v4 input rejection/capture, canonical payload and envelope production, exact parse/re-encode, identity and digest recomputation, ordered member/asset reconstruction, immutable returned bytes/state, and V3/V2 rejection. | Module path, function/class/type shape, field declarations, canonical encoder implementation, byte vectors, copy/ownership rules, method names, sync/async form, errors. |
| `A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT` | Own the complete A singleton; canonical binding parent; derived child-first member projection and parent-last seal; pointer/counter publication/no-reactivation closure; local restore row and sole `+1` edge; exact install/assert/reopen inventory. | Every DDL/SQL byte, table/column/index/trigger inventory, affinities/collations/FK timing, object count/order, statement names, bind/result shapes. |
| `ALocalDatabasePublicationPortV1` | Mediate A-owned DB publication responsibilities: fresh publish, exact/idempotent retry and unknown-outcome classification, current binding read, rotate snapshot read, historical/no-reactivation classification, and completed local semantic reopen. Expose neither a raw database nor generic SQL/repository authority. | Capability construction/provenance, methods and arguments, return/error enums, driver adapter, connection ownership/lifetime, transaction wrapper, reader DTO, statement names/order and SQL. |
| `ALocalFilePublicationPortV1` | Mediate immutable v4 cache/handoff responsibilities: bounded exact file installation/reuse, secure exact read/verification, and no-DB pure loader behavior. It may supply exact file verification evidence, but only the DB-side classifier/composition may combine that evidence with DB state; the file remains non-authoritative. | Physical source/module path, filesystem adapter, path parameter/derivation surface, method names, byte ownership, sync/async form, error enum, temporary/install mechanics. |
| `ALocalRepairProvenancePortV1` | Mediate A-owned closure-private single-use repair admission and exact file validate/rebuild behavior for the B1-owned restore sequence, with no DB open or authority mutation. | Token representation, factory arrangement, mint/accept/repair signatures, dispatch point, error/result spelling, retry semantics after pre-dispatch failure, composition wiring bytes. |

Required separation between the three ports is semantic, not a chosen interface split:

- the database port cannot perform filesystem I/O or leak a connection;
- the file port cannot open SQLite, publish a pointer, or mint restore authority;
- the repair port cannot become a general file writer or grant a second publication path; and
- none of the ports is public product authority or independently usable before exact composition and reopen.

`[U]` Whether these responsibilities are implemented in one physical owner file or several physical files is
a material source-owner/import decision and remains for Boss. This preparation does not infer one file per
slot, one factory per port, or any particular object shape from the proposed names.

## 6. Current rejected corpus

### 6.1 Exact current source pins

| Rejected source/test | Current SHA-256 | Rejection reason |
|---|---|---|
| `skeleton/runtime/src/deployment-binding-v3.ts` | `73a76ca3e11313c8245eaf6fc0c2d6ebc14a3729ce338c9c2ce0436a1aba72c5` | Literal V3 codec/file protocol; `document_version = 3`, `config_digest`, and `.v3.json`. |
| `skeleton/runtime/src/deployment-binding-v3.test.ts` | `5448829652ee178227c62b3f72c1da8a80a29efff2b3f1947e7aad2823b405e5` | V3 golden and file tests only. |
| `skeleton/runtime/src/deployment-binding-authority-schema-v12.ts` | `2e0847f892209b4ebf36620c7dcb50fd11a3bb43546943c57d14bc646748a923` | Historical “v12” fragment whose binding table requires document version 3 and has no derived member projection. |
| `skeleton/runtime/src/deployment-binding-authority-schema-v12.test.ts` | `114c2ffb04955e1b17f8a84e32e3a6814d4a8b58a2375e5bc44df09ecea179f5` | Tests only that historical schema shape and one SQLite driver. |
| `skeleton/runtime/src/deployment-binding-authority-v12.ts` | `7bf8325ccdcc3bf138517aaa318619987fb6d3332c21c290c4d93aa09f367afa` | Directly imports/parses `DeploymentBindingV3*`, validates historical Registry/configuration V1, inserts only the binding parent, and opens its own writer. |
| `skeleton/runtime/src/deployment-binding-authority-v12.test.ts` | `6d34e37d735830a2913f0ffc990f7ddfce70b7372a352c1e236ce999369758d7` | Historical operational tests coupled to a now-stale creation-capable Registry fixture. |

`[V]` Source inspection confirms that the historical operational publisher parses the V3 envelope and its
SQL hard-codes version 3 (`deployment-binding-authority-v12.ts:3-14,296-306,439-534`). `[V]` The historical
schema requires `document_version = 3` and owns no `fleet_deployment_binding_members` table
(`deployment-binding-authority-schema-v12.ts:102-157,281-314`).

### 6.2 Permitted and forbidden uses

Permitted use is limited to negative corpus construction:

- feed exact V3 envelopes/files to future V4 acceptors and require rejection;
- mutate V3 field spellings, version, ids, canonical bytes, ordering, and file suffix assumptions and require
  no V4 fallback;
- reproduce old projection absence and require the final schema/assertion to reject it;
- reproduce the old writer's parent-only publication and require child-first/parent-last closure to reject it;
- reproduce old file and DB protocols independently and require the final cross-boundary classifier not to
  treat either as complete V4 publication; and
- retain historical replacement, tamper, and path attacks as attack ideas, re-derived against final bytes.

Forbidden uses are:

- importing a V3 source into A-local production;
- copying or renaming its codec, DDL, writer, file helper, types, error enum, or golden bytes;
- using a V3 document/fixture as an accepted P/R parent contract;
- accepting V3/V2 through conversion, alias, dual read, dual write, migration, or repair;
- claiming a passing historical test proves any V4 responsibility; or
- using the historical source hash, test count, or “v12” filename as a shared-interface record.

`[R]` The rejected corpus is not a predecessor implementation. Decision #45 expressly rejects versions 2
and 3 rather than upgrading them (`docs/decisions.md:2044-2051`), and the falsification ledger gives the
BindingV3 `18/18` result zero final-target credit (`docs/falsified.md:846-854`).

## 7. Independent historical-test rerun and proof boundary

Environment: macOS arm64, Node `v24.15.0`, built-in SQLite `3.51.3`. Commands were run from
`skeleton/runtime` on 2026-08-21. No source or test was edited.

| Command | Current result | What it directly proves | What it does not prove |
|---|---:|---|---|
| `node --import tsx --test src/deployment-binding-v3.test.ts` | `18/18 pass`, `0 skip`, `0 todo` | Current rejected V3 codec validates its own closed schema, canonical bytes/digests/order/bounds; its V3 file helper exercises exact reuse, no-replace races, mode/type/symlink/FIFO/socket/size checks, attribution-before-file mutation, and temporary cleanup. | Any V4 field/byte/domain; child-first member projection; singleton; DB publication; file-before-DB composition; restore seam/provenance; P/R successor parents; dual-driver behavior; source closure. |
| `node --import tsx --test src/deployment-binding-authority-schema-v12.test.ts` | `16/16 pass`, `0 skip`, `0 todo` | Current historical Node `DatabaseSync` schema slice exercises required PRAGMAs, its V3 binding row, singleton pointer/counter monotonicity, retained restore-row `+1`, replacement attacks, exact object assertion, savepoint rollback, and TEMP/attached exclusion. | V4 codec/schema/member projection/parent-last seal; Better SQLite; final P/R parents; exact A singleton fields; file protocol; repair capability; B1 full restore; final DDL or object inventory. |
| `node --import tsx --test src/deployment-binding-authority-v12.test.ts` | `0/25 pass`, `25 fail`, `0 skip`, `0 todo` | The report contains 22 failing leaf tests and 3 transitively failing parent containers. Twenty leaves fail through the common fixture, one through an inline bootstrap, and one direct-publisher leaf reaches an error-code assertion but observes `INSECURE_STATE_PATH` instead of `REGISTRY_NOT_INITIALIZED`; all are affected by the absent-file/existing-only-opener drift. | No historical operational semantic is currently re-proved, and these failures say nothing positive or negative about V4. |

The combined command reported `34/59 pass`, `25 fail`, `0 skip`, `0 todo`. Repeating it with
`AGENT_PLATFORM_STATE_ROOT` unset and `AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1` produced the same result.

`[V][R]` All 22 failing leaves are affected by one contract drift, but they do not share one control flow:
20 call the common fixture that creates an empty path and immediately constructs
`ExplicitRigProductBootstrap` (`deployment-binding-authority-v12.test.ts:55-60`), one performs an inline
bootstrap at line 724, and one directly opens the publisher at line 715 and reaches its error-code assertion.
The current Registry opens through `openControlPlaneWriterDatabase` (`rig-product-bootstrap.ts:93-114`),
whose current contract requires an already-existing secure regular database file before opening
(`platform/sqlite-control-plane.ts:199-224,290-319`). The other 3 failures are parent-container consequences.
This is historical fixture/contract drift, not 25 independent authority failures. Repairing that test or
adapting it to a current initializer is outside this one-file research task and would still produce only
rejected-predecessor evidence.

No test above covers the mandatory future A-local exit gate: exact current v4 bytes, both SQLite drivers,
every statement fault, file/DB crash and race windows, exact file-only retry, changed-input retry, raw-BLOB
semantic reopen, restore local edge, pure repair-helper path/race, provenance forgery/replay/reentrancy/
cross-factory cases, importer exclusion, source-owner closure, independent current-byte P0-P3 review, and
Fable review.

## 8. Rejection corpus required for a later exact annex

These are test *responsibilities*, not selected test files, APIs, fixtures, values, or byte vectors.

### 8.1 Codec and schema rejection classes

- every exact current V3 payload and envelope, plus V2/version aliases;
- `config_digest` in place of the accepted configuration-C field;
- missing, extra, duplicate, coerced, accessor-backed, Proxy-backed, sparse, cyclic, malformed Unicode,
  malformed UTF-8, BOM, noncanonical JSON/base64, and over-bound inputs;
- binding id/digest supplied inside the payload or inconsistent with exact payload bytes;
- reordered, duplicated, gapped, missing, or extra member and asset ordinals;
- parent-only, member-only, count-only, digest-only, projection-only, and byte-different parent/projection
  graphs;
- every INSERT/UPDATE/DELETE/REPLACE/UPSERT conflict identity and pointer/counter rewrite; and
- wrong PRAGMA, TEMP shadow, attached database, alternate schema, and partial installation.

### 8.2 File/DB publication rejection classes

- V3 filename, V3 bytes, alias-only bytes, missing exact file, wrong file type/owner/mode/link count, symlink
  traversal, noncanonical root, and same-path conflicting bytes;
- crash/fault before and after every file create/write/sync/install/directory-sync boundary;
- file-only exact inactive state with unchanged versus changed singleton pre-state;
- any target member/parent/pointer subset other than exact inactive or exact complete/history state;
- DB parent or pointer publication before the exact file-side precondition;
- exact active retry that attempts to rewrite first-creator attribution;
- retained inactive binding reactivation and A-to-B-to-A pointer schedules; and
- unknown DB commit combined with file conflict, missing bytes, pointer drift, or unrelated newer publication.

### 8.3 Repair-provenance rejection classes

- caller-created look-alike, visible brand, serialized bytes, copied properties, wrong factory, wrong permit,
  cross-factory permit, and raw acceptor exposure;
- same-permit sequential replay, nested reentrancy, parallel race, and post-dispatch retry;
- pre-dispatch validation failure versus post-dispatch failure, with the exact consumption boundary made
  explicit by the later choice;
- a valid permit accompanied by envelope/path/staged-target inputs outside the separately authorized exact
  domain, without assuming that the permit itself serializes or binds those inputs;
- repair invoked while the target is not the exact clean staged target;
- helper attempts to open SQLite, insert attribution, advance epoch, fence handles, change first-creator audit,
  reactivate an inactive row, or repair a conflicting existing file; and
- B1 implementation, token spelling, callback, or type imported into A.

### 8.4 Predecessor and closure rejection classes

- historical Registry/V3 fixtures, copied P/R DDL, permissive parent shims, and aggregate-only product checks;
- archived or wrong Session, wrong/incomplete C, wrong asset order/content/digest, wrong sandbox-profile
  selector, wrong model-profile digest/source, or absent/wrong service principal;
- transient R source hash, undeclared importer, second owner, barrel/re-export, type-only import, dynamic import,
  symlink/hardlink alias, and unexpected production root; and
- local-green claims made without coupled AB reimport, root inventory, all shared records, digest reproduction,
  exact composition, and completed reopen.

## 9. Material choice and gap ledger

Every item below must stop for Boss confirmation when its concrete alternative becomes material. No
recommendation is selected here.

| Gap | Why it changes the result | Required future decision evidence |
|---|---|---|
| Physical A-local owner path(s) and module split | Determines import direction, source ownership, direct importer set, root reachability, and shared record hashes. | Complete candidate source tree and observed importer/root closure. |
| Exact `CanonicalBindingV4` API and bytes | Determines caller boundary, byte ownership, canonicalization, digest domains, validation order, vectors, and errors. | Full byte-zero-through-EOF codec annex, independent vectors, negative corpus, source hash. |
| Exact A singleton/binding/member/restore DDL | Determines authority identities, conflict domains, FK timing, parent-last closure, replacement safety, and global object inventory. | Full literal DDL/SQL/object annex and dual-driver extraction/fault matrix. |
| Database-port capability signature | Determines who may transact/read/classify/reopen, what role provenance means, and whether raw DB authority can leak. | Complete factory/role/statement/result/error/lifetime candidate and attack tests. |
| File-port capability signature | Determines path/byte ownership, file-only retry evidence, OS-effect boundary, and filesystem error classification. | Complete no-DB file protocol candidate and crash/race/path tests. |
| Repair-port capability signature and one-use transition | Determines forgery, reentrancy, replay, dispatch, retry, and B1 composition behavior. | Complete closure-private factory/accept/consume state candidate and adversarial schedules. |
| Exact P/R parent postimages | Determines every FK/read/revalidation field and the shared interface preimage. | Stable accepted owner bytes, exact interfaces, source hashes, and no compatibility shims. |
| A-local-to-B1/composition wiring | Determines one-way capability provenance and prevents A importing B1 or B1 forging A repair admission. | Later exact composition candidate with direct object-identity/dataflow proof. |
| Source-owner, root, shared-record, and digest bytes | Determines whether the chosen implementation is the sole reachable authority and closes the AB package. | Stable sources first, then full independent discovery, all shared records, two digest encoders, post-D receipt. |

The following are expressly outside this preparation and must not be smuggled into an A-local choice:

- configured-connection/provider/lifetime design;
- initializer/opener shutdown or activation order;
- B1's full restore transaction, classifier, or operational capability;
- final source path, root catalog, manifest, marker, or shared hash;
- compatibility reader, migration, alias, dual codec, dual schema, or V3 adoption; and
- public HTTP, UI, CLI, Runtime, sandbox, Docker, Workspace, or deployment behavior.

## 10. Direct-authority drift and evidence limits

### 10.1 Durable-store wording drift

`[V][R]` `docs/specs/durable-store.md:281-298` labels its future target schema-v12 but still says “active
closed v3 payload/envelope schemas” at line 286 and rejects only V2 at line 297. This conflicts with the later
accepted Decision #45 v4-only direction (`docs/decisions.md:1994-2004,2047-2051`) and the more specific
buildable route-turn contract, which rejects V3/V2 with no compatibility reader (`route-turn-authority.md:
3924-3933`). The corrected interpretation for this preparation is v4-only; the stale `v3`/V2-only wording is
excluded, not silently treated as an alternative. Repair of that live-document drift requires a separate
in-scope documentation change and is not made here because this task permits exactly one new research file.

### 10.2 Historical green and red are both bounded

`[R]` The two green historical suites do not confer V4 credit. `[R]` The red historical operational suite
does not refute V4 or establish that its intended authority assertions fail: 21 failing leaves stop before
those semantics, while the direct-publisher leaf reaches only an error-code assertion displaced by the
current path-state contract. Source inspection is sufficient to classify all three historical sources as
rejected corpus because their V3 and missing-projection facts are direct and independent of test status.

### 10.3 No freeze inflation

This document freezes only a research preparation postimage. It does not freeze A-local code, test bytes,
literal annex bytes, paths, APIs, schema, codec, ports, owner records, or product evidence. A later artifact
must not cite this document's hash as the `A_LOCAL` source hash or any of the five shared-record payloads.

## 11. Self-adversarial review

The preparation was attacked for logical gaps, authority inversion, accidental design selection, historical
credit inflation, and a simpler boundary.

1. **Historical source laundering.** Risk: secure V3 file tests look reusable. Correction: all current V3 and
   historical authority paths/hashes are in one rejected-corpus table; production import/copy/golden use is
   explicitly forbidden.
2. **Projection becomes co-authority.** Risk: child rows are treated as normalized content. Correction:
   canonical v4 bytes remain sole content authority; parent-last sealing and two-way exact reconstruction are
   mandatory responsibilities.
3. **File write mistaken for publication.** Risk: a durable named file is called active. Correction: the
   exact file-only state is inactive, and only the guarded DB commit publishes.
4. **A-local absorbs full restore.** Risk: the local restore row and helper make A appear to own cross-SCC
   restore. Correction: A owns only local structure and one-use repair admission; B1 owns every coordinating,
   attribution, fencing, classification, and completed-reopen step.
5. **Port names imply signatures.** Risk: proposed shared export names silently choose an object layout.
   Correction: the ledger states responsibilities and separately lists every signature/lifetime/error/path
   choice as unresolved.
6. **P/R fixtures stand in for physical parents.** Risk: A freezes against old Registry shapes. Correction:
   exact current P/R owner postimages and hashes are blocking inputs; no transient R hash or copied DDL is
   admissible.
7. **Local test totals become final evidence.** Risk: `18/18` or `16/16` is promoted. Correction: the proof
   matrix states exactly what each rerun proves and does not prove; the `0/25` fixture drift is preserved
   rather than hidden or misclassified.
8. **Spec conflict is silently resolved.** Risk: durable-store's stale V3 wording is selected for convenience.
   Correction: the conflict is named, precedence is applied to the later accepted v4 decision, and the
   separate live-doc repair remains visible.
9. **A large monolith obscures the smallest mechanism.** The smallest responsibility boundary is still five
   shared slots: one codec, one complete A-local schema parent, and three non-interchangeable role-capability
   responsibilities. This document does not multiply owners, interfaces, tables, or artifacts beyond those
   already required.

### 11.1 Frozen review disposition

- **P0: 0 known.** No conflict with a normative platform principle was found in the preparation boundary.
- **P1: 0 known preparation defects.** No material implementation choice was silently selected; every such
  choice remains an explicit gate.
- **P2: 1 external evidence gap.** The historical operational-authority test is currently `0/25` because its
  empty-path bootstrap fixture conflicts with the current existing-only database opener. It is rejected
  predecessor evidence and does not block this preparation, but it cannot be cited as a current semantic pass.
- **P3: 1 external documentation drift.** `docs/specs/durable-store.md:286,297` retains stale V3/V2-only
  wording; the current accepted v4-only authority is identified above, and the live spec still needs a
  separately scoped repair.

No P2/P3 item is repaired here because either repair would edit a second existing file or historical test,
contrary to this task's exact one-new-file research scope. Neither item authorizes an implementation choice.

## 12. Exit state and dependency-preserving continuation

This preparation is complete only as a gap/rejection-corpus artifact. The dependency-preserving next step is:

1. wait for stable, independently reviewed P and R parent postimages;
2. present Boss with material alternatives for A-local physical ownership and the exact codec/schema/three-port
   signatures, without bundling an unchosen option into source;
3. after explicit choice, render one full exact A-local annex containing complete DDL/API/SQL/codec/TDD bytes,
   input/source pins, rejection vectors, driver/fault/race matrix, and source-owner plan;
4. independently review and exact-hash confirm that annex before RED or implementation;
5. later reimport the then-current A-local bytes and exact predecessor interfaces into the coupled Package-AB
   review and shared-interface digest; and
6. claim no product, marker, manifest, initializer, opener, restore, O12, Stage 04, or security completion until
   every downstream owner and global closure gate has direct evidence.

**Verdict:** `READY_AS_RESEARCH-ONLY_A_LOCAL_V4_CHOICE/GAP_AND_REJECTION-CORPUS_PREPARATION /
NOT_READY_FOR_MATERIAL_DESIGN_CHOICE / NOT_READY_FOR_RED / DO_NOT_IMPLEMENT`.
