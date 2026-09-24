# Corrected Stage 2 Operations/Configuration/Assets literal postimage — 2026-09-04 repair revision

Status: `[U] OPUS-REVIEWED / ORDINARY FINDINGS REPAIRED / BOSS WHOLE-SHA CONFIRMATION REQUIRED / DO NOT IMPLEMENT`

This packet is the complete Stage-2 source/test/package surface prepared after the corrected Stage-1
postimage. It owns only owner-level Operations, Configuration, Assets, their cross-guards, and the
Asset/Configuration/R aggregate-reopen glue. It grants no production opener, global classifier, publisher,
root/shared record, product route, compatibility path, migration, fallback, alias, second opener, fixture
parent, or partial publisher authority.

## 1. Frozen predecessor inputs

| Input | SHA-256 | LF / bytes | Rule |
|---|---|---:|---|
| Stage-1 R schema | `36cc6de3fff6fce78b0020674c5e9e0c2c5cf718b813c306a98bc5515d80b07f` | 3,147 / 177,925 | consume unchanged |
| Stage-1 R pure/canonical API | `590d8e5a7e38b7032d0dfe2a2d5c774e719044b28e82158e65206c67c75a5ae8` | 3,478 / 120,410 | consume unchanged; value imports are only `RegistryWriterErrorV12` and `encodeRegistryRandomIdV12` |
| Stage-1 completion receipt | `47283b7413a3831ebfa15a1924f71bff9d80a0d4d610ca93ca5d1b9411c62cc9` | 239 / 20,938 | predecessor evidence |
| Stage-1 → Stage-2 handoff | `96137a50febe5ac40d95f3e923e0256412ce16935b94137f5d43f22c0bf4d1aa` | 99 / 9,664 | predecessor handoff |
| accepted operational choice packet | `fe3216075bb286f51ad3cdbc259ccea84fc0de771463a9fd7e8badd6c86ec6e6` | 1,351 / 82,844 | C1–C9 and Alternative-N authority |
| accepted operational annex draft | `2b98e0e0eecce3eaff1817f8a66ed29f8ac645f15b7b26ae3de29bb720d3a226` | historical input | carry-forward SQL/state-machine contract only |

The Stage-1 API is a frozen predecessor. Any change to its declarations, exports, or direct imports would
be a whole-file Stage-1 supersession and would reopen the affected Stage-1 gates; this packet makes no such
change. The two external P2 boundaries `HOLD-OP-01` (realized shared digest) and `HOLD-OP-04`
(deployable-root/direct-importer inventory) remain open and are not guessed here.

`HOLD-OP-03` (the legacy operational-annex byte/object/source closure) is also explicitly open at this
pre-implementation boundary. The current Stage-2 cross-guard source is bound above as a candidate, but its
three SQL payloads and source extraction must be independently re-extracted from the final Stage-2 bytes and
dual-driver exercised after Boss confirmation. The Stage-1 R API hash is a stable predecessor input; it does
not silently fill the old annex's `STABLE-R` slot or authorize a transient shared digest.

## 2. Exact candidate source postimages

The following are the complete current UTF-8/LF source postimages to be independently reviewed. The files
are tracked inputs at HEAD and are not implementation credit until this packet is confirmed and the intended
RED is preserved. Their source bytes are not copied into a prose substitute: the path, whole SHA, line count,
byte count, export surface, and direct-import closure below bind the exact files. The fact that these bytes
currently exist at HEAD does not silently satisfy the Stage-1 handoff's fresh-replacement rule; Boss's
whole-SHA confirmation must explicitly accept these as the deterministic Stage-2 re-render, or require a
fresh byte-level postimage before implementation.

| Path | SHA-256 | LF / bytes | Owner |
|---|---|---:|---|
| `skeleton/runtime/src/platform/registry-agent-assets-v12-operations.ts` | `7d2984252c758ce8c90b4344eca2fabdb3f6da6e3b267a9f696f1f18a8df2e57` | 3,411 / 132,393 | Assets Operations |
| `skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.ts` | `c0808f02a15652958dd420e7a509e30115bd1130895a3d81e992b612dc8c66d6` | 2,986 / 114,626 | Configuration Operations |
| `skeleton/runtime/src/platform/registry-operations-cross-guards-v12-schema.ts` | `5be17db86a8b7306d61ee429828bf739440d02dcaf8b42cbf6134d26b820f675` | 208 / 30,038 | cross-guard schema |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-aggregate-reopen.ts` | `5911b1963a48f8886a87eb292208d67ef9423482bba667b4279eed5320849f75` | 132 / 4,764 | R aggregate glue |

The exact exported value/type surfaces are:

```text
Assets:
  RegistryPublishToolManifestInputV12
  RegistryPublishSkillVersionInputV12
  RegistryAgentAssetWriterV12
  RegistryAgentAssetResolverPortV12
  RegistryAgentAssetReopenPortV12
  RegistryAgentAssetOperationsLifetimeV12
  RegistryAgentAssetOperationsV12
  RegistryAgentAssetOperationsFactoryInputV12
  createRegistryAgentAssetOperationsV12

Configuration:
  RegistryPublishAgentConfigurationInputV12
  RegistryAgentConfigurationWriterV12
  RegistryAgentConfigurationReopenPortV12
  RegistryAgentConfigurationOperationsLifetimeV12
  RegistryAgentConfigurationOperationsV12
  RegistryAgentConfigurationOperationsFactoryInputV12
  createRegistryAgentConfigurationOperationsV12

Cross-guards:
  RegistryOperationsCrossGuardsV12SchemaObject
  RegistryOperationsCrossGuardsV12ObjectInventory
  REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS
  REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_FRAGMENT
  RegistryOperationsCrossGuardsV12SchemaError
  assertRegistryOperationsCrossGuardsV12Schema

Aggregate:
  RegistryStoredActorFactAggregateReopenFactoryInputV12
  createRegistryStoredActorFactAggregateReopenPortV12
```

The source dependency DAG is one-way and acyclic:

```text
R schema -> R API -> Assets Operations -> Configuration Operations -> R aggregate glue
R API -------------------------------> R aggregate glue
cross-guards ------------------------> external publication composition only
```

Assets imports its Tool/Skill v2 codecs, the R API values/types, and the two exact dual-driver adapter values
`node:sqlite`/`better-sqlite3` used only for connection-shape and statement identity checks. Configuration
imports `AgentConfigurationV1`, configuration-v2 codec values, the R API, the type-only
`RegistryAgentAssetResolverPortV12`, and the same two nonproduction driver values. Neither owner imports
cross-guards, aggregate glue, a production opener, a route, UI, CLI, or a barrel. These driver imports are
part of the Stage-2 nonproduction adapter boundary and earn no production-opener credit. Aggregate glue
receives only the Asset, Configuration, and R-local reopen ports and calls them exactly once in Asset →
Configuration → R order.

## 3. Cross-guard and SQL disposition

The cross-guard source owns exactly three trigger objects in this order:

```text
1 platform_agent_config_versions_actor_audit_exact       (CONFIGURATION actor/audit closure)
2 platform_agent_config_versions_publish_agent_current   (B8 Agent current-pointer CAS)
3 platform_agent_asset_versions_actor_audit_exact       (ASSET actor/audit closure)
```

The fragment executes those three raw SQL strings once each and no other DDL/DML. Its assertion is
read-only, main-schema-only, rejects TEMP/attached shadows, compares normalized SQL and exact object
identity, and raises only `RegistryOperationsCrossGuardsV12SchemaError`. The three trigger bodies preserve
the accepted Alternative-N split: request O has non-null application/installation/auth-session provenance;
durable A action scope has NULL application/installation/conversation; O reaches A and retained #54 only
through the non-null `auth_session_id` link. They do not compare O's non-null fields directly with A's NULL
scope fields.

The predecessor annex's 28-payload count is historical carry-forward evidence, not a fact about these source
bytes. The current candidate has 21 named SQL constants in Assets and 13 in Configuration (34 total), while
retaining five zero-bind complete readers, named savepoint/rollback payloads, and exact transaction-state/
recovery behavior. The exact current names are:

```text
Assets (21): AUTHORITY_TIME_SQL, ASSET_ADMISSION_SQL, ASSET_PARENT_BY_CONTENT_KEY_SQL,
ASSET_PARENT_BY_GLOBAL_VERSION_ID_SQL, TOOL_CHILD_BY_PARENT_SQL, SKILL_CHILDREN_BY_PARENT_SQL,
ASSET_ID_OCCUPANCY_SQL, COMPLETE_FOREIGN_BY_OPERATION_ID_SQL, COMPLETE_FOREIGN_BY_ASSERTION_ID_SQL,
COMPLETE_FOREIGN_BY_AUDIT_EVENT_ID_SQL, COMPLETE_FOREIGN_BY_TRACE_ID_SQL, CAUSAL_ASSET_GRAPH_SQL,
INSERT_ASSET_OPERATION_SQL, INSERT_ASSET_ASSERTION_SQL, INSERT_ASSET_AUDIT_SQL, INSERT_TOOL_CHILD_SQL,
INSERT_SKILL_CHILD_SQL, INSERT_ASSET_PARENT_SQL, SCAN_ALL_ASSET_PARENTS_SQL, SCAN_ALL_TOOL_CHILDREN_SQL,
SCAN_ALL_SKILL_CHILDREN_SQL
Configuration (13): CONFIGURATION_ADMISSION_SQL, CONFIGURATION_PARENT_BY_VERSION_SQL,
CONFIGURATION_PARENT_BY_ASSERTION_SQL, CONFIGURATION_REFS_BY_KIND_SQL,
CONFIGURATION_OPERATION_GRAPH_BY_ASSERTION_SQL, CONFIGURATION_ID_OCCUPANCY_SQL,
INSERT_CONFIGURATION_OPERATION_SQL, INSERT_CONFIGURATION_ASSERTION_SQL, INSERT_CONFIGURATION_REFERENCE_SQL,
INSERT_CONFIGURATION_AUDIT_SQL, INSERT_CONFIGURATION_PARENT_SQL, SCAN_ALL_CONFIGURATION_IDENTITIES_SQL,
SCAN_ALL_CONFIGURATION_REFERENCE_IDENTITIES_SQL
```

After confirmation, Stage 2 will independently extract and hash every one of these 34 payloads, execute
every payload on Node `DatabaseSync` and `better-sqlite3`, and compare raw row/order, binding, `main.`
qualification, transaction and failure behavior. No placeholder digest is introduced.

## 4. Test postimages and intended RED

The candidate test files are complete current bytes:

| Path | SHA-256 | LF / bytes | Current direct count |
|---|---|---:|---:|
| `skeleton/runtime/src/platform/registry-agent-assets-v12-operations.test.ts` | `990e0e9856492c936cdcdf48d5bc689fc87106ec7dc0bdc02421c1aa510b3be3` | 1,192 / 45,351 | 6 tests |
| `skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.test.ts` | `06978dd1074d75a146e98139b3db7fa83f0fb1760c2461ea29f7d300dc70bc1e` | 1,268 / 45,839 | 12 tests |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-aggregate-reopen.test.ts` | `22dcf1ddf94b2423e36027fe4145d3667b8860639a7e16d5db254c0d5b2aa69f` | 125 / 4,341 | 4 tests |
| `skeleton/runtime/src/platform/registry-operations-cross-guards-v12-schema.test.ts` | `6d10d331a7ad5898cb603cefbac29d408086309bf537872113ecfd999aba867f` | 743 / 24,878 | 9 tests |

The exact pre-GREEN command was:

```sh
cd skeleton/runtime
npm exec --yes --package tsx@4.23.1 -- tsx --test \
  src/platform/registry-agent-assets-v12-operations.test.ts \
  src/platform/registry-agent-configuration-v12-operations.test.ts \
  src/platform/registry-admin-policy-v12-aggregate-reopen.test.ts
```

Observed result: aggregate reopen is `4/4` green; both owner suites fail during module instantiation with
the exact reason `SyntaxError: The requested module './registry-admin-policy-v12.ts' does not provide an
export named 'createRegistryAgentCreateVerticalV12'`. This is a stale-import instantiation failure, not the
intended behavioral RED and not a reason to add an alias or compatibility export to the frozen Stage-1 API.
The same two owner suites also import `createRegistryAgentCreateSqliteProviderV12` from the excluded Stage-5
R concrete provider and `createRegistryAdminPolicyV12MainlineTestDatabase` from the excluded Stage-5
mainline-support module. Those are three distinct symbols across two excluded modules; seven other excluded
Stage-5 test suites carry the same provider/mainline imports and remain explicit absence items, not hidden
adjacent passes.

Before Stage-2 GREEN, the fresh test postimages must add the actual intended-reason REDs: (a) a positive
owner-operation control that cannot complete until the new test-only dual-driver adapter injects the frozen
typed ports, while a static/runtime boundary control proves no owner can construct a production opener,
global classifier, publisher, root/shared record, or compatibility path; and (b) an aggregate-factory control
that fails closed when either exact Asset or Configuration reopen port is absent, then proves the sole
Asset → Configuration → R call after both ports exist. These behavior REDs are separate from the stale-import
failure above and must be run before the smallest GREEN. No RED may be “fixed” by re-exporting the Stage-5
provider or widening the R API.

## 5. Smallest fresh-only GREEN and gates

After independent review and explicit Boss whole-SHA confirmation, the smallest GREEN is:

1. inline the Stage-2-only nonproduction adapter helpers inside the two existing owner test postimages (no
   new `src/` file, so the frozen Stage-1 214/48/166 surface remains unchanged); the helpers supply exact
   typed request/service/issuer/acceptor/integrity ports and open the two SQLite drivers only inside tests;
2. run explicit Stage-2 commands for the owner suites, aggregate glue, cross-guard suite, and a strict
   standalone Stage-2 typecheck over the four source modules plus four test modules. No package script or
   root tsconfig entry is changed: the existing root `npm run typecheck` remains a regression gate and is not
   misreported as covering excluded Stage-2 files;

   ```sh
   cd skeleton/runtime
   ./node_modules/.bin/tsc --ignoreConfig --noEmit --allowImportingTsExtensions \
     --module NodeNext --moduleResolution NodeNext --target ES2022 --strict --skipLibCheck \
     src/platform/registry-agent-assets-v12-operations.ts \
     src/platform/registry-agent-configuration-v12-operations.ts \
     src/platform/registry-operations-cross-guards-v12-schema.ts \
     src/platform/registry-admin-policy-v12-aggregate-reopen.ts \
     src/platform/registry-agent-assets-v12-operations.test.ts \
     src/platform/registry-agent-configuration-v12-operations.test.ts \
     src/platform/registry-operations-cross-guards-v12-schema.test.ts \
     src/platform/registry-admin-policy-v12-aggregate-reopen.test.ts
   ```
3. keep the four production source postimages and the frozen Stage-1 API imports unchanged unless a
   reproduced P0/P1/P2 requires an ordinary source repair; and
4. run the dual-driver owner, SQL, cross-guard, aggregate-reopen, negative, adjacent, aggregate,
   standalone Stage-2 typecheck, root typecheck, and diff gates with zero skip/todo. A new executable
   production-source scan in an existing Stage-2 test postimage must fail if any retained production source
   imports the inline adapter or an adapter-only symbol.

The Stage-2 implementation must not include R concrete SQLite providers, production assembly/opener,
configured/global classifier, F01–F18, B1/B2/B3 parents, global root/shared records, publisher, Web route,
or product composition. `HOLD-OP-01`, `HOLD-OP-03`, and `HOLD-OP-04` remain explicit deferred boundaries;
OP-01/OP-04 stay external P2 holds until Stage 6, while OP-03 closes only after the Stage-2 extraction and
dual-driver evidence are recorded.

## 6. Review and confirmation boundary

Before implementation this exact packet, all four source postimages, all four test postimages, the frozen
Stage-1 inputs, and the package/tsconfig surface must receive one independent high-effort review by the one
Claude model Boss selected for this Stage (`claude-opus-5`). Boss has explicitly directed that future reviews
use one Claude model once; no Fable pass is run. The single Opus pass on 2026-09-04 (CLI session `15798`,
`claude-opus-5`, `high`) returned `FINDINGS` and
identified the stale RED, typecheck coverage, import-closure, three-symbol Stage-5 dependency, SQL-count,
HOLD-OP-03, fresh-replacement, adapter-boundary, and scope-wording issues. Those ordinary documentation
findings are repaired in this packet; no production source bytes were changed by the repair. The packet
becomes `[V] FROZEN / STAGE-2 READY` only after Boss explicitly confirms this packet's final whole SHA. Until
then it is research-only and no Stage-2 source, test, package, or tsconfig change is implementation-
authorized.

Retained stop conditions are only `HOLD-OP-01`, `HOLD-OP-03`, `HOLD-OP-04`, a genuinely new material design fork, or
required external authority. Ordinary test/adaptor/review issues use the documented recommendation above
without pausing; an ordinary repair changes the packet and restarts review.

## 7. Pre-confirmation verified evidence

These checks are evidence about the unchanged candidate bytes only; they do not substitute for the required
independent reviews or Boss confirmation:

- `[V]` Strict standalone TypeScript compilation of the four Stage-2 source modules against the frozen
  Stage-1 API passed with exit code 0.
- `[V]` `registry-admin-policy-v12-aggregate-reopen.test.ts` passed `4/4` with zero skipped/todo.
- `[V]` The retained `registry-operations-cross-guards-v12-schema` gate passed `9/9` on its Node and
  `better-sqlite3` cases with zero skipped/todo.
- `[V]` An exact source import scan found no Stage-5 provider/mainline/production-opener symbol in the four
  Stage-2 production modules. The three deferred test symbols are confined to the two owner test postimages;
  the seven other excluded Stage-5 test suites remain explicit absence items.
- `[V]` The current source inventory is 21 named SQL constants in Assets plus 13 in Configuration (34 total);
  the predecessor's 28 count is not reused as a current-source claim.
- `[V]` The root Stage-1 `typecheck` remains a regression-only gate for its frozen 48-exclusion surface. The
  Stage-2 packet now explicitly owns a separate strict typecheck command for the four Stage-2 sources/tests;
  that command is run directly and does not change package or tsconfig bytes.
- `[U]` Intended behavioral REDs and the adapter non-import negative control remain to be authored in the
  existing owner test postimages after whole-SHA confirmation; the stale-import failure above is not counted
  as that RED.

## 8. Current worktree facts

Branch: `feat/assistant-ui-agent-messaging`  
HEAD: `0d6c56d9bf17a468300880ee98086d32f1b72a3d`  
No commit, reset, clean, checkout, or destructive overwrite was performed. Existing Stage-1 dirty and
untracked paths remain preserved. This packet itself is a new untracked research file until its review and
Boss confirmation boundary is closed.
