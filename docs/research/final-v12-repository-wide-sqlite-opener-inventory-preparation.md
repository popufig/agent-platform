# Final-v12 repository-wide SQLite opener inventory preparation

**Status:** `[U] RESEARCH-ONLY CURRENT-WORKTREE PREPARATION / FACTUAL INVENTORY, NOT THE CANONICAL
ROOT CATALOG / FINAL ROOT PATH, ROOT HASH, OBSERVED ROOT GRAPH, AND CATALOG HASH REMAIN [A] / NO RED,
IMPLEMENTATION, COMPATIBILITY, OR PRODUCT-COMPLETION AUTHORITY`.

This preparation answers one narrow question: what SQLite-opening surfaces exist in the repository now,
which current command roots can reach them, and which surfaces still need a final exact-root disposition?
It does not choose a final root, rename or remove an opener, modify implementation or tests, or claim that
Decision #38 is globally closed. It adds no compatibility path.

## 1. Authority and scope

Snapshot date: 2026-08-21, in the intentionally dirty shared worktree.

| Input | SHA-256 | Role in this preparation |
|---|---|---|
| `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` | Process, confirmation, no-compatibility, and adversarial-review rules. |
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | Highest project principles. |
| `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` | Living decisions, especially Decision #38. |
| `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | Rejected configured-handle, cleanup, loader, and fake-provenance mechanisms. |
| accepted literal-completion packet | `fe3216075bb286f51ad3cdbc259ccea84fc0de771463a9fd7e8badd6c86ec6e6` | Accepted seven-path/source-owner and aggregate-reopen research choices; explicitly not a deployable root. |
| literal-completion acceptance receipt | `0bc15b00ea585df1cda83e9bc6fb64436d7e95f007416c2ec3ec5ad7ab224aba` | Ordered continuation authority; no compatibility branch. |
| final-v12 R configured-role/lifecycle correction packet | `4c1115bcd056165223ee90f713905bcac2e99da9fdb4c73bea805e07df75747b` | `[U]` selected lifecycle semantics and the explicit repository-wide opener HOLD. |

Decision #38 (`docs/decisions.md:3030-3092`) assigns the pinned `better-sqlite3` driver only to fresh-v12
publication and exact-complete reopen. It leaves Web, Runtime, Administration, route, binding, rotate,
live-reader, online-backup, and staged-restore operation on `node:sqlite`, with a sequential handoff: the
Better publication handle closes before any operational Node opener, and completed reopen is zero-write.

The current lifecycle correction strengthens the evidence obligation. Its section 5.4 requires discovery
across B1/B2/B3/B4, route, binding, browser/Web/Admin, backup, restore, Runtime, CLI, tests, Workers,
children, programmatic loaders, generated siblings, native helpers, and package scripts. It says that each
production Node opener must be placed behind the same post-reopen activation barrier or proved unreachable.
It also leaves the canonical root path, raw root hash, observed root graph, and repository-wide catalog `[A]`.

The accepted literal-completion packet and receipt do not fill that gap. They select research/source-owner
choices and one aggregate call order, but explicitly create no production root, package entry, initializer,
opener, or product-completion authority. This preparation therefore records current facts only.

## 2. Classification rule and repository universe

The inventory classifies the source owner of an opening surface, not the number of times a test or command
may execute that surface:

- **production reachable**: a concrete call path exists from a current non-test `package.json` script or
  Makefile command entry;
- **test**: the source site is in a `.test.ts`, test-support, test child, eval payload, or Worker payload;
- **generated**: a generated checked-in sibling owns the surface;
- **dead**: unreachable has been proved, rather than inferred from a missing current importer; and
- **unknown**: production-shaped/exported source has no current non-test command call path, but this scan
  does not prove that a future or external composition cannot use it.

The conservative rule matters. A module merely appearing in an esbuild closure is not proof that a branch
calls its opener, and a currently unimported exported function is not called dead. Conversely, a process
target embedded in `fork(...)`, `--eval`, or a Worker string is not visible to a normal static-import graph
and must be added explicitly.

Current repository universe:

| Item | Observed value |
|---|---:|
| regular files outside `.git` and `runtime/node_modules`, including this preparation | 249 |
| `skeleton/runtime/src` files | 139 |
| TypeScript files | 137 |
| `.test.ts` files | 61 |
| explicit `*-child.ts` files | 5 |
| explicit `*test-support.ts` files | 2 |
| non-TypeScript runtime source files | 2 HTML files |
| generated Go protobuf files | 2 |
| checked-in JS/MJS/CJS/native/WASM/shared-library files outside `node_modules` | 0 |
| repository symlinks outside `.git` and `node_modules` | 0 |

The sorted `path + sha256` manifest digest for all 137 TypeScript sources is
`42606df6321cd9c9cf58c4d8ae545a3fef38dcc3bb7ab0035d52b3bc53bd5835`. Including the two HTML files,
the corresponding all-`runtime/src` digest is
`49ab1d94d770c034ab110ae6ea57b739997b0031df38e59feb02180e86188dee`.

Supporting entry/configuration hashes are:

| File | SHA-256 |
|---|---|
| `skeleton/runtime/package.json` | `a7b2fbaee398e2245b33cbe8b8e728df869e9e2c34409f501d17288a287336c4` |
| `skeleton/runtime/package-lock.json` | `e23f17cfa8ce0509515e6650cd8a651fdc6f0007a948bde6fbc327bce90856d8` |
| `skeleton/runtime/tsconfig.json` | `b2657c1f56d319e91e1e50816f33c325b46af6ee2633d46262d5e60db4f7c7e1` |
| `skeleton/Makefile` | `1c6c928c1dd6306fbfa89096174cdec66e8a5201686e31b1df1bba06f879bc46` |

## 3. Discovery result at a glance

The raw text search is intentionally not the conclusion:

- `node:sqlite` occurs in 61 TypeScript files. Parsed top-level imports exist in 59: 50 value imports and
  9 type-only imports. Of the two remaining textual files, `control-plane-authority.test.ts` genuinely loads
  the driver with `createRequire`, while `identity-ingress-crypto-v2.test.ts` contains only a negative regex.
  The Worker payload's real CommonJS load occurs in a file that already has a top-level value import.
- `better-sqlite3` occurs as a value import in exactly 17 TypeScript files. Two are non-test source modules
  (`control-plane-publication-bootstrap.ts` and `control-plane-publication-kernel.ts`); the other 15 are tests.
- Import-aware AST traversal finds 119 `node:sqlite` constructor expressions bound from static imports and
  25 `better-sqlite3` constructor expressions. Manual programmatic-loader inspection adds 38 Node
  constructors returned by `createRequire` and one Node constructor inside the Worker source string.
- `node:sqlite.backup(...)` adds one implicit destination database open not represented by a `new`
  expression.
- Executable/control SQL contains 23 test-only `ATTACH ... ':memory:'` expressions across 12 files: 21
  execute and open an in-memory auxiliary database, while two policy-negative inputs are rejected before
  execution. There is no production or filesystem-target `ATTACH`.

Complete repository-owned source-site totals and classifications are:

| Surface | Production reachable | Test | Generated | Dead proved | Unknown | Total |
|---|---:|---:|---:|---:|---:|---:|
| Node constructor expressions | 3 | 151 | 0 | 0 | 4 | 158 |
| Better constructor expressions | 0 | 24 | 0 | 0 | 1 | 25 |
| Node backup destination implicit open | 0 | 0 | 0 | 0 | 1 | 1 |
| Executed SQL `ATTACH` auxiliary opens, all `:memory:` | 0 | 21 | 0 | 0 | 0 | 21 |

These are source sites, not runtime handle counts. For example, one shared Node constructor is reached by
five role wrappers and may produce several live handles in a single current Web startup. Test execution of a
production-owned site does not move that source site into the test column.

No generated or proved-dead SQLite opener was found. “Dead proved = 0” is deliberate: the exported,
currently unrooted production-shaped modules below remain **unknown**, not dead.

## 4. Production-reachable Node opener graph

### 4.1 Shared authority connection funnel

`skeleton/runtime/src/platform/sqlite-control-plane.ts` owns the shared direct constructor:

| Direct site | Function | Driver and behavior | Classification |
|---|---|---|---|
| line 310 | private `openAuthorityConnection` | `new DatabaseSync(sqliteLocation, fixedOptions)` after secure existing-path checks | production reachable |

Current source hash:
`7c00be78d6acd04a2b14fec2059f131c1c3bcef8b45ea8e74cc04d67561b2d7e`.

Five exported wrappers funnel through that one constructor:

| Wrapper | Role | Current non-test caller disposition |
|---|---|---|
| `openControlPlaneWriterDatabase` (line 341) | existing live-WAL, writable, FULL synchronous | production reachable through the Registry and route/Turn authority paths below |
| `openControlPlaneLiveWalReaderDatabase` (line 349) | native read-only plus query-only, live WAL | test-only indirect callers; no current non-test caller; unknown production disposition |
| `openControlPlaneQueryOnlyDatabase` (line 357) | native read-only plus query-only, live WAL | test-only callers now; unknown production disposition |
| `openControlPlaneOnlineBackupSourceDatabase` (line 365) | native read-only plus query-only, live WAL | test-only indirect callers; no current non-test caller; unknown production disposition |
| `openControlPlaneStagedRestoreDatabase` (line 373) | existing writable staged database, WAL not required | test-only callers now; unknown production disposition |

The current production-reachable writer wrapper expands into these wrappers/factories:

| Wrapper/factory | Opening edge | Current reachability |
|---|---|---|
| `RigControlPlaneAuthority` constructor, `control-plane-authority.ts:1340-1346` | calls `openControlPlaneWriterDatabase` and performs route/Turn migration/reconciliation | production reachable |
| `openFleetAuthority`, `fleet.ts:729-734` | constructs `RigControlPlaneAuthority` at the fleet authority path | production reachable |
| `loadSessionRoutes`, `fleet.ts:1074-1083` | opens, reads through, and closes one transient `openFleetAuthority` writer | production reachable from Web/lifecycle/rotation/isolation paths |
| `assertCurrentSessionRoute`, `fleet.ts:1132-1143` | opens, checks through, and closes one transient `openFleetAuthority` writer | production reachable from route-rotation checks |
| `SqlitePlatformRegistry` constructor, `platform/registry.ts:1635-1673` | calls `openControlPlaneWriterDatabase` and runs the historical Registry migration | production reachable |
| `openPlatformWebControlPlane`, `platform/registry.ts:5841` | constructs one `SqlitePlatformRegistry` | production reachable through `ExplicitRigProductBootstrap` |
| `openPlatformWebIdentityCallbackControlPlane`, `platform/registry.ts:5859` | constructs one `SqlitePlatformRegistry` | production reachable through `ExplicitRigProductBootstrap` |
| `openPlatformRuntimeControlPlane`, `platform/registry.ts:5878` | constructs one `SqlitePlatformRegistry` | production reachable through both `ExplicitRigProductBootstrap` and `resolveFleet` |
| `openPlatformAdministrationControlPlane`, `platform/registry.ts:5889` | constructs one `SqlitePlatformRegistry` | production reachable through `ExplicitRigProductBootstrap` |
| `ExplicitRigProductBootstrap` constructor, `rig-product-bootstrap.ts:78-143` | opens four independent Registry handles: Administration, identity callback, Web, then Runtime | production reachable from `fleet.ts provision` |
| `resolveFleet`, `fleet.ts:1480-1486` | opens an additional Runtime Registry handle even on fleet load/read paths | production reachable from `loadFleet` |
| `createFleetServer`, `fleet-server.ts:1279,1313-1325` | `loadSessionRoutes` first opens/closes one transient `RigControlPlaneAuthority`, then opens the ordinary and short-timeout shutdown authorities (the latter two coexist) | production reachable from `web.ts` |
| `fenceRestoredControlPlane`, `control-plane-authority.ts:9698-9702` | calls the writer wrapper for an offline restore fence | currently called only by unrooted `workspace-backup.ts`; unknown |
| `DeploymentBindingPublicationAuthorityV12` constructor, `deployment-binding-authority-v12.ts:244-251` | calls the writer wrapper | current direct importer is its test only; unknown |

The names “Web”, “Runtime”, or “query” do not make the historical Registry handles read-only: all four
facades construct `SqlitePlatformRegistry`, which uses the writer wrapper.

### 4.2 Independent fleet mutation-lock database

`skeleton/runtime/src/fleet.ts:930-1010` owns a separate opener, not the shared authority funnel:

| Direct site | Function | Target and behavior | Classification |
|---|---|---|---|
| line 937 | `acquireFleetMutationLock` | `new DatabaseSync(lockFile.path, ...)`; creation-capable, DELETE journal, `BEGIN IMMEDIATE` | production reachable |

`withFleetMutationLock` at line 1012 is the public wrapper. `provisionFleetProducts` calls it at line 1260,
before constructing `ExplicitRigProductBootstrap` at line 1295. The `up` and `down` CLI arms also call it.
This observed sequence is a current-graph fact: no final-v12 Better publication/reopen root exists around it.
The final catalog must either place this Node opener under the accepted barrier or prove it outside the
barrier's operational scope/unreachable before it; this preparation selects neither branch.

### 4.3 Independent rotate-refusal snapshot

`skeleton/runtime/src/fleet-route-rotation.ts:115-116` owns another direct raw opener:

| Direct site | Function | Target and behavior | Classification |
|---|---|---|---|
| line 116 | private `authoritySnapshot` | `new DatabaseSync(fleetAuthorityDatabasePath(fleet), { readOnly: true })` | production/non-test gate reachable |

The command invokes this snapshot before and after a refused rotate. It is not routed through the shared
path/fingerprint/PRAGMA wrapper. The source hash is
`12137abd9dbecbac1bb85661f863e717a1de92026e6487f7c4542157d7298e08`.

### 4.4 Current command-root reachability

The package and Makefile expose these concrete non-test call paths:

| Current command root | Concrete SQLite path(s) |
|---|---|
| `fleet.ts provision` | mutation-lock Node opener -> four `ExplicitRigProductBootstrap` Registry writers -> `loadFleet` Runtime Registry writer |
| `fleet.ts up` / `down` | initial `loadFleet` Runtime Registry writer -> mutation-lock Node opener -> second `loadFleet` Runtime Registry writer -> route/Turn authority writer |
| `fleet.ts status` | `loadFleet` Runtime Registry writer -> route/Turn authority writer |
| `web.ts` | `loadFleet` Runtime Registry writer -> transient route-reader-via-writer in `createFleetServer/loadSessionRoutes` -> ordinary and shutdown route/Turn writers |
| `fleet-lifecycle-check.ts` | `loadFleet`/`openFleetAuthority` plus Node subprocess executions of `fleet.ts` |
| `fleet-crash-matrix.ts` | repeated `loadFleet`/`openFleetAuthority` plus Node subprocess executions of `fleet.ts` |
| `fleet-route-rotation.ts` | `loadFleet`, repeated `loadSessionRoutes` and `assertCurrentSessionRoute` transient route writers, Node subprocess `fleet.ts up`, zero-SQLite pre-load rejection of subprocess `fleet.ts rotate`, and two raw `authoritySnapshot` opens |
| `fleet-isolation.ts` | `loadFleet`, `loadSessionRoutes`, and `openFleetAuthority` |
| `conformance.ts`, `control-auth-check.ts`, `policy-check.ts`, `console.ts`, `agent.ts`, `mux.ts`, `latency.ts`, `manifest-check.ts` | no SQLite source in their esbuild-resolved closures |

The current non-test roots contain no call to `prepareControlPlanePublicationConnection`,
`runAtomicPublication`, or an `initializeControlPlaneV12`; no declaration, implementation, or call of the
last identifier exists in current source (one test comment names it). Consequently this graph is not
evidence of the required Better-close/reopen-before-Node order and cannot receive Decision #38 global
credit.

## 5. Unknown production-shaped opener graph

### 5.1 Better publication bootstrap

`skeleton/runtime/src/platform/control-plane-publication-bootstrap.ts:444-448` owns the only non-test Better
constructor:

```text
prepareControlPlanePublicationConnection
  -> createOrValidateSecureMainFile
  -> new BetterSqlite3(databasePath, { fileMustExist: true, timeout: 5_000 })
  -> configure/check WAL, FULL, constraints, and path identity
  -> adoptConfiguredPublicationConnection
```

The site is **unknown/currently unrooted**, not production reachable: its only direct source importer is
`control-plane-publication-bootstrap.test.ts`. The kernel module imports Better for the raw database type and
adoption/runtime checks but contains no Better constructor. Its non-test importers are the bootstrap at
runtime and schema modules through `import type`; no package/Make product root calls the bootstrap or kernel.

| File | Current SHA-256 |
|---|---|
| `platform/control-plane-publication-bootstrap.ts` | `f2d62d60908b7f8328190a9cee1e037fbb75645525e8f9e228f3cb10c0eaea3f` |
| `platform/control-plane-publication-kernel.ts` | `f8d1945eb65877ff433d68004363036113b61dcb813af947e2dd095e42967874` |

There is no current production exact-complete reopen implementation. Test-only read-only Better constructors
must not be mistaken for such a root.

### 5.2 Deployment-binding authority wrapper

`DeploymentBindingPublicationAuthorityV12` calls the shared Node writer wrapper, but
`deployment-binding-authority-v12.ts` is directly imported only by
`deployment-binding-authority-v12.test.ts`. It is **unknown/currently unrooted**, with current SHA-256
`7bf8325ccdcc3bf138517aaa318619987fb6d3332c21c290c4d93aa09f367afa`.

### 5.3 Backup, verify, and restore

`workspace-backup.ts` is directly imported only by `workspace-durability-service.test.ts`. Its production-
shaped exports are therefore **unknown/currently unrooted**, not dead. They own the following complete open
sequence:

| Export/path | Site | Open |
|---|---:|---|
| `createLocalWorkspaceBackup` | 711 | read-only Node source `DatabaseSync` |
| same | 716 | `node:sqlite.backup(sourceDatabase, snapshotPath, ...)`; implicit destination create/open |
| same | 742 | read-only Node snapshot verification `DatabaseSync` |
| `verifyLocalWorkspaceBackup` | 945 | read-only Node backup database `DatabaseSync` |
| `restoreLocalWorkspaceBackup` | `control-plane-authority.ts:9702` | indirect Node writer through `fenceRestoredControlPlane` |
| same | 1036 | read-only Node restored database `DatabaseSync` |

No `VACUUM INTO` or Better `.backup()` surface exists in repository source. The current
`workspace-backup.ts` SHA-256 is
`ce92d785391949e71bb4a60a4096dc3f79630c8fbb5b5ed3d26affbe8cbc17f6`.

## 6. Exhaustive direct test-constructor inventory

The following table is exhaustive for constructors bound from static imports. Paths are relative to
`skeleton/runtime/src`; values are `site count: source lines`.

| Test/test-support/child source | Node constructor sites | Better constructor sites |
|---|---:|---:|
| `deployment-binding-authority-schema-v12.test.ts` | 5: 44, 599, 884, 907, 932 | — |
| `deployment-binding-authority-v12.test.ts` | 1: 129 | — |
| `docker-workspace-controller.test.ts` | 2: 896, 959 | — |
| `fenced-session-storage.test.ts` | 1: 276 | — |
| `fleet-authority.test.ts` | 3: 91, 105, 193 | — |
| `fleet-mutation-lock.test.ts` | 3: 159, 275, 283 | — |
| `fleet-server-http-authority.test.ts` | 1: 247 | — |
| `fleet-server-renewal.test.ts` | 9: 160, 276, 400, 457, 613, 835, 1170, 1477, 1623 | — |
| `fleet-server-shutdown-child.ts` | 1: 51 | — |
| `fleet-server-shutdown.test.ts` | 2: 222, 254 | — |
| `fleet-server-workspace-durability.test.ts` | 4: 614, 644, 758, 852 | — |
| `mutation-link-authority-schema-v12.test.ts` | 1: 367 | — |
| `platform/agent-assets.test.ts` | 12: 246, 291, 369, 615, 706, 717, 740, 769, 808, 833, 854, 896 | — |
| `platform/control-plane-publication-bootstrap.test.ts` | — | 1: 87 |
| `platform/control-plane-publication-catalog-v12.test.ts` | 1: 13 | — |
| `platform/control-plane-publication-kernel.test.ts` | — | 8: 156, 566, 583, 621, 628, 642, 763, 1752 |
| `platform/ordinary-admin-mutation-purposes-v12-schema-cross-driver.test.ts` | 1: 71 | 1: 32 |
| `platform/ordinary-admin-mutation-purposes-v12-schema.test.ts` | 1: 68 | — |
| `platform/policy-recovery.test.ts` | 1: 106 | — |
| `platform/registry-agent-assets-v12-schema-cross-driver.test.ts` | 1: 67 | 1: 42 |
| `platform/registry-agent-assets-v12-schema.test.ts` | 1: 85 | — |
| `platform/registry-configuration-c-v12-schema-cross-driver.test.ts` | 1: 77 | 1: 38 |
| `platform/registry-configuration-c-v12-schema.test.ts` | 1: 55 | — |
| `platform/registry-identity-ingress-v12-schema-cross-driver.test.ts` | 1: 60 | 1: 35 |
| `platform/registry-identity-ingress-v12-schema.test.ts` | 1: 68 | — |
| `platform/registry-test-support.ts` | 1: 19 | — |
| `platform/registry-v7-core-schema-cross-driver.test.ts` | 1: 61 | 1: 29 |
| `platform/registry-v7-core-schema.test.ts` | 1: 25 | — |
| `platform/registry-v7-replacement-exclusion.test.ts` | 1: 163 | 1: 182 |
| `platform/registry-v7-schema-primitives.test.ts` | 1: 18 | — |
| `platform/registry.test.ts` | 10: 342, 427, 484, 608, 863, 871, 893, 916, 954, 1058 | — |
| `platform/service-principal-namespace-v12-schema-cross-driver.test.ts` | 1: 69 | 1: 36 |
| `platform/service-principal-namespace-v12-schema.test.ts` | 1: 25 | — |
| `platform/service-principal-seed-v1.test.ts` | 1: 77 | 1: 47 |
| `platform/session-context-v1.test.ts` | 1: 77 | 1: 76 |
| `platform/session-execution-v12-schema-cross-driver.test.ts` | 1: 74 | 1: 38 |
| `platform/session-execution-v12-schema.test.ts` | 1: 25 | — |
| `platform/session-proof-ledger-v12-schema-cross-driver.test.ts` | 1: 72 | 1: 37 |
| `platform/session-proof-ledger-v12-schema.test.ts` | 1: 29 | — |
| `platform/sqlite-control-plane-roles.test.ts` | 8: 80, 113, 152, 383, 460, 487, 509, 657 | — |
| `platform/sqlite-driver-conformance.test.ts` | 1: 66 | 1: 38 |
| `platform/sqlite-publication-handoff.test.ts` | — | 3: 91, 104, 274 |
| `platform/web-authorization.test.ts` | 9: 333, 571, 761, 931, 1251, 1287, 1300, 1351, 1433 | — |
| `rotate-authority-schema-v12.test.ts` | 3: 269, 3313, 3332 | — |
| `scope-command-authority-schema-v12.test.ts` | 6: 144, 637, 675, 713, 809, 844 | — |
| `sqlite-schema-sql.test.ts` | 1: 49 | — |
| `workspace-durability-authority.test.ts` | 1: 273 | — |
| `workspace-durability-service.test.ts` | 5: 640, 697, 698, 890, 952 | — |

The table totals 112 direct Node sites (110 in `.test.ts`, one test-support site, one child site) and all
24 test-owned Better sites.

Two non-static test forms add the remaining 39 Node constructor sites:

1. `control-plane-authority.test.ts` defines `requireNodeSqlite` at lines 3857-3859 with
   `createNodeRequire(import.meta.url)("node:sqlite").DatabaseSync`, returns it through
   `awaitableDatabaseSync`, and constructs it at 38 lines:
   `390, 440, 591, 626, 729, 822, 1356, 1400, 1418, 1458, 1668, 1774, 2039, 2048, 2454, 2635, 2656,
   2863, 2959, 2994, 3276, 3452, 3624, 3663, 3720, 3775, 3811, 3831, 3887, 3924, 4054, 4224, 4438,
   4868, 4989, 5010, 5058, 5095`.
2. `workspace-durability-service.test.ts:261-265` creates an eval Worker whose source requires
   `node:worker_threads` and `node:sqlite`, then constructs one writer at embedded-source line 265.

Named test wrappers/factories are included at their constructor lines above: `openFixture`, `fixture`,
`configuredDatabase`, `configureNode`, `configureBetter`, `nodeDatabase`, `betterDatabase`, `nodeDriver`,
`betterDriver`, `contextSqlDrivers`, `createWalDatabase`, `openPlatformExecutionDecoy`,
`openPlatformExecutionFixture`, `prepareExistingRegistryTestDatabase`, `openConfiguredPublicationDatabase`,
`applicationTablesFromFile`, `logicalSnapshot`, and the kernel fixture cases' `open` methods. Other listed
sites are direct inline test-body opens.

There are also 23 textual executable/control occurrences of `ATTACH ... ':memory:'` across 12 test files.
Twenty-one execute the statement. The two entries in `control-plane-publication-kernel.test.ts:1224` and
`:1766` are policy-negative inputs rejected before statement execution (the latter explicitly before `BEGIN`
and DDL), so they are controls rather than opens. No production source attaches an auxiliary database, and
no test occurrence names a filesystem target.

## 7. Child processes, Workers, and programmatic loaders

### 7.1 Non-test process entries

Only three non-test process launch families execute another Node/TS entry, and every target is `src/fleet.ts`:

| Launcher | Site(s) | Child target and opener consequence |
|---|---:|---|
| `fleet-lifecycle-check.ts` | 45 | `node --import tsx src/fleet.ts <command>`; same fleet opener graph |
| `fleet-crash-matrix.ts` | 92, 214 | synchronous/asynchronous `fleet.ts` commands; provision/up/down/status use their per-command fleet opener graphs, while rotate refusal exits before any SQLite open |
| `fleet-route-rotation.ts` | 324, 347 | `fleet.ts up` uses the current up graph; refused `fleet.ts rotate` exits before any SQLite open |

Other non-test `node:child_process` users launch `docker`, not Node code. No non-test Worker exists. AST
inspection finds no non-test dynamic `import(...)`, CommonJS `require(...)`, `createRequire`, `node:vm`, or
SQLite native-extension call. `manifest-check.ts:575` has one hash-pinned `new Function` used for an HTML
escaping probe; it has no SQLite edge.

### 7.2 Test process and Worker entries

| Launcher/target | SQLite edge |
|---|---|
| `control-plane-authority.test.ts` -> `control-plane-authority-ordering-child.ts` | child constructs `RigControlPlaneAuthority`, hence shared Node writer |
| same -> `control-plane-authority-race-child.ts` | child constructs `RigControlPlaneAuthority`, hence shared Node writer |
| same -> `--eval` source | eval source imports and constructs `RigControlPlaneAuthority` |
| `fleet-mutation-lock.test.ts` -> `fleet-mutation-lock-child.ts` | child calls `acquireFleetMutationLock` |
| `fleet-server-shutdown.test.ts` -> `fleet-server-shutdown-child.ts` | child opens server authority handles and has its own raw read-only Node audit at line 51 |
| `docker-workspace-controller.test.ts` -> `fleet-hard-loss-runtime-child.ts` | child calls `loadFleet` and `createFleetServer`, reaching Registry and route/Turn Node writers |
| `control-plane-publication-bootstrap.test.ts` -> `--eval` source | eval source statically imports Better, bootstrap, and kernel; calls the Better bootstrap |
| `deployment-binding-v3.test.ts` -> `--eval` source | dynamic-imports the file-binding module; no SQLite edge |
| fleet authority/shutdown/test-support subprocess helpers -> `fleet.ts` | same current fleet opener graph |
| `workspace-durability-service.test.ts` Worker | embedded CommonJS `node:sqlite` writer described in section 6 |

Ordinary parsed dynamic-loader counts are 13 `import(...)` sites across 6 test files and 11 `require(...)`
sites across 2 test files. None loads SQLite. The two SQLite exceptions are the manually identified
`createRequire` chain and embedded Worker string above. Test-only `node:vm` use does not load SQLite.

## 8. Package resolution, native closure, and generated siblings

Observed runtime and resolution:

| Item | Observation |
|---|---|
| Node | `v24.15.0`, `darwin-arm64`, ABI modules `137` |
| `node:sqlite` resolution | builtin `node:sqlite`; SQLite `3.51.3`; native implementation is outside repository bytes |
| Better package | exact dependency/lock version `13.0.3`; resolves to `runtime/node_modules/better-sqlite3/lib/index.js` |
| Better SQLite engine | `3.53.4` |
| loaded addon in this environment | `runtime/node_modules/better-sqlite3/prebuilds/darwin-arm64.node` |
| loaded addon SHA-256 | `98e0e8acd01c632fe5615243e1296af0372826f8783b18fc31c506f73c47459c` |

The installed Better package contains eight prebuilt addons:

```text
darwin-arm64.node       darwin-x64.node
linux-arm64.node        linux-x64.node
linuxmusl-arm64.node    linuxmusl-x64.node
win32-arm64.node        win32-x64.node
```

`better-sqlite3/lib/binding.js` dynamically requires either a caller-supplied `nativeBinding`, a matching
prebuild, or a Debug/Release node-gyp output. No repository constructor invocation supplies `nativeBinding`
or calls `loadExtension`/`enableLoadExtension`; test strings contain negative fixtures for those spellings,
and the AST/loader gate rejects the escape forms. The installed JavaScript opening chain is
`lib/index.js` -> `lib/database.js:58` (`new addon.Database(...)`) ->
`src/objects/database.cpp:158` (`sqlite3_open_v2`). The Better backup path runs through
`lib/methods/backup.js` to the destination open at `src/objects/backup.cpp:59`, although repository source
never calls Better `.backup()`.

Relevant installed dependency hashes:

| Dependency file | SHA-256 |
|---|---|
| `better-sqlite3/package.json` | `6c9ea355190dfce3646ad4d2a31c9506de36d884a6461b3655a2a0c4ba3d1695` |
| `better-sqlite3/lib/index.js` | `0d56e190de8623278641b613433e89c4af2e5c90092c9c6e425f873d7fbc7ccf` |
| `better-sqlite3/lib/database.js` | `539315c97591561394d2a0f257632305c3af1e32915a123aa8cc9032056d8ae2` |
| `better-sqlite3/lib/binding.js` | `4fe0f892facc02af7db0a1770150565d2e944e7da3c6493116d8e2a01a0f9b19` |
| `better-sqlite3/lib/methods/backup.js` | `ea29d34992bb02e006d0fdeda9675ac5d2bb227aaf57468decd997e9fc9c7dbf` |
| `better-sqlite3/src/objects/database.cpp` | `5f928d0f56c1ba657787b5b072f9291f06314e8a48e5a4a7fccd24a12d12f9f4` |
| `better-sqlite3/src/objects/backup.cpp` | `8de56301a1e57df8163e54e61df7f11510baa9957a006cbf7b067c8975187daf` |

The two generated Go protobuf files contain no `sqlite`, `DatabaseSync`, `better-sqlite3`, or
`sqlite3_open` match. The Go daemon contains no SQLite opener. Neither runtime HTML file contains a SQLite
surface. README/package/Make references outside `runtime/src` name SQLite or the dependency but do not open
a database. There is no external `sqlite3` CLI launch.

## 9. Evidence commands and observed gates

Commands were run from the repository root unless a `cd` is shown.

### 9.1 Universe, lexical candidates, and exceptional forms

```bash
find . -type f ! -path './.git/*' ! -path './skeleton/runtime/node_modules/*' | wc -l
rg --files skeleton/runtime/src | wc -l
find skeleton/runtime/src -type f -name '*.ts' | wc -l
find skeleton/runtime/src -type f -name '*.test.ts' | wc -l
find skeleton/runtime/src -type f -name '*-child.ts' | wc -l
find skeleton/runtime/src -type f -name '*test-support.ts' | wc -l
rg -l 'node:sqlite' skeleton/runtime/src --glob '*.ts' | sort
rg -l 'better-sqlite3' skeleton/runtime/src --glob '*.ts' | sort
rg -n --glob '*.ts' 'new[[:space:]]+DatabaseSync[[:space:]]*\(' skeleton/runtime/src
rg -n --glob '*.ts' 'new[[:space:]]+(BetterSqlite3|Database)[[:space:]]*\(' skeleton/runtime/src
rg -n --glob '*.ts' '\bimport\s*\(|\brequire\s*\(|createRequire|new[[:space:]]+Worker' skeleton/runtime/src
rg -n --glob '*.ts' '\bATTACH\b|\bVACUUM\b[^\n]*\bINTO\b|\bbackup\s*\(|\.backup\s*\(' skeleton/runtime/src
rg -n 'new \(awaitableDatabaseSync\(\)\)' skeleton/runtime/src/control-plane-authority.test.ts
```

### 9.2 Import-aware AST and alias inventory

The count did not use regex alone. This is the shape of the executed TypeScript/unstable AST pass; it opened
all 137 sources in one project snapshot, collected imported constructor identities and simple aliases, then
visited every `NewExpression`, dynamic import, require, and Worker:

```bash
cd skeleton/runtime
node --input-type=module <<'NODE'
import fs from "node:fs";
import path from "node:path";
import * as ts from "typescript/unstable/ast";
import { API } from "typescript/unstable/sync";
const root = path.resolve("src");
const files = fs.readdirSync(root, { recursive: true, encoding: "utf8" })
  .filter((p) => p.endsWith(".ts")).map((p) => path.join(root, p)).sort();
const api = new API();
const snapshot = api.updateSnapshot({ openFiles: files });
const totals = { node: 0, better: 0, dynamicImport: 0, require: 0, worker: 0 };
try {
  for (const file of files) {
    const source = snapshot.getDefaultProjectForFile(file)?.program.getSourceFile(file);
    if (!source) throw new Error(`missing AST: ${file}`);
    const nodeIds = new Set();
    const betterIds = new Set();
    for (const statement of source.statements) {
      if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
      if (statement.moduleSpecifier.text === "node:sqlite" &&
          statement.importClause?.namedBindings && ts.isNamedImports(statement.importClause.namedBindings)) {
        for (const element of statement.importClause.namedBindings.elements) {
          if ((element.propertyName ?? element.name).text === "DatabaseSync") nodeIds.add(element.name.text);
        }
      }
      if (statement.moduleSpecifier.text === "better-sqlite3" && statement.importClause?.name) {
        betterIds.add(statement.importClause.name.text);
      }
    }
    let changed = true;
    while (changed) {
      changed = false;
      const aliases = (node) => {
        if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer &&
            ts.isIdentifier(node.initializer)) {
          for (const ids of [nodeIds, betterIds]) if (ids.has(node.initializer.text) && !ids.has(node.name.text)) {
            ids.add(node.name.text); changed = true;
          }
        }
        node.forEachChild(aliases);
      };
      aliases(source);
    }
    const visit = (node) => {
      if (ts.isNewExpression(node)) {
        const expression = node.expression.getText(source);
        if (nodeIds.has(expression)) totals.node += 1;
        if (betterIds.has(expression)) totals.better += 1;
        if (expression === "Worker") totals.worker += 1;
      }
      if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) totals.dynamicImport += 1;
      if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "require") {
        totals.require += 1;
      }
      node.forEachChild(visit);
    };
    visit(source);
  }
  console.log(totals);
} finally {
  snapshot.dispose();
  api.close();
}
NODE
```

Observed AST result before manual embedded/programmatic additions:

```text
{ node: 119, better: 25, dynamicImport: 13, require: 11, worker: 1 }
```

### 9.3 Resolution and entry closure

For each non-test package/Make TypeScript entry, esbuild ran with `bundle:true`, `write:false`,
`metafile:true`, `platform:"node"`, `packages:"external"`, and `treeShaking:false`; the resulting inputs
were compared with the opener-owner files. Direct caller searches then distinguished an imported module from
an invoked opener:

```bash
rg -n 'src/[A-Za-z0-9_.-]+\.ts|npm run|node --import tsx|tsx src' skeleton/Makefile
cat skeleton/runtime/package.json
rg -n 'openControlPlane[A-Za-z]+Database\(|openFleetAuthority\(|new RigControlPlaneAuthority|new ExplicitRigProductBootstrap|new DeploymentBindingPublicationAuthorityV12' skeleton/runtime/src --glob '*.ts'
rg -n 'workspace-backup\.ts|deployment-binding-authority-v12\.ts|control-plane-publication-bootstrap\.ts' skeleton/runtime/src --glob '*.ts'
```

The repository's existing importer-relative resolution, every-entry closure, dynamic-loader, native-option,
and file-identity gate also ran on the current bytes:

```bash
cd skeleton/runtime
npm run --silent registry-v7-replacement-exclusion
```

Observed: `21` tests, `21` pass, `0` fail, `0` skipped/todo. This is supporting loader/resolution evidence,
not a substitute for the missing final-root catalog.

### 9.4 Process, generated, native, and hash evidence

```bash
rg -n --glob '*.ts' '\b(spawn|spawnSync|fork|execFile|execFileSync)\s*\(' skeleton/runtime/src
rg -n --glob '*.ts' 'process\.execPath|--eval|node:worker_threads|node:module|node:vm' skeleton/runtime/src
find . -type l ! -path './.git/*' ! -path './skeleton/runtime/node_modules/*' -print
find . -type f ! -path './.git/*' ! -path './skeleton/runtime/node_modules/*' \( -name '*.js' -o -name '*.mjs' -o -name '*.cjs' -o -name '*.node' -o -name '*.wasm' -o -name '*.so' -o -name '*.dylib' -o -name '*.dll' \) -print
find skeleton/daemon/gen -type f -name '*.go' -print
rg -n -i 'sqlite|DatabaseSync|better-sqlite3|sqlite3_open' skeleton/daemon --glob '*.go'
find skeleton/runtime/node_modules/better-sqlite3/prebuilds -type f -name '*.node' -print | sort
rg -n 'sqlite3_open_v2|new addon\.Database|nativeBinding|require\(' skeleton/runtime/node_modules/better-sqlite3/lib skeleton/runtime/node_modules/better-sqlite3/src
find skeleton/runtime/src -type f -name '*.ts' -print0 | sort -z | xargs -0 sha256sum | sha256sum
find skeleton/runtime/src -type f -print0 | sort -z | xargs -0 sha256sum | sha256sum
```

## 10. Final-root HOLD and required later disposition

All seven selected future paths are absent from current repository bytes:

```text
skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts
skeleton/runtime/src/platform/registry-admin-policy-v12.ts
skeleton/runtime/src/platform/registry-admin-policy-v12-aggregate-reopen.ts
skeleton/runtime/src/platform/registry-operations-cross-guards-v12-schema.ts
skeleton/runtime/src/platform/registry-agent-assets-v12-operations.ts
skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.ts
skeleton/runtime/final-v12-deployable-root-inventory-v1.json
```

The inventory JSON filename is an accepted future path-vector entry; its contents and hash do not yet exist.
The final exact root source itself has not been selected. This preparation therefore preserves:

```text
final exact-root source path:                       [A]
final exact-root API/carrier:                       [A]
final exact-root raw source SHA-256:                [A]
final observed direct-importer and root graph:      [A]
final root-inventory contents and raw SHA-256:      [A]
final disposition of each current unknown opener:  [A]
```

A later exact-root closure must, on final bytes:

1. regenerate this discovery over the final repository rather than copying these current counts;
2. bind each production Node constructor, wrapper, `ATTACH`/backup destination, child entry, and native
   closure to the post-reopen barrier or prove it unreachable before that barrier;
3. include the independent fleet lock and rotate snapshot rather than assuming the shared authority funnel
   is exhaustive;
4. decide the current unknown role, binding, and backup/restore paths through accepted root evidence rather
   than relabeling them dead;
5. prove the exact Better publisher/reopen handles close before the first Node dispatch and that no current
   Registry/route/CLI path escapes early;
6. pin the real constructors, canonical database path, raw root bytes, source/importer graph, package/native
   closure, and catalog hash in both directions; and
7. rerun process/Worker/eval/dynamic/native/generated negative controls with zero skip/todo.

This is a closure checklist, not a root design or implementation authorization.

## 11. Adversarial review and disposition

The preparation was attacked at its five most likely failure points:

| Likely failure | Attack | Correction in this preparation |
|---|---|---|
| Text search overcounts types and comments. | Treat all 61 `node:sqlite` files as openers. | Split 59 parsed imports into 50 value and 9 type-only imports; identified the extra negative-regex file and actual programmatic loader separately. |
| AST misses constructors hidden behind loaders or strings. | Count only `new DatabaseSync` bound from a static import. | Added all 38 `createRequire`-returned constructor calls and the embedded Worker writer; enumerated eval/fork targets manually. |
| Constructor search misses native/implicit opens. | Ignore `node:sqlite.backup`, Better's dynamic addon load, or `ATTACH`. | Added the backup destination open, eight-addon native closure, native `sqlite3_open_v2` sites, and the test-only in-memory ATTACH inventory. |
| Import closure is confused with runtime call reachability. | Label every module in `fleet.ts`'s esbuild graph production-active, or label every unimported export dead. | Combined resolved closures with concrete caller/CLI inspection; used `unknown/currently unrooted` where deadness is unproved. |
| A current command is silently promoted to the final root. | Treat `web.ts`, `fleet.ts`, or the generic publication bootstrap as the missing exact root. | Recorded their current call graphs, proved the seven future paths absent, and kept final root path/API/hash/graph/catalog `[A]`. |

Author disposition for this research-only preparation:

```text
P0: 0
P1: 0
P2: 0
P3: 4
  1. final exact-root path/API/raw hash and observed root graph remain [A]
  2. final catalog contents/hash and regenerated final-repository counts remain [A]
  3. current production-reachable Node paths have no final-v12 Better/reopen barrier root
  4. current unrooted role/binding/backup surfaces still require accepted reachability disposition
```

The P3 findings are downstream closure obligations, not evidence that this preparation may choose or
implement their solution. Decision #38 remains globally open.
