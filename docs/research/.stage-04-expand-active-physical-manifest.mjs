// Isolated annex preparation only. No repository runtime write or publication authority.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { dirname, resolve, relative } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const repository = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
assert.ok(process.argv.length === 4 || (process.argv.length === 5 && process.argv[4] === "--check"),
  "usage: node-24.15.0 --import tsx generator <explicit runtime directory> <explicit typescript-5.9.3 directory> [--check]");
assert.equal(process.versions.node,"24.15.0","pinned Node runtime required; generation never fetches a runtime");
const runtime = resolve(process.argv[2]);
const require = createRequire(pathToFileURL(runtime + "/package.json"));
// The runtime's TypeScript 7 package is the native checker, not a compiler-API package.
// The explicit parser path is an input; never search PATH or fetch a package.
const parserPath = resolve(process.argv[3]);
assert.equal(require(parserPath + "/package.json").version,"5.9.3","explicit pinned TypeScript 5.9.3 parser required");
const ts = require(parserPath);
const prefix = "skeleton/runtime/";
const manifestPath = runtime + "/src/platform/final-v12-active-position-manifest.ts";
const checkOnly = process.argv[4] === "--check";
const manifest = await import(pathToFileURL(manifestPath).href);
// Frozen independent catalogue: never infer required slots/order from generated output.
const groupDefinitions = [
  [
    "P_PROFILE",
    "P_PROFILE_V1"
  ],
  [
    "P_MODEL",
    "P_MODEL_V1"
  ],
  [
    "P_SERVICE",
    "P_SERVICE_V1"
  ],
  [
    "R_SESSION_WEB_C_ASSET",
    "R_SESSION_WEB_C_ASSET_V1"
  ],
  [
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "R_ASSERTION_ACTION_OPERATION_AUDIT_V1"
  ],
  [
    "R_OPERATIONS",
    "R_OPERATIONS_V1"
  ],
  [
    "R_OPERATIONS_CROSS_GUARDS",
    "R_OPERATIONS_CROSS_GUARDS_V1"
  ],
  [
    "A_LOCAL",
    "A_LOCAL_V1"
  ],
  [
    "IMPORTED_PSE",
    "IMPORTED_PSE_V1"
  ],
  [
    "IMPORTED_PROOF",
    "IMPORTED_PROOF_V1"
  ],
  [
    "IMPORTED_ORDINARY",
    "IMPORTED_ORDINARY_V1"
  ],
  [
    "B0_SESSION_SOURCE_PARENTS",
    "B0_SESSION_SOURCE_PARENTS_V1"
  ],
  [
    "B2_ASSERTION_CONSUMPTION",
    "B2_ASSERTION_CONSUMPTION_V1"
  ],
  [
    "B1",
    "B1_SESSION_GENESIS_V1"
  ],
  [
    "B3",
    "B3_ACTION_TRANSCRIPT_EFFECT_V1"
  ],
  [
    "TEMPORAL_CARRIER",
    "TEMPORAL_CARRIER_V1"
  ]
];
const executionOrder = ["P_SERVICE","P_PROFILE","A","P_MODEL","AST","CFG","B1","B2","B3","PSE_ACTIVE","R"];
const semanticDefinitions = [
  [
    "P_PROFILE_CODEC",
    "P_PROFILE",
    "skeleton/runtime/src/platform/sandbox-profile-v1.ts",
    "CanonicalFinalV12SandboxProfile",
    "CODEC"
  ],
  [
    "P_PROFILE_PARENT",
    "P_PROFILE",
    "skeleton/runtime/src/platform/sandbox-profile-v1.ts",
    "platform_sandbox_profiles",
    "SCHEMA_PARENT"
  ],
  [
    "P_MODEL_CODEC",
    "P_MODEL",
    "skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts",
    "CanonicalFinalV12ModelProfile",
    "CODEC"
  ],
  [
    "P_MODEL_PARENT",
    "P_MODEL",
    "skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts",
    "platform_authority_state_model_profile",
    "SCHEMA_PARENT"
  ],
  [
    "P_SERVICE_NAMESPACE",
    "P_SERVICE",
    "skeleton/runtime/src/platform/service-principal-namespace-v12-schema.ts",
    "SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_FRAGMENT",
    "SCHEMA_PARENT"
  ],
  [
    "P_SERVICE_SEED_WRITE",
    "P_SERVICE",
    "skeleton/runtime/src/platform/service-principal-seed-v1.ts",
    "writeFreshPlatformServicePrincipalSeed",
    "WRITER"
  ],
  [
    "R_ASSET_PARENT",
    "R_SESSION_WEB_C_ASSET",
    "skeleton/runtime/src/platform/registry-agent-assets-v12-schema.ts",
    "REGISTRY_AGENT_ASSETS_V12_SCHEMA_FRAGMENT",
    "SCHEMA_PARENT"
  ],
  [
    "R_CONFIG_CODEC",
    "R_SESSION_WEB_C_ASSET",
    "skeleton/runtime/src/platform/registry-configuration-v2.ts",
    "canonicalResolvedAgentConfigurationV2",
    "CODEC"
  ],
  [
    "R_CONFIG_PARENT",
    "R_SESSION_WEB_C_ASSET",
    "skeleton/runtime/src/platform/registry-configuration-c-v12-schema.ts",
    "REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT",
    "SCHEMA_PARENT"
  ],
  [
    "R_IDENTITY_PARENT",
    "R_SESSION_WEB_C_ASSET",
    "skeleton/runtime/src/platform/registry-identity-ingress-v12-schema.ts",
    "REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT",
    "SCHEMA_PARENT"
  ],
  [
    "R_IDENTITY_REQUEST_ROLE",
    "R_SESSION_WEB_C_ASSET",
    "skeleton/runtime/src/platform/identity-ingress-crypto-v2.ts",
    "IdentityIngressRequestCryptoV2",
    "ROLE_CAPABILITY"
  ],
  [
    "R_SESSION_PARENT",
    "R_SESSION_WEB_C_ASSET",
    "skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts",
    "platform_sessions",
    "SCHEMA_PARENT"
  ],
  [
    "R_SKILL_CODEC",
    "R_SESSION_WEB_C_ASSET",
    "skeleton/runtime/src/platform/registry-agent-assets-v2.ts",
    "canonicalSkillVersionV2",
    "CODEC"
  ],
  [
    "R_TOOL_CODEC",
    "R_SESSION_WEB_C_ASSET",
    "skeleton/runtime/src/platform/registry-agent-assets-v2.ts",
    "canonicalToolManifestV2",
    "CODEC"
  ],
  [
    "R_WEB_BINDING_PARENT",
    "R_SESSION_WEB_C_ASSET",
    "skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts",
    "web_session_bindings",
    "SCHEMA_PARENT"
  ],
  [
    "R_WEB_CONVERSATION_PARENT",
    "R_SESSION_WEB_C_ASSET",
    "skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts",
    "web_conversations",
    "SCHEMA_PARENT"
  ],
  [
    "R_ASSERTION_PARENT",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts",
    "platform_actor_assertions",
    "SCHEMA_PARENT"
  ],
  [
    "R_ASSERTION_PARTITION",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts",
    "REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12",
    "ASSERTION_PARTITION"
  ],
  [
    "R_ASSET_OUTCOME",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12.ts",
    "RegistryAssetCommitOutcomeV12",
    "TYPE_CONTRACT"
  ],
  [
    "R_ASSET_RESULT",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12.ts",
    "RegistryAssetPublishResultV12",
    "TYPE_CONTRACT"
  ],
  [
    "R_AUDIT_PARENT",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts",
    "platform_actor_audit_events",
    "SCHEMA_PARENT"
  ],
  [
    "R_AUTH_REQUEST_ACCEPTOR",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12.ts",
    "RegistryAuthenticatedRequestAcceptorV12",
    "ROLE_CAPABILITY"
  ],
  [
    "R_AUTH_SERVICE_ACCEPTOR",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12.ts",
    "RegistryAuthenticatedServiceAcceptorV12",
    "ROLE_CAPABILITY"
  ],
  [
    "R_CONFIG_OUTCOME",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12.ts",
    "RegistryConfigurationCommitOutcomeV12",
    "TYPE_CONTRACT"
  ],
  [
    "R_CONFIG_RESULT",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12.ts",
    "RegistryConfigurationPublishResultV12",
    "TYPE_CONTRACT"
  ],
  [
    "R_HANDLE_ACCEPTOR",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12.ts",
    "RegistryVerifiedWriteHandleAcceptorV12",
    "ROLE_CAPABILITY"
  ],
  [
    "R_HANDLE_ISSUER",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12.ts",
    "RegistryWriteHandleIssuerV12",
    "ROLE_CAPABILITY"
  ],
  [
    "R_HANDLE_ISSUE_REQUEST",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12.ts",
    "RegistryWriteHandleIssueRequestV12",
    "TYPE_CONTRACT"
  ],
  [
    "R_INTEGRITY_PORT",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12.ts",
    "RegistryActorFactIntegrityPortV12",
    "ROLE_CAPABILITY"
  ],
  [
    "R_OPERATION_PARENT",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts",
    "web_registry_write_operations",
    "SCHEMA_PARENT"
  ],
  [
    "R_PREPARED_WRITE_RESULT",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12.ts",
    "RegistryPreparedWriteResultV12",
    "TYPE_CONTRACT"
  ],
  [
    "R_SESSION_GENESIS_PORT",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12.ts",
    "RegistrySessionGenesisPortV12",
    "ROLE_CAPABILITY"
  ],
  [
    "R_SESSION_REQUEST_ACCEPTOR",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12.ts",
    "RegistrySessionGenesisRequestAcceptorV12",
    "ROLE_CAPABILITY"
  ],
  [
    "R_SESSION_REQUEST_ISSUER",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12.ts",
    "RegistrySessionGenesisRequestIssuerV12",
    "ROLE_CAPABILITY"
  ],
  [
    "R_SESSION_RESULT",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12.ts",
    "RegistrySessionGenesisResultV12",
    "TYPE_CONTRACT"
  ],
  [
    "R_STORED_AGGREGATE_REOPEN_PORT",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12.ts",
    "RegistryStoredActorFactAggregateReopenPortV12",
    "ROLE_CAPABILITY"
  ],
  [
    "R_STORED_ASSET_FACT",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12.ts",
    "RegistryStoredAssetPublicationFactV12",
    "TYPE_CONTRACT"
  ],
  [
    "R_STORED_CONFIG_FACT",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12.ts",
    "RegistryStoredConfigurationPublicationFactV12",
    "TYPE_CONTRACT"
  ],
  [
    "R_STORED_FACT_PORT",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12.ts",
    "RegistryStoredActorFactIntegrityPortV12",
    "ROLE_CAPABILITY"
  ],
  [
    "R_WRITER_ERRORS",
    "R_ASSERTION_ACTION_OPERATION_AUDIT",
    "skeleton/runtime/src/platform/registry-admin-policy-v12.ts",
    "RegistryWriterErrorCodeV12",
    "TYPE_CONTRACT"
  ],
  [
    "R_OP_ASSET_READ",
    "R_OPERATIONS",
    "skeleton/runtime/src/platform/registry-agent-assets-v12-operations.ts",
    "RegistryAgentAssetResolverPortV12",
    "READER"
  ],
  [
    "R_OP_ASSET_REOPEN",
    "R_OPERATIONS",
    "skeleton/runtime/src/platform/registry-agent-assets-v12-operations.ts",
    "RegistryAgentAssetReopenPortV12",
    "REOPEN"
  ],
  [
    "R_OP_ASSET_WRITE",
    "R_OPERATIONS",
    "skeleton/runtime/src/platform/registry-agent-assets-v12-operations.ts",
    "RegistryAgentAssetWriterV12",
    "WRITER"
  ],
  [
    "R_OP_CONFIG_READ",
    "R_OPERATIONS",
    "skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.ts",
    "createRegistryAgentConfigurationOperationsV12",
    "READER"
  ],
  [
    "R_OP_CONFIG_REOPEN",
    "R_OPERATIONS",
    "skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.ts",
    "RegistryAgentConfigurationReopenPortV12",
    "REOPEN"
  ],
  [
    "R_OP_CONFIG_WRITE",
    "R_OPERATIONS",
    "skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.ts",
    "RegistryAgentConfigurationWriterV12",
    "WRITER"
  ],
  [
    "R_CROSS_ASSET_AUDIT",
    "R_OPERATIONS_CROSS_GUARDS",
    "skeleton/runtime/src/platform/registry-operations-cross-guards-v12-schema.ts",
    "platform_agent_asset_versions_actor_audit_exact",
    "CROSS_GUARD"
  ],
  [
    "R_CROSS_CONFIG_AUDIT",
    "R_OPERATIONS_CROSS_GUARDS",
    "skeleton/runtime/src/platform/registry-operations-cross-guards-v12-schema.ts",
    "platform_agent_config_versions_actor_audit_exact",
    "CROSS_GUARD"
  ],
  [
    "R_CROSS_CONFIG_CURRENT",
    "R_OPERATIONS_CROSS_GUARDS",
    "skeleton/runtime/src/platform/registry-operations-cross-guards-v12-schema.ts",
    "platform_agent_config_versions_publish_agent_current",
    "CROSS_GUARD"
  ],
  [
    "A_BINDING_CODEC",
    "A_LOCAL",
    "skeleton/runtime/src/deployment-binding-v4.ts",
    "CanonicalBindingV4",
    "CODEC"
  ],
  [
    "A_BINDING_SCHEMA",
    "A_LOCAL",
    "skeleton/runtime/src/deployment-binding-authority-v4-schema.ts",
    "A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT",
    "SCHEMA_PARENT"
  ],
  [
    "A_DATABASE_PORT",
    "A_LOCAL",
    "skeleton/runtime/src/deployment-binding-v4-authority.ts",
    "ALocalDatabasePublicationPortV1",
    "ROLE_CAPABILITY"
  ],
  [
    "A_FILE_PORT",
    "A_LOCAL",
    "skeleton/runtime/src/deployment-binding-file-v4.ts",
    "ALocalFilePublicationPortV1",
    "ROLE_CAPABILITY"
  ],
  [
    "A_REPAIR_PORT",
    "A_LOCAL",
    "skeleton/runtime/src/deployment-binding-repair-v4.ts",
    "ALocalRepairProvenancePortV1",
    "ROLE_CAPABILITY"
  ],
  [
    "TEMPORAL_CARRIER_B1_B2_B3",
    "TEMPORAL_CARRIER",
    "skeleton/runtime/src/platform/final-v12-unknown-commit-temporal-carrier.ts",
    "createFinalV12UnknownCommitTemporalCarrier",
    "TEMPORAL_CARRIER"
  ]
];
assert.deepEqual(manifest.FINAL_V12_ACTIVE_GROUP_DEFINITIONS, groupDefinitions);
assert.deepEqual(manifest.FINAL_V12_ACTIVE_EXECUTION_ORDER, executionOrder);
const owners = [
  ["platform/session-mutation-v12-schema.ts", "SESSION_MUTATION_V12_SCHEMA_OBJECTS"],
  ["platform/session-interaction-event-v12-schema.ts", "SESSION_INTERACTION_EVENT_V12_SCHEMA_OBJECTS"],
  ["platform/session-tree-navigation-v12-schema.ts", "SESSION_TREE_NAVIGATION_V12_SCHEMA_OBJECTS"],
  ["platform/session-route-v12-schema.ts", "SESSION_ROUTE_V12_SCHEMA_OBJECTS"],
  ["platform/session-lifecycle-v12-schema.ts", "SESSION_LIFECYCLE_V12_SCHEMA_OBJECTS"],
  ["platform/session-startup-v12-schema.ts", "SESSION_STARTUP_V12_SCHEMA_OBJECTS"],
  ["platform/session-workspace-v12-schema.ts", "SESSION_WORKSPACE_V12_SCHEMA_OBJECTS"],
  ["platform/session-retirement-v12-schema.ts", "SESSION_RETIREMENT_V12_SCHEMA_OBJECTS"],
  ["platform/session-authority-v12-cross-guards.ts", "SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS"],
  ["scope-command-authority-schema-v12.ts", "SCOPE_COMMAND_AUTHORITY_SCHEMA_V12_OBJECT_NAMES"],
  ["rotate-authority-schema-v12.ts", "ROTATE_AUTHORITY_SCHEMA_V12_OBJECT_NAMES"],
  ["scope-claim-recovery-authority-schema-v12.ts", "SCOPE_CLAIM_RECOVERY_AUTHORITY_SCHEMA_V12_OBJECT_NAMES"],
];
const additionalOwners = [
  ["IMPORTED_PSE", "platform/session-execution-v12-schema.ts", "SESSION_EXECUTION_V12_SCHEMA_OBJECTS"],
  ["IMPORTED_PROOF", "platform/session-proof-ledger-v12-schema.ts", "SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS"],
  ["IMPORTED_ORDINARY", "platform/ordinary-admin-mutation-purposes-v12-schema.ts", "ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS"],
  ["B1", "platform/session-genesis-v12.ts", "B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS"],
  ["B2_ASSERTION_CONSUMPTION", "platform/assertion-consumption-v12.ts", "ASSERTION_CONSUMPTION_V12_SCHEMA_OBJECTS"],
  ["B3", "platform/session-transcript-action-v12-schema.ts", "SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_OBJECTS"],
];
const apiOwners = [
  ["B3", "platform/session-transcript-action-v12-codec.ts"],
  ["B3", "platform/session-transcript-action-v12-operations.ts"],
  ["B3", "platform/session-effect-outbox-v12-operations.ts"],
  ["B3", "platform/session-runtime-producer-v12-bridge.ts"],
];
const definitions = [...owners.map(([path, exported]) => ["B0_SESSION_SOURCE_PARENTS", path, exported]), ...additionalOwners];
// Frozen predecessor objects are metadata inputs, never new Stage-4 owners or installers.
const upstreamDefinitions = [
  ["P_PROFILE", "platform/sandbox-profile-v1.ts", ["PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL", "PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS"]],
  ["P_MODEL", "platform/canonical-final-v12-model-profile.ts", ["PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL", "PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS"]],
  ["P_SERVICE", "platform/service-principal-namespace-v12-schema.ts", ["SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS"]],
  ["R_SESSION_WEB_C_ASSET", "platform/registry-agent-assets-v12-schema.ts", ["REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS"]],
  ["R_SESSION_WEB_C_ASSET", "platform/registry-configuration-c-v12-schema.ts", ["REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS"]],
  ["R_SESSION_WEB_C_ASSET", "platform/registry-identity-ingress-v12-schema.ts", ["REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS"]],
  ["R_ASSERTION_ACTION_OPERATION_AUDIT", "platform/registry-admin-policy-v12-schema.ts", ["REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS"]],
  ["R_OPERATIONS_CROSS_GUARDS", "platform/registry-operations-cross-guards-v12-schema.ts", ["REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS"]],
  ["A_LOCAL", "deployment-binding-authority-v4-schema.ts", ["A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT"]],
];
const upstreamApiOwners = [
  ["P_SERVICE", "platform/service-principal-seed-v1.ts"],
  ["R_SESSION_WEB_C_ASSET", "platform/registry-configuration-v2.ts"],
  ["R_SESSION_WEB_C_ASSET", "platform/identity-ingress-crypto-v2.ts"],
  ["R_SESSION_WEB_C_ASSET", "platform/registry-agent-assets-v2.ts"],
  ["R_ASSERTION_ACTION_OPERATION_AUDIT", "platform/registry-admin-policy-v12.ts"],
  ["R_OPERATIONS", "platform/registry-agent-assets-v12-operations.ts"],
  ["R_OPERATIONS", "platform/registry-agent-configuration-v12-operations.ts"],
  ["A_LOCAL", "deployment-binding-v4.ts"],
  ["A_LOCAL", "deployment-binding-v4-authority.ts"],
  ["A_LOCAL", "deployment-binding-file-v4.ts"],
  ["A_LOCAL", "deployment-binding-repair-v4.ts"],
  ["TEMPORAL_CARRIER", "platform/final-v12-unknown-commit-temporal-carrier.ts"],
];
const expandedGroups = new Set(definitions.map(([group]) => group));
const annexes = new Map(groupDefinitions);
const slotPrefix = group => group === "B0_SESSION_SOURCE_PARENTS" ? "B0" : group;
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const local = path => { assert.ok(path.startsWith(prefix)); return resolve(runtime, path.slice(prefix.length)); };
const owned = new Map();
for (const [group, path, exported] of definitions) {
  const module = await import(pathToFileURL(runtime + "/src/" + path).href);
  for (const object of module[exported]) {
    const name = typeof object === "string" ? object : object.name;
    assert.equal(owned.has(name), false, name);
    owned.set(name, { module_path: prefix + "src/" + path, group });
  }
}

for (const [group, path, exports] of upstreamDefinitions) {
  const module = await import(pathToFileURL(runtime + "/src/" + path).href);
  const declarations = exports.flatMap(key => Array.isArray(module[key]) ? module[key] : [module[key]]);
  for (const declaration of declarations) {
    const name = typeof declaration === "string"
      ? /^\s*CREATE (?:TABLE|TRIGGER|INDEX|VIEW) ([a-z_][a-z0-9_]*)\b/u.exec(declaration)?.[1]
      : declaration.name;
    assert.ok(name, "exact declared object name: " + path);
    assert.equal(owned.has(name), false, name);
    owned.set(name, { module_path: prefix + "src/" + path, group });
  }
}

// Preserve the checked-in read-only two-driver discovery algorithm. Add raw SQL and view
// projection observations only to this invocation, without modifying its historical source.
let discovery = readFileSync(repository + "/docs/research/.stage-04-commit-keys-inventory.mjs", "utf8");
const anchor = "objects: objects.map(({ type, name, tbl_name, sql }) => ({ type, name, table: tbl_name,";
assert.equal(discovery.split(anchor).length, 2);
discovery = discovery.replace(anchor, () => anchor + " sql, columns: type === 'table' || type === 'view' ? db.prepare('SELECT * FROM pragma_table_xinfo(?) ORDER BY cid').all(name).map(row => ({...row})) : [],");
const run = spawnSync(process.execPath, ["--import", "tsx", "--input-type=module", "-", runtime, "--cross-guards-draft"],
  { cwd: runtime, input: discovery, encoding: "utf8", maxBuffer: 24 * 1024 * 1024 });
assert.equal(run.status, 0, run.stderr);
const inventory = JSON.parse(run.stdout);
assert.deepEqual(inventory.outcomes[0].objects, inventory.outcomes[1].objects);
assert.deepEqual(inventory.outcomes[0].ledger, inventory.outcomes[1].ledger);
for (const result of inventory.outcomes) {
  assert.equal(result.rowChanges, 0);
  assert.deepEqual(result.missingEdges, []);
  assert.deepEqual(result.presentParentKeyGaps, []);
  assert.ok(result.statementPreparation.every(s => s.status === "COMPILED"));
}
const objects = new Map(inventory.outcomes[0].objects.map(o => [o.name, o]));
const ledger = new Map(inventory.outcomes[0].ledger.map(o => [o.table, o]));
const notApplicable = ["NOT_APPLICABLE"];
const records = semanticDefinitions.map(([slot_id,owner_group,module_path,owned_export_or_operation,record_kind]) => ({
  slot_id,owner_group,annex_id:annexes.get(owner_group),module_path,owned_export_or_operation,record_kind,
  projection_columns:notApplicable,parent_keys:notApplicable,constraint_signatures:notApplicable,
  codec_domain:"NOT_APPLICABLE",codec_version:"NOT_APPLICABLE",sql_statements:notApplicable,
}));
for (const [name, { module_path, group: primaryGroup }] of owned) {
  const object = objects.get(name); assert.ok(object, name);
  const group = module_path.endsWith("/registry-admin-policy-v12-schema.ts") &&
    ["platform_sessions", "web_session_bindings", "web_conversations"].includes(object.table)
    ? "R_SESSION_WEB_C_ASSET" : primaryGroup;
  const table = ledger.get(name);
  records.push({
    slot_id: slotPrefix(group) + "_PHYSICAL_" + name.toUpperCase(), owner_group: group,
    annex_id: annexes.get(group), module_path, owned_export_or_operation: name,
    record_kind: "PHYSICAL_" + object.type.toUpperCase(),
    projection_columns: object.columns.length ? object.columns.map(c => c.name) : notApplicable,
    parent_keys: table ? [JSON.stringify({ foreignKeys: table.foreignKeys, indexes: table.indexes })] : notApplicable,
    constraint_signatures: [JSON.stringify({ table: object.table, columns: object.columns, sql_sha256: object.sqlSha256 })],
    codec_domain: "NOT_APPLICABLE", codec_version: "v12", sql_statements: [object.sql],
  });
}
// Every public declaration and owner-private function has its literal source contract.
const contractPaths = new Map(definitions.map(([group,path]) => [prefix + "src/" + path,group]));
contractPaths.set(prefix + "src/scope-command-rotate-composition-schema-v12.ts", "B0_SESSION_SOURCE_PARENTS");
for (const [group,path] of [...apiOwners,...upstreamDefinitions,...upstreamApiOwners]) contractPaths.set(prefix + "src/" + path, group);
for (const [module_path, group] of contractPaths) {
  const source = ts.createSourceFile(module_path, readFileSync(local(module_path), "utf8"), ts.ScriptTarget.Latest, true);
  for (const declaration of source.statements) {
    if (!declaration.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)) {
      const privateDeclarations = ts.isFunctionDeclaration(declaration) && declaration.name && declaration.body ? [declaration]
        : ts.isVariableStatement(declaration) ? [...declaration.declarationList.declarations].filter(d=>d.initializer
          && (ts.isArrowFunction(d.initializer)||ts.isFunctionExpression(d.initializer))) : [];
      for(const privateDeclaration of privateDeclarations) {
        assert.ok(ts.isIdentifier(privateDeclaration.name),'private callable must have an explicit identifier');
        records.push({
          slot_id:slotPrefix(group) + "_PRIVATE_" + module_path.split("/").at(-1).replace(/[^a-zA-Z0-9]/gu,"_") + "_" + privateDeclaration.name.text,
          owner_group:group, annex_id:annexes.get(group), module_path,
          owned_export_or_operation:privateDeclaration.name.text, record_kind:"PRIVATE_PREDICATE",
          projection_columns:notApplicable, parent_keys:notApplicable,
          constraint_signatures:[privateDeclaration.getText(source)], codec_domain:"NOT_APPLICABLE",
          codec_version:"NOT_APPLICABLE", sql_statements:notApplicable,
        });
      }
      continue;
    }
    const variables = ts.isVariableStatement(declaration) ? declaration.declarationList.declarations : [declaration];
    for (const variable of variables) {
      if (!variable.name || !ts.isIdentifier(variable.name)) continue;
      const name = variable.name.text;
      let projection = notApplicable;
      if (ts.isTypeAliasDeclaration(declaration)) {
        const referenced = /Readonly<Record<typeof ([A-Za-z_][A-Za-z0-9_]*)\[number\],/u.exec(declaration.type.getText(source));
        if (referenced) {
          const arrayDeclaration = source.statements.filter(ts.isVariableStatement)
            .flatMap(s => [...s.declarationList.declarations])
            .find(d => ts.isIdentifier(d.name) && d.name.text === referenced[1]);
          assert.ok(arrayDeclaration?.initializer, "missing fixed projection: " + referenced[1]);
          let initializer = arrayDeclaration.initializer;
          if (ts.isAsExpression(initializer)) initializer = initializer.expression;
          assert.ok(ts.isArrayLiteralExpression(initializer), "projection must be a literal array");
          assert.ok(initializer.elements.every(ts.isStringLiteral), "projection columns must be literal strings");
          projection = initializer.elements.map(element => element.text);
          assert.ok(projection.length > 0 && new Set(projection).size === projection.length);
        }
      }
      let signature;
      if (ts.isVariableStatement(declaration)) signature = variable.getText(source);
      else if (ts.isFunctionDeclaration(declaration)) signature = declaration.getText(source);
      else signature = declaration.getText(source);
      records.push({
        slot_id: slotPrefix(group) + "_EXPORT_" + name, owner_group: group, annex_id: annexes.get(group),
        module_path, owned_export_or_operation: name, record_kind: group === "B0_SESSION_SOURCE_PARENTS" ? "SCHEMA_CONTRACT" : "OWNER_CONTRACT", projection_columns: projection,
        parent_keys: notApplicable, constraint_signatures: [signature],
        codec_domain: "NOT_APPLICABLE", codec_version: "NOT_APPLICABLE", sql_statements: notApplicable,
      });
      if (group !== "B0_SESSION_SOURCE_PARENTS" && ts.isInterfaceDeclaration(declaration)) {
        for (const member of declaration.members) {
          if (!(ts.isMethodSignature(member)||(ts.isPropertySignature(member)&&member.type&&ts.isFunctionTypeNode(member.type)))
            || !ts.isIdentifier(member.name)) continue;
          const method = member.name.text;
          records.push({
            slot_id: slotPrefix(group) + "_METHOD_" + name + "_" + method,
            owner_group: group, annex_id: annexes.get(group), module_path,
            owned_export_or_operation: name + "." + method, record_kind: "FIXED_METHOD_CONTRACT",
            projection_columns: notApplicable, parent_keys: notApplicable,
            constraint_signatures: [JSON.stringify({ interface:name, signature:member.getText(source) })],
            codec_domain: "NOT_APPLICABLE", codec_version: "NOT_APPLICABLE", sql_statements: notApplicable,
          });
        }
      }
    }
  }
}

// Correct the retained semantic slots using declarations and installed physical owners,
// never a label or a guessed digest domain. Public DTOs are not codecs.
const codecSlots = new Map([
  ["P_PROFILE_CODEC", ["agent-platform/sandbox-profile/v1", "v1"]],
  ["P_MODEL_CODEC", ["agent-platform/deployment-model-profile/v2", "v2"]],
  ["R_CONFIG_CODEC", ["agent-platform/resolved-agent-configuration/v2", "v2"]],
  ["R_TOOL_CODEC", ["agent-platform/tool-manifest/v2", "v2"]],
  ["R_SKILL_CODEC", ["agent-platform/skill-version/v2", "v2"]],
]);
for (const record of records) {
  if (record.record_kind.startsWith("PHYSICAL_") ||
      ["SCHEMA_CONTRACT","OWNER_CONTRACT","FIXED_METHOD_CONTRACT","PRIVATE_PREDICATE"].includes(record.record_kind)) continue;
  const sourceText = readFileSync(local(record.module_path), "utf8");
  const tree = ts.createSourceFile(record.module_path, sourceText, ts.ScriptTarget.Latest, true);
  const declarations = tree.statements.flatMap(statement =>
    ts.isVariableStatement(statement) ? [...statement.declarationList.declarations] : [statement]);
  const declaration = declarations.find(d => d.name && ts.isIdentifier(d.name) && d.name.text === record.owned_export_or_operation);
  const physical = records.filter(p => p.record_kind.startsWith("PHYSICAL_") && p.module_path === record.module_path &&
    (p.owned_export_or_operation === record.owned_export_or_operation ||
      (record.record_kind === "SCHEMA_PARENT" && record.owned_export_or_operation.endsWith("_SCHEMA_FRAGMENT"))));
  if (physical.length) {
    record.projection_columns = [...new Set(physical.flatMap(p=>p.projection_columns).filter(v=>v!=="NOT_APPLICABLE"))];
    if (!record.projection_columns.length) record.projection_columns = notApplicable;
    record.parent_keys = physical.flatMap(p=>p.parent_keys).filter(v=>v!=="NOT_APPLICABLE");
    if (!record.parent_keys.length) record.parent_keys = notApplicable;
    record.constraint_signatures = physical.flatMap(p=>p.constraint_signatures);
    record.sql_statements = physical.flatMap(p=>p.sql_statements);
  } else {
    assert.ok(declaration, "missing semantic declaration: " + record.slot_id);
    record.projection_columns = notApplicable;
    record.parent_keys = notApplicable;
    record.constraint_signatures = [declaration.getText(tree)];
    record.sql_statements = notApplicable;
  }
  const codec = codecSlots.get(record.slot_id);
  if (codec) {
    const literals = [];
    const visit = node => { if (ts.isStringLiteral(node)) literals.push(node.text); ts.forEachChild(node,visit); };
    visit(tree);
    assert.ok(literals.includes(codec[0]), "digest domain missing from literal owner: " + record.slot_id);
    record.codec_domain = codec[0] + "\0";
    record.codec_version = codec[1];
  } else {
    record.codec_domain = "NOT_APPLICABLE";
    record.codec_version = record.slot_id === "A_BINDING_CODEC" ? "v4" : "NOT_APPLICABLE";
    if (record.record_kind === "CODEC" && record.slot_id !== "A_BINDING_CODEC") record.record_kind = "TYPE_CONTRACT";
  }
}
const order = new Map(groupDefinitions.map(([g], i) => [g, i]));
const rawSourcePins = new Map();
const completed = records.map(record => {
  const source = readFileSync(local(record.module_path), "utf8");
  const tree = ts.createSourceFile(record.module_path, source, ts.ScriptTarget.Latest, true);
  const inputs = tree.statements.flatMap(s => (ts.isImportDeclaration(s) || ts.isExportDeclaration(s)) && s.moduleSpecifier && ts.isStringLiteral(s.moduleSpecifier)
    && s.moduleSpecifier.text.startsWith(".") ? [prefix + relative(runtime, resolve(dirname(local(record.module_path)), s.moduleSpecifier.text)).split("\\").join("/")] : []);
  const source_closure = [...new Set([record.module_path, ...inputs])].map(module_path => {
    const source_sha256 = sha(readFileSync(local(module_path))); rawSourcePins.set(module_path, source_sha256); return { module_path, source_sha256 };
  });
  assert.ok(owned.get(record.owned_export_or_operation)?.module_path === record.module_path
    || (record.record_kind === "FIXED_METHOD_CONTRACT"
      ? source.includes(JSON.parse(record.constraint_signatures[0]).signature)
      : source.includes(record.owned_export_or_operation)), record.slot_id);
  const { slot_id, owner_group, annex_id, module_path, owned_export_or_operation, record_kind,
    projection_columns, parent_keys, constraint_signatures, codec_domain, codec_version, sql_statements } = record;
  const payload = { slot_id, owner_group, annex_id, module_path, owned_export_or_operation, record_kind,
    projection_columns, parent_keys, constraint_signatures, codec_domain, codec_version, sql_statements, source_closure };
  const source_sha256 = source_closure[0].source_sha256, owned_payload_sha256 = sha(JSON.stringify(payload)), root_sha256 = "";
  return { ...payload, source_sha256, owned_payload_sha256, root_sha256,
    record_digest: sha(JSON.stringify({ owned_payload_sha256, source_sha256, source_closure, root_sha256 })) };
}).sort((a,b) => order.get(a.owner_group) - order.get(b.owner_group) || (a.slot_id < b.slot_id ? -1 : a.slot_id > b.slot_id ? 1 : 0));
assert.equal(new Set(completed.map(p => p.slot_id)).size, completed.length);
for (const [path, hash] of rawSourcePins) assert.equal(sha(readFileSync(local(path))), hash, path);

// Keep the existing public shape; root remains the explicitly empty Stage-4 placeholder.
// Complete local manifest only. Global classifier/root closure remains in Stages 5/6.
const prior = readFileSync(manifestPath, "utf8");
const priorTree = ts.createSourceFile(manifestPath, prior, ts.ScriptTarget.Latest, true);
const observedInterfaces = priorTree.statements.filter(s => ts.isInterfaceDeclaration(s)
  && ["FinalV12SourceClosureEntry", "FinalV12ActivePosition"].includes(s.name.text)).map(s => s.getText(priorTree)).join("\n");
const interfaces = `export interface FinalV12SourceClosureEntry {
  readonly module_path: string;
  readonly source_sha256: string;
}
export interface FinalV12ActivePosition {
  readonly slot_id: string;
  readonly owner_group: string;
  readonly annex_id: string;
  readonly module_path: string;
  readonly owned_export_or_operation: string;
  readonly record_kind: string;
  readonly projection_columns: readonly string[];
  readonly parent_keys: readonly string[];
  readonly constraint_signatures: readonly string[];
  readonly codec_domain: string;
  readonly codec_version: string;
  readonly sql_statements: readonly string[];
  readonly source_closure: readonly FinalV12SourceClosureEntry[];
  readonly source_sha256: string;
  readonly owned_payload_sha256: string;
  readonly root_sha256: "";
  readonly record_digest: string;
}`;
assert.equal(observedInterfaces, interfaces, "manifest interface drift");
const output = `/** Stage-4 local physical/owner manifest. No global classifier, publisher or Stage-6 root credit. */
export const FINAL_V12_ACTIVE_GROUP_DEFINITIONS = Object.freeze(${JSON.stringify(groupDefinitions, null, 2)} as const);
${interfaces}
const literalPositions: readonly FinalV12ActivePosition[] = ${JSON.stringify(completed, null, 2)};
export const FINAL_V12_ACTIVE_POSITIONS: readonly FinalV12ActivePosition[] = Object.freeze(literalPositions.map(p => Object.freeze({
  ...p, projection_columns:Object.freeze([...p.projection_columns]), parent_keys:Object.freeze([...p.parent_keys]),
  constraint_signatures:Object.freeze([...p.constraint_signatures]), sql_statements:Object.freeze([...p.sql_statements]),
  source_closure:Object.freeze(p.source_closure.map(s=>Object.freeze({...s}))),
})));
export const FINAL_V12_ACTIVE_POSITION_COUNT = ${completed.length};
export const FINAL_V12_ACTIVE_GROUPS = Object.freeze(FINAL_V12_ACTIVE_GROUP_DEFINITIONS.map(([group, annex]) =>
  Object.freeze([group, annex, FINAL_V12_ACTIVE_POSITIONS.filter(p=>p.owner_group===group).length] as const)));
export const FINAL_V12_ACTIVE_EXECUTION_ORDER = Object.freeze(${JSON.stringify(executionOrder)} as const);
`;
const patch = "*** Begin Patch\n*** Update File: " + manifestPath + "\n@@\n" + prior.trimEnd().split("\n").map(l=>"-"+l).join("\n") + "\n" + output.trimEnd().split("\n").map(l=>"+"+l).join("\n") + "\n*** End Patch\n";
const verify = candidate => { if (candidate !== output) throw new Error("literal generation drift"); };
const encoded = JSON.stringify(completed, null, 2);
const changedRecords = (change) => {
  const candidate = structuredClone(completed);
  change(candidate);
  return output.replace(encoded, () => JSON.stringify(candidate, null, 2));
};
const negativeControls = [
  ["missing semantic slot", r => r.splice(r.findIndex(p => p.slot_id === "P_PROFILE_CODEC"), 1)],
  ["missing private predicate", r => r.splice(r.findIndex(p => p.record_kind === "PRIVATE_PREDICATE"), 1)],
  ["record order drift", r => r.reverse()],
  ["stale source hash", r => { r[0].source_sha256 = "0".repeat(64); }],
  ["omitted source input", r => { r.find(p => p.source_closure.length > 1).source_closure.pop(); }],
  ["premature root", r => { r[0].root_sha256 = "0".repeat(64); }],
];
for (const [name, change] of negativeControls) assert.throws(() => verify(changedRecords(change)), { message:"literal generation drift" }, name);
if (checkOnly) {
  verify(prior);
} else {
  const applied = spawnSync("apply_patch", [], { input:patch, encoding:"utf8", maxBuffer:4*1024*1024 });
  assert.equal(applied.status, 0, applied.stderr);
}
console.log(JSON.stringify({ positions:completed.length, physicalObjects:owned.size, schemaContracts:completed.filter(p=>p.record_kind==="SCHEMA_CONTRACT").length,
  ownerContracts:completed.filter(p=>p.record_kind==="OWNER_CONTRACT").length, fixedMethods:completed.filter(p=>p.record_kind==="FIXED_METHOD_CONTRACT").length,
  groupCounts:groupDefinitions.map(([g])=>[g,completed.filter(p=>p.owner_group===g).length]),
  bytes:Buffer.byteLength(output), sha256:sha(output), checkOnly, negativeControls:negativeControls.map(([name])=>name),
  status:"COMPLETE LOCAL MANIFEST CANDIDATE; ANNEX REVIEW AND FORMAL IMPLEMENTATION GATES REMAIN" }, null, 2));
