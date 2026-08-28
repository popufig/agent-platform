# Final-v12 global publication, exact reopen, and existing-only opener preparation packet

**Status:** `[U] RESEARCH-ONLY PREPARATION — DO NOT IMPLEMENT.` This packet derives the smallest honest
decision package that can bind the final-v12 schema into one published control plane after the proposed
Decision #54 local slice. It is not an accepted decision, a complete object manifest, an initializer API,
implementation authorization, or Stage 04/O12/product evidence. Decision #54 remains `[U] EXACT CONFIRMATION
REQUIRED` in its own packet; this document does not relabel it as accepted or implemented.

This file changes no production source, package script, living decision, milestone, or buildable spec. Every
recommended module/API name below is `[A]` until one later hash-pinned exact packet freezes it. The current
worktree is intentionally dirty, so all counts and hashes are snapshot evidence and must be re-extracted
from the final candidate bytes.

## 1. Product invariant and trust boundary

The problem is not “open a SQLite file.” It is to ensure that no Web, Runtime, Administration, Fleet,
backup, or restore component can mistake a locally valid fragment, historical schema, or partially committed
graph for the one control-plane authority.

- `[V]` Identity, Registry, configuration, capability/egress policy, credentials, Transcript ownership, and
  audit state are control-plane facts. Sandbox or caller bytes cannot publish or widen them
  (`docs/core-principles.md:65-83`).
- `[V]` Decision #37 accepts one fresh Registry-v7/authority-v12 publication transaction and only two
  locked states that can succeed: exact empty publication input or exact completed state. Historical,
  mixed-marker, Registry-only, marker-only, partial, and drifted states reject without repair
  (`docs/specs/route-turn-authority.md:3259-3270`).
- `[V]` Decision #38 assigns publication and exact-complete reopen to one pinned `better-sqlite3` connection,
  followed by a closed sequential handoff to existing-only `node:sqlite` operational roles
  (`docs/decisions.md:3030-3091`).
- `[V]` The compile-time global manifest, not a database-stored fingerprint, is schema authority. It must
  compare every explicit object's type, BINARY name, target table, and normalized SQL, close the NOCASE
  namespace independently, account for exact implied autoindexes, and reject every extra application object
  (`docs/specs/route-turn-authority.md:3373-3380`).
- `[V]` The final authority write is the exact marker `('route-turn-authority', 12, db_time)`. The completed
  visible marker set is exactly `{registry: 7, route-turn-authority: 12}`; all statements after the final
  marker and before COMMIT are freshly prepared and proven SQLite-readonly
  (`docs/specs/route-turn-authority.md:3329-3354`).

`COMPLETE` is therefore a trusted locked-classifier result, **not a third schema marker**. Adding a
`COMPLETE` row/table/file would conflict with the accepted exact two-row catalog and create a second
publication authority. In this packet, “COMPLETE marker/reopen” means “the final authority-v12 marker plus
exact-complete reopen,” never a new marker.

The sole publisher owns the transition from exact empty state to the complete graph. Operational openers own
only fail-closed validation of an existing graph. No ordinary opener may create a directory or main database,
change journal mode, chmod, migrate, install DDL, insert a marker, repair a seed, or accept a legacy shape.

## 2. Verified current-worktree baseline

Snapshot: 2026-08-14, repository `HEAD` `1c8f675f5443bd48f4b37bea404a2e9e7d90ebad`, with uncommitted shared
changes. The evidence below was rerun against the current bytes during this research pass.

### 2.1 Publication foundation exists, but the product publisher does not

- `[V]` `control-plane-publication-kernel.ts` explicitly owns no production schema, marker, or seed
  (`skeleton/runtime/src/platform/control-plane-publication-kernel.ts:1-14`). Its generic plan accepts ordered
  fragments, a locked classifier, fresh/complete assertions, two one-shot marker writers, and frozen final
  verification SQL (`:73-105`). The kernel executes the accepted phase order and separates known rollback,
  known-commit response loss, and unknown COMMIT (`:1233-1381`).
- `[V]` `control-plane-publication-bootstrap.ts` explicitly owns no schema, seed, marker, or product
  composition (`skeleton/runtime/src/platform/control-plane-publication-bootstrap.ts:1-9`). It securely
  creates/validates the main file, proves eligible-empty/WAL/FULL/constraint state, and transfers one opaque
  configured handle (`:439-485`).
- `[V]` `control-plane-publication-catalog-v12.ts` implements exactly four local objects: the
  `STRICT, WITHOUT ROWID` marker table plus immutable/no-replace/retained guards. Its closed values are only
  Registry 7 and route-turn-authority 12 (`skeleton/runtime/src/platform/control-plane-publication-catalog-v12.ts:17-86`).
- `[V]` `npm run --silent sqlite-publication-foundation` passed **185/185** and
  `npm run --silent fresh-v12-schema-root` passed **43/43** in this pass. These gates cover the generic
  protocol/catalog/bootstrap and deliberately non-production handoff, not a final manifest or initializer.
- `[V][R]` No `initializeControlPlaneV12`, final-v12 manifest module, or product COMPLETE-state plan exists in
  `skeleton/runtime/src`. The generic foundation's own comments and tests say those owners remain absent.

### 2.2 Existing-only transport mechanics are not completed openers

`sqlite-control-plane.ts` opens writers using URI `mode=rw` and readers using native read-only mode, disables
extensions, establishes connection PRAGMAs, verifies WAL, and sets FULL for live writers
(`skeleton/runtime/src/platform/sqlite-control-plane.ts:290-377`). That is useful low-level evidence, but:

- `[R]` the module still exports `PLATFORM_REGISTRY_COMPONENT_VERSION = 6` (`:11-12`), not the final Registry
  7 composition;
- `[R]` the five exported role functions return a raw `DatabaseSync` immediately after path/PRAGMA/WAL checks
  (`:340-377`); they do not verify the two exact markers, global object manifest, seeds/verifiers, model
  profile, installation, policy, timing, `foreign_key_check`, `quick_check`, or complete reverse graph; and
- `[R]` current `PlatformRegistry` and `ControlPlaneAuthority` constructors call that low-level writer opener
  directly. They are historical/local compositions, not final-v12 operational-opening evidence.

An existing-only file descriptor is therefore necessary but insufficient. The future completed opener must
perform exact-complete validation before exposing any operational capability.

### 2.3 Frozen local objects are a subset, not a global manifest

The current exact local inventories have these bounded counts:

| Surface | Objects | Status and boundary |
|---|---:|---|
| Publication catalog | 4 | Accepted target/local implementation; writes no marker by itself. |
| Service-principal namespace | 4 | Decision #49 accepted and locally implemented; no exact-one seed/global completion. |
| Configuration C replacement | 10 | Decision #51 accepted and locally implemented; no writer/current pointer/audit/global completion. |
| Agent asset parent/content | 14 | Decision #53 accepted and locally implemented; no writer/reader/audit/global completion. |
| Session execution seam | 5 | Accepted/local implementation; surrounding final parents/late guards remain open. |
| Session proof ledger | 8 | Accepted/local implementation; no selector/publication/global completion. |
| Ordinary Admin purpose carrier | 5 | Decision #48 accepted and locally implemented; no root XOR/typed parents/finalizer. |
| Identity-ingress proposal | 18 | Decision #54 proposal only; absent from production and not accepted. |

The accepted/implemented rows above total **50** local objects. A hypothetical exact #54 landing would make
that bounded subtotal **68**. Neither number is the final object count and neither may appear in a production
manifest claim.

`[V][R]` The historical Registry-v7 core still exports 76 objects. It directly collides by name with at least
17 objects across the #51/#53/proposed-#54 successors, while additional differently named historical guards
still own the replaced tables and semantics. For example, it retains the old TEXT verifier/provider-subject
digest domains, old Actor/auth-session shapes, old configuration parent, redundant Skill byte-size, old service-attribution
field, and old action sets (`skeleton/runtime/src/platform/registry-v7-core-schema.ts:61-120,271-390`). It
cannot be filtered mechanically or co-installed with the successor fragments. Its 76-object result remains
historical evidence only.

## 3. Accepted semantics that the final package must preserve

The final integration decision must bind already accepted semantics without silently reopening them.

| Authority fact | Accepted owner and non-negotiable global consequence |
|---|---|
| Service attribution | Decisions #45/#49/#50: exactly one byte-preserved service-principal seed, born before every consumer, immediate parent edges, namespace membership never authentication, exact seed comparison on completed reopen. |
| Configuration C | Decisions #45/#51/#52: child-first ordered Tool/Skill refs, parent-last completeness, exact `C = (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)`, v2 canonical reconstruction on write/read/reopen, no v1/alias/side proof. |
| Agent assets | Decisions #52/#53: child-first Tool/Skill content, parent-last seal, exact v2 codecs, all conflict/history closure, authenticated actor assertion plus service attribution and action audit; pure parsers are not SQL readers. |
| Mutation source and purpose | Decisions #45-#48: every root carries source C, exact route projection and admission/model/time facts, one child-first compatible purpose parent, ordinary seven-purpose table separated from typed privileged parents, exact XOR/reverse closure. |
| Assertion/event authority | Decision #45: one-use assertion consumption across MUTATION and STEERING_EVENT, exact provider tuple/event/root equality, M2 zero-DML until an effect parent exists. |
| Recovery and route authority | Decisions #45-#47: recovery-first exact graph, complete route/C/binding or local-owner totality, binding-v4 projection, immutable model-profile digest from the same source as the model client, database-time leases, no compatibility path. |
| Publication | Decisions #37/#38: one outer fresh transaction, catalog and schema before seed/marker completion, Registry marker before global assertion, authority marker last, readonly verification, empty-or-complete unknown-COMMIT classification, exact zero-write reopen. |
| Web namespace/policy | Decision #52: one deployment org/application, one database-owned installation, OIDC GROUP admission plus separate administrator GROUP, exact interaction namespace, two independent allowlist/grant gates, action-specific assertion/fact/audit closure, no generic ADMIN. |
| Identity-ingress physical direction | Proposed #54 only: one 32-byte root, four exact HMAC domains, four-table/eighteen-object markerless slice, installation verifier, keyed subject lookup, raw token/CSRF digests, no rotation/fallback. It must not enter a final manifest unless separately confirmed, implemented, and reviewed. |

No migration, compatibility view, alias, dual read/write, legacy hash/domain, schema repair, or fallback branch
belongs to final v12.

## 4. Hard prerequisites currently missing

The global manifest cannot be generated honestly until every row below has one accepted physical owner and
checked-in exact bytes.

| Closure group | Missing DDL | Missing writer/reader/reopen surface |
|---|---|---|
| Successor Registry residual | Exact replacement for the non-reusable parts of the historical 76-object core: Agents, product Sessions, conversations/installations, conversation-Agent allowlist, interaction grants, organization/Agent administrator grants, assertions, action-specific audits, Registry settings/profile seals, indexes, late guards, and reverse totality. Final column order, collations, keys, FKs, object order, and conflict closure remain unfrozen. | Agent/grant/policy/Session genesis writers and authorized readers; raw/fatal UTF-8 reads; action-specific assertion/fact/audit closure; administration projections. |
| Identity bootstrap | Proposed #54 must first be confirmed and locally implemented. Exact OIDC deployment-profile seal, administrator seed/grant physical carrier, installation seed transaction, and their global reverse assertions are not frozen. | Root-source adapter, installation publisher/verifier integration, Actor/auth-session writer/current reader/logout writer, completed verifier comparison. |
| Configuration publication | #51 DDL and #52 pure codec exist, but Agent current/next-version CAS, `CONFIG_PUBLISHED` audit carrier/reverse edge, exact asset-parent SQL read, and configuration write/read query bytes are absent. | Fixed preparation writer, exact current reader, semantic digest reconstruction, idempotency/retry, complete reopen. |
| Asset publication | #53 local DDL/codecs exist, but the action audit parent/reverse relation and any final Registry parents they reference are not closed. | Fixed content-idempotent writer, identifier/time minting, raw SQL reader, collision classification, actor audit, complete reopen. |
| Assertion/event/navigation | Exact physical `platform_actor_assertion_consumptions`, interaction events, navigation Request/binding/Result, provider tuple/root reverse guards, conflict domains, and object inventory remain `[U]`. | Current-assertion revalidator, M1/steering writers, replay/unknown-COMMIT readers, event/navigation fixed readers. |
| Mutation/Transcript | Final mutation-root columns/order, singleton model parent mutation edge, typed purpose parents, purpose XOR/reverse guards, first-plan/per-attempt seals, Actions, entries, codecs, and publication guards remain `[U]`. | Begin/renew/stage/finish/abort/reconcile writers, exact readers, allocator/retry classification, complete reopen. |
| Route/lifecycle/recovery | Final route/C totality, binding-v4/member projection and codec, lazy/FAILED typed parents, recovery W closure, remaining lifecycle/reconciliation/cleanup/orphan DDL and guards are not one frozen final inventory. Existing modules are pre-#45 or bounded slices. | Binding-v4 writer/read/reopen; route/lifecycle/recovery writers/readers; crash/ABA/unknown-COMMIT classifiers. |
| Timing/profile composition | Decision #47 leaves the physical carrier, if any, for exact Alpha 60,000/15,000 timing `[U]`; final singleton declaration/guard bytes and complete source-to-client comparison are not globally frozen. | Non-test composition and every operational opener must prove the exact policy and model source before admitting work. |
| Global publication | No final ordered fragment list, total object manifest, seed graph, fixed assertion-query inventory, exact error mapping, product plan, or `initializeControlPlaneV12` exists. | No exact-complete product reopen and no operational opener performs global validation. |

This is the decisive dependency: **a manifest can bind exact DDL; it cannot create missing DDL semantics.** A
manifest assembled from the current tree would either include superseded authority or omit required final
parents and would make the final marker a false completion claim.

## 5. Smallest honest exact decision package

The recommended next global-publication decision is one coupled byte-binding package with five hash-pinned
annexes. It should be drafted only after section 4's physical/API prerequisites are accepted and implemented.
Splitting these annexes into independently selectable implementations would permit local agreement without
global agreement.

### 5.1 Annex A — final schema ownership and manifest

The annex must freeze:

1. one ordered list of fragment owners and the exact installation dependency order;
2. every explicit object's `type`, BINARY `name`, BINARY `tbl_name`, literal declaration SQL, and
   `normalizeSqlStructure(sql)` value;
3. one independently generated manifest digest over a framed ordered representation, used only as review/test
   evidence and never stored as self-authorizing database state;
4. exact autoindex domains/collations/order implied by each table, the sole permitted internal
   `sqlite_sequence`, and fresh/completed sequence consistency rules;
5. the independent NOCASE namespace closure and exact rejection of extra/case-aliased table/view/index/
   trigger names, TEMP objects, auxiliary attachments, and database-list shadows;
6. one owner for every primary/UNIQUE conflict domain and its no-replace/immutable/retained guard; and
7. source-owner closure proving that historical Registry DDL, old identity/config/asset authority, copied SQL,
   or an alternate initializer/opener cannot enter the deployable bundle.

Recommended `[A]` module boundary:

```text
skeleton/runtime/src/platform/final-v12-global-manifest.ts
```

Its public data should be frozen read-only descriptors and fixed assertion functions only. It must not open a
database, own a transaction, write a seed/marker, import historical `registry.ts` writers, or expose a generic
SQL executor.

No final object count or manifest digest may be proposed until all annex-A inputs are frozen. “TBD count” is
safer than a plausible but incomplete integer.

### 5.2 Annex B — captured deployment inputs and exact initial graph

The annex must define one private captured input set before `BEGIN IMMEDIATE`, with no coercion or second
environment read. At minimum it must bind:

- Decision #50's exact service-principal seed token;
- the eventual #54 installation-publisher/verifier capabilities from one exact 32-byte root;
- fixed organization and application bytes;
- the one canonical OIDC/admission/administrator deployment profile and its retained seal;
- the exact administrator GROUP bootstrap seed and closed initial grant set;
- the canonical sandbox-profile seed plus fresh creation attribution;
- the validated canonical model-profile source used by the actual model-client factory; and
- the exact non-test Alpha timing policy selected in section 7.

Fresh initial rows must be enumerated table-by-table and byte-by-byte, including exact-one/cardinality,
database-time expressions, random id ownership, relation order, and `sqlite_sequence`. Completed reopen must
state which semantic inputs remain required, which historical fresh attribution is only structurally
validated, and which inputs are forbidden on ordinary operational openers.

The exact service seed belongs only to `initializeControlPlaneV12`. Existing-only Web/Runtime openers do not
accept it. The identity root is different: any opener that authenticates browser sessions must receive only a
matching opaque verifier capability from the chosen sealed source, never raw/derived bytes or a previous key.

### 5.3 Annex C — locked classifier and complete assertions

The state machine must be exactly:

| Under-lock observation | Result | Permitted mutation |
|---|---|---|
| Exact eligible empty physical/logical state | `EMPTY` | Fresh publication only, with every required fresh input. |
| Exact two-marker candidate | Enter the `COMPLETE` assertion branch provisionally | Zero logical writes. It becomes accepted COMPLETE only after all assertions pass. |
| Anything else | `REJECT` | None; rollback/close only. |

Marker existence alone cannot classify semantic completion. The completed assertion must consume a frozen,
ordered, fixed SELECT/WITH inventory exactly once and prove:

- exact global manifest, namespaces, marker set/order/time types, WAL/FULL/constraint PRAGMAs, empty TEMP and
  attachments, `foreign_key_check`, and `quick_check`;
- exact service, installation/verifier, deployment organization/application, administrator, sandbox/model
  profile, and timing seals;
- raw-BLOB/fatal-UTF-8/canonical-codec validity for every opaque semantic value used at startup;
- all exact-one, completeness, reverse-totality, singleton, current-selector, conflict-domain, and
  business-row/sequence invariants; and
- no legacy setting, fingerprint, marker, table, view, hash/domain, or compatibility object.

Fresh pre-final assertion sees exactly the Registry marker and separately proves every seed/reverse graph.
Final assertion sees exactly both markers. The final marker callback is one-shot; after it dispatches, only
the frozen readonly query inventory and COMMIT/ROLLBACK may execute.

The exact error taxonomy must distinguish at least invalid captured input, insecure state path, preflight
contention, empty-state ineligibility, schema/marker incompatibility, stored corruption, semantic seed/profile
mismatch, constraint/integrity failure, known rollback, COMMIT outcome unknown, known-commit response loss,
and cleanup failure. Raw SQLite errors must not be mislabeled as semantic mismatches.

### 5.4 Annex D — concrete initializer and unknown-COMMIT recovery

Recommended `[A]` owner:

```text
skeleton/runtime/src/platform/initialize-control-plane-v12.ts
export function initializeControlPlaneV12(...): exact result
```

The exact API remains to be frozen, but the owner must:

1. capture/validate all semantic inputs before filesystem/database mutation;
2. apply the section-7 directory ownership rule;
3. call the existing secure bootstrap, immediately adopt its opaque `better-sqlite3` handle, and invoke one
   fixed plan without retaining the raw alias;
4. install every annex-A fragment under the kernel's one outer `BEGIN IMMEDIATE` in exact order;
5. write annex-B rows in exact relation order, Registry marker, pre-final global assertion, final authority
   marker, frozen readonly assertion, then COMMIT;
6. close the publication connection before any `node:sqlite` operational open;
7. on known pre-COMMIT failure, rollback/close without deleting SQLite/WAL/SHM artifacts;
8. on known commit plus response loss, report response loss and permit exact reopen;
9. on unknown COMMIT, open a fresh publication/reopen connection and accept only exact empty or exact
   completion, never partial state; and
10. on concurrent initialization, make equal inputs converge and different inputs fail as configuration
    mismatch after the writer-lock recheck.

No `better-sqlite3` transaction helper, UDF, extension, virtual table, dynamic SQL, generic callback, online
migration, or repair branch is permitted.

### 5.5 Annex E — exact-complete existing-only operational openers

The low-level path/connection role mechanics may be reused only behind a final composition owner. Before any
Web/Runtime/Admin/Fleet/backup capability is returned, an opener must:

1. open only an existing owner/mode/link/inode-checked file, with `allowExtension: false`;
2. establish and verify the role's connection contract, WAL, and FULL for writers;
3. run the exact completed assertion appropriate to that role and deployment inputs with zero DML;
4. compare the same canonical model source used to construct the client, the exact Alpha timing policy, and
   any role-required opaque identity-root verifier;
5. recheck path identity after open/assertion and close on every rejection; and
6. return only the privately owned role capability selected in section 7, never an initialization, DDL,
   marker, seed, journal-mode, extension, or repair surface.

Writer, live reader, query-only reader, online-backup source, and staged offline-restore roles retain distinct
contracts. Staged restore remains existing-only and cannot create schema/markers or become an initializer
backdoor. A missing file, unlink race, non-WAL live database, drift, partial marker set, changed deployment
input, or corrupt stored byte must leave logical state unchanged.

## 6. Strict dependency and landing order

The shortest dependency-safe sequence is:

```text
0. Boss confirms or rejects Decision #54 exact packet
1. If confirmed: land only #54's bounded local crypto/schema TDD package and review
2. Freeze successor Registry residual DDL and every identity/policy/admin/audit parent
3. Freeze final configuration/asset publication writers, readers, and reverse audit closure
4. Freeze assertion/event/navigation/mutation/Action/Transcript physical DDL and fixed readers/writers
5. Freeze binding-v4, route/lifecycle/recovery final DDL, readers/writers, and timing carrier
6. Pass each fragment's local dual-driver/history/codec/current-byte review gate
7. Generate and independently reproduce annex A from those immutable inputs
8. Freeze annexes B-E together, then write the global RED tests
9. Implement the final manifest/assertions, concrete initializer, exact reopen, and operational openers
10. Pass fresh/race/crash/unknown-COMMIT/cross-driver/source-owner/adversarial gates
11. Only then compose OIDC/Admin APIs or bind a product HTTP listener
```

Steps 2-5 may be researched in parallel, but their accepted bytes must precede step 7. Step 9 must not
silently repair a failed step 6 input. A local schema pass cannot skip its fixed writer/reader/reopen work;
otherwise completed assertion would have no trusted way to reconstruct semantic bytes.

## 7. Boss choices required before the exact integration packet

These choices materially change the final result and must not be made by an implementer.

1. **Publication scope.** Recommended: retain Decision #37 literally—one complete final-v12 graph and the
   existing two marker rows, with no intermediate “Web-only,” “Registry-only,” or third COMPLETE marker. An
   incremental published database would require explicitly revising #37 and selecting new component/version
   semantics before any code.
2. **Timing carrier.** Recommended: no new database table/column. Freeze 60,000/15,000 as a private non-test
   composition constant and require initializer, reopen, and every admitting opener to compare that exact
   value. Selecting a retained table instead changes the manifest and needs exact DDL/guards.
3. **State-directory ownership.** Recommended minimum: deployment/operator pre-creates the one canonical
   mode-0700 parent; initializer creates/hardens only the exact main file and rejects a missing/insecure parent.
   If initializer-owned leaf-directory creation is required, its no-symlink/openat-style algorithm and crash/
   race contract must be a separate exact filesystem annex.
4. **Operational capability shape.** Recommended: keep raw `DatabaseSync` reachable only inside the trusted
   authority modules and return private role-specific handles/facades after complete assertion. Continuing to
   export a generic raw opener enlarges the DDL/marker mutation trust base and needs an explicit source-owner
   justification and closure gate.
5. **OIDC/deployment profile seal.** Recommended: one new retained canonical non-secret profile parent owned
   by the successor Registry, covering org/application/issuer/client/public origin/callback/claim mapping/
   algorithms/endpoint allowlist/admission group/admin group and bounded policy. Mutable startup variables or
   an unreviewed digest column are not sufficient. Exact bytes/domain/DDL still need a dedicated decision.
6. **Secret adapters.** Confirm the production source for #54's exact 32-byte root and, if applicable, OIDC
   client secret. The global package consumes opaque captured capabilities only; raw keys never enter SQLite,
   environment-derived tenant state, logs, callbacks, or the sandbox. No previous-key/rotation fallback is
   permitted under proposed #54.
7. **Bootstrap data and capacity.** Confirm the exact administrator seed/grant set, one installation-id
   generator, finite retained identity/session limits, and whether a separate durable login audit is required.
   Adding audit/capacity tables later would change the global manifest; they must be settled before its hash.
8. **Contention disposition.** Recommended: expose `CONTENDED_WAL_PREFLIGHT` as explicitly retryable within a
   bounded supervisor policy; never classify `INSECURE_STATE_PATH` generically as contention. The extreme-umask
   creator race may fail closed and succeed only on a later whole-initializer attempt after the winner hardens
   the file.

The first four choices are sufficient to draft the publication/opener mechanism. Choices 5-7 are also
required before the final schema/seed manifest can be frozen. Choice 8 closes an explicitly open Decision-#37
production caller contract.

## 8. Minimum TDD package

### 8.1 Prerequisite fragment and semantic reader/writer gates

- dual-driver exact DDL/SQL/column/key/collation/FK/index/trigger inventory for every missing fragment;
- all primary/UNIQUE `INSERT`, `OR IGNORE`, `OR REPLACE`, `REPLACE`, conflict-target `DO NOTHING`, and
  `DO UPDATE` attacks with recursive triggers ON and OFF, preserving exact old bytes;
- positive/negative/reverse-totality tests for every parent, optional tuple, purpose XOR, seal, selector, and
  conflict domain;
- independent canonical-codec and raw-BLOB/fatal-UTF-8 SQL reader oracles; and
- writer rollback after every statement, idempotent exact replay, changed-input conflict, response-loss, and
  unknown-COMMIT classification against the complete consumer graph.

### 8.2 Global manifest RED gate

- independently materialize the expected ordered manifest rather than importing production constants as the
  oracle;
- delete, change, retarget, case-vary, or add one table/view/index/trigger at a time and require refusal;
- alter each parent-key collation, FK timing/order, CHECK, UNIQUE/conflict domain, autoindex, trigger body,
  SQL token, and `sqlite_sequence` condition independently;
- inject TEMP objects, attached schemas, database-list shadows, legacy fingerprint/settings, historical
  identity/config/asset objects, copied DDL, and every old marker/version;
- prove exact NOCASE namespace closure and exact BINARY semantic comparison; and
- prove the manifest digest is reproducible review evidence only and that no stored fingerprint can authorize
  a drifted database.

### 8.3 Initializer and marker RED gate

- start from a real secure fresh path and fault before/after every fragment, seed group, Registry marker,
  global assertion, final marker, COMMIT dispatch, COMMIT return, and close;
- prove every pre-COMMIT fault reopens exact empty/unpublished and final-marker-before-COMMIT exposes neither
  marker; unknown COMMIT reopens only exact empty or exact complete;
- trace that WAL/FULL/constraints precede `BEGIN IMMEDIATE`, every installer leaves the outer transaction
  active, the authority-v12 marker is the final write, and every subsequent statement is readonly;
- race independent processes with equal and unequal inputs before creation, under the writer lock, after
  rollback, and across committed-but-lost response;
- SIGKILL after exclusive creation, WAL setup, Registry marker, authority marker, and COMMIT/response
  boundary; and
- exercise exact eligible-empty header shapes plus create/drop residue, cookies, freelist, page size,
  encoding, auto-vacuum, non-WAL, insecure path, symlink, hardlink, inode replacement, and contention budget.

### 8.4 Exact-complete reopen and operational opener RED gate

- byte-digest every logical table/schema/marker/setting before and after successful reopen to prove zero DML;
- reject changed/missing service seed, root/verifier, org/application, OIDC/admin profile, sandbox seed, model
  source/digest, timing policy, installation, exact-one row, malformed UTF-8, reverse edge, or sequence fact;
- reject missing path, unlink-after-stat, empty, partial, Registry-only, marker-only, historical/mixed marker,
  non-WAL live database, schema drift, TEMP/attachment, failed FK/integrity check, and incompatible profile;
- prove no rejection creates a directory/main database, chmods, changes journal mode, writes DDL/DML/marker,
  or exposes an operational capability;
- publish/close with `better-sqlite3`, open/mutate through final `node:sqlite` authority, close, then exact
  zero-write reopen with the publication driver; and
- prove source/import ownership: no product constructor may call the low-level opener without the final
  complete assertion, and no alternative SQLite loader/extension/child/Worker path can become another owner.

### 8.5 Aggregate evidence

Run every prerequisite named gate, publication foundation, fresh schema root, typecheck, exact diff checks,
all source-owner/replacement exclusions, independent current-byte P0-P3 review, and mandatory Fable review.
An aggregate green run is required after the last byte change; adding one object invalidates the manifest and
all downstream hashes.

## 9. Adversarial review

The proposed preparation was attacked against the core principles, accepted Decisions #37/#38/#45-#53,
the #54 proposal without treating it as accepted, the route-authority spec, the falsified-mechanism catalog,
and current production/test bytes.

1. **Third-marker ambiguity:** “COMPLETE marker” could be implemented as another row/file. The corrected
   interpretation keeps exact two-marker authority and makes COMPLETE only a classifier outcome.
2. **Historical-core subtraction:** removing only the 17 direct name collisions would leave differently named
   legacy guards, settings, actions, FKs, and digest domains alive. The preparation requires a newly frozen
   successor residual rather than mechanical filtering.
3. **Premature object count:** 50 implemented local objects (68 only after hypothetical #54) look concrete but
   omit most final authority. The packet forbids a total/count/hash until every physical owner is frozen.
4. **Marker as semantic proof:** two valid marker rows can coexist with corrupt seed/business/reverse state.
   The classifier must run every exact complete assertion before returning a capability.
5. **Existing-only inflation:** URI `mode=rw` prevents file creation but does not prove schema or secrets. The
   completed opener adds full graph validation and returns nothing on mismatch.
6. **Self-authored manifest oracle:** importing the production descriptor list into its own test could make a
   coordinated mistake green. Independent expected bytes, single-object mutations, namespace and source-owner
   controls are mandatory.
7. **Writer-before-reader gap:** local DDL plus pure codecs cannot support semantic reopen. Fixed SQL writers,
   raw readers, action audits, and reverse totality are hard prerequisites, not post-publication cleanup.
8. **Secret/profile drift:** a restart using changed identity root, OIDC profile, service/admin seed, model
   source, or timing could widen authority without DDL drift. Exact captured inputs and verifier/seal checks
   make it startup incompatibility, not fallback.
9. **Raw opener bypass:** a trusted module calling the current low-level opener directly can skip COMPLETE
   validation. Private ownership/source-graph gates must make the final opener the only deployable path.
10. **Unknown COMMIT guessing:** marker presence or consumption-row presence alone cannot classify a result.
    Only exact empty or the complete graph is accepted; partial state remains fatal.

Current disposition:

- **P0: 0 known** contradiction with the normative platform principles in the recommended boundary.
- **P1: 5 blocking closure groups:** proposed #54 confirmation/implementation; successor Registry plus
  identity/policy/admin/audit DDL; configuration/asset operational closure; final mutation/event/Transcript/
  route/recovery/binding/timing DDL; and all fixed readers/writers/reopen assertions needed to make the global
  manifest semantic rather than cosmetic.
- **P2: 8 explicit Boss choices** in section 7. None is implementation-authorized here.
- **P3: 0 known** editorial or status-inflation defect after this pass. The absent final object count/hash is
  an intentional safety gate, not missing evidence that can be guessed.

**Verdict:** `READY_TO_SEQUENCE_PREREQUISITES / NOT READY TO FREEZE FINAL MANIFEST / DO NOT IMPLEMENT GLOBAL
PUBLISHER`.

The next exact confirmation surface should be drafted only after the prerequisite physical/API packages pass
their local gates. It must pin all five annex hashes, the final total object count and manifest digest, the
initializer/opener APIs and errors, every initial row/query byte, and the complete TDD/fault matrix in one
Boss-confirmed branch.
