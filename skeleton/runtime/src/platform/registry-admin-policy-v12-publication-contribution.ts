/**
 * Markerless final-v12 Registry publication contribution.
 *
 * This module freezes the seven already-owned schema fragments and their
 * complete structural postimage. It owns no database path, connection,
 * transaction, seed, component marker, publication state classifier, or
 * compatibility surface.
 */
import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import {
  CONTROL_PLANE_PUBLICATION_CATALOG_V12_FRAGMENT,
  CONTROL_PLANE_PUBLICATION_CATALOG_V12_OBJECTS,
} from "./control-plane-publication-catalog-v12.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import {
  assertRegistryAdminPolicyV12Schema,
  REGISTRY_ADMIN_POLICY_V12_SCHEMA_FRAGMENT,
  REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS,
} from "./registry-admin-policy-v12-schema.ts";
import {
  assertRegistryAgentAssetsV12Schema,
  REGISTRY_AGENT_ASSETS_V12_SCHEMA_FRAGMENT,
  REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS,
} from "./registry-agent-assets-v12-schema.ts";
import {
  assertRegistryConfigurationCV12Schema,
  REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT,
  REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS,
} from "./registry-configuration-c-v12-schema.ts";
import {
  assertRegistryIdentityIngressV12Schema,
  REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT,
  REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS,
} from "./registry-identity-ingress-v12-schema.ts";
import {
  assertRegistryOperationsCrossGuardsV12Schema,
  REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_FRAGMENT,
  REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS,
} from "./registry-operations-cross-guards-v12-schema.ts";
import {
  assertServicePrincipalNamespaceV12Schema,
  SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_FRAGMENT,
  SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS,
} from "./service-principal-namespace-v12-schema.ts";

export interface RegistryAdminPolicyV12PublicationSchemaObject {
  readonly type: "table" | "index" | "trigger" | "view";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

export class RegistryAdminPolicyV12PublicationContributionError extends Error {
  constructor(message: string, options: ErrorOptions = {}) {
    super(message, options);
    this.name = "RegistryAdminPolicyV12PublicationContributionError";
  }
}

const PARENT_FRAGMENTS: readonly PublicationFragment[] = Object.freeze([
  CONTROL_PLANE_PUBLICATION_CATALOG_V12_FRAGMENT,
  SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_FRAGMENT,
  REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT,
  REGISTRY_ADMIN_POLICY_V12_SCHEMA_FRAGMENT,
  REGISTRY_AGENT_ASSETS_V12_SCHEMA_FRAGMENT,
  REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT,
]);

/** Exact dependency order. The cross-owner guards are necessarily last. */
export const REGISTRY_ADMIN_POLICY_V12_PUBLICATION_FRAGMENTS:
  readonly PublicationFragment[] = Object.freeze([
    ...PARENT_FRAGMENTS,
    REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_FRAGMENT,
  ]);

/** Exact installation-order contribution: 28 tables, one index, 113 triggers. */
export const REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS:
  readonly RegistryAdminPolicyV12PublicationSchemaObject[] = Object.freeze([
    ...CONTROL_PLANE_PUBLICATION_CATALOG_V12_OBJECTS,
    ...SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS,
    ...REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS,
    ...REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS,
    ...REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS,
    ...REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS,
    ...REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS,
  ]);

interface ImpliedAutoindex {
  readonly name: string;
  readonly table: string;
}

function impliedAutoindex(name: string, table: string): ImpliedAutoindex {
  return Object.freeze({ name, table });
}

/*
 * SQL-null sqlite_schema rows implied by the exact table declarations. They
 * are separate from the 142 explicit objects and cannot be authorized by an
 * object-count-only check.
 */
const IMPLIED_AUTOINDEXES: readonly ImpliedAutoindex[] = Object.freeze([
  impliedAutoindex("sqlite_autoindex_platform_actor_assertions_2", "platform_actor_assertions"),
  impliedAutoindex("sqlite_autoindex_platform_actor_audit_events_2", "platform_actor_audit_events"),
  impliedAutoindex("sqlite_autoindex_platform_actor_audit_events_3", "platform_actor_audit_events"),
  impliedAutoindex("sqlite_autoindex_platform_actor_identities_2", "platform_actor_identities"),
  impliedAutoindex("sqlite_autoindex_platform_agent_admin_action_grant_revisions_2", "platform_agent_admin_action_grant_revisions"),
  impliedAutoindex("sqlite_autoindex_platform_agent_admin_action_grant_revisions_3", "platform_agent_admin_action_grant_revisions"),
  impliedAutoindex("sqlite_autoindex_platform_agent_admin_action_grant_revisions_4", "platform_agent_admin_action_grant_revisions"),
  impliedAutoindex("sqlite_autoindex_platform_agent_asset_versions_2", "platform_agent_asset_versions"),
  impliedAutoindex("sqlite_autoindex_platform_agent_asset_versions_3", "platform_agent_asset_versions"),
  impliedAutoindex("sqlite_autoindex_platform_agent_asset_versions_4", "platform_agent_asset_versions"),
  impliedAutoindex("sqlite_autoindex_platform_agent_asset_versions_5", "platform_agent_asset_versions"),
  impliedAutoindex("sqlite_autoindex_platform_agent_asset_versions_6", "platform_agent_asset_versions"),
  impliedAutoindex("sqlite_autoindex_platform_agent_config_asset_refs_2", "platform_agent_config_asset_refs"),
  impliedAutoindex("sqlite_autoindex_platform_agent_config_versions_2", "platform_agent_config_versions"),
  impliedAutoindex("sqlite_autoindex_platform_agent_config_versions_3", "platform_agent_config_versions"),
  impliedAutoindex("sqlite_autoindex_platform_agents_2", "platform_agents"),
  impliedAutoindex("sqlite_autoindex_platform_agents_3", "platform_agents"),
  impliedAutoindex("sqlite_autoindex_platform_org_admin_action_grant_revisions_2", "platform_org_admin_action_grant_revisions"),
  impliedAutoindex("sqlite_autoindex_platform_org_admin_action_grant_revisions_3", "platform_org_admin_action_grant_revisions"),
  impliedAutoindex("sqlite_autoindex_platform_org_admin_action_grant_revisions_4", "platform_org_admin_action_grant_revisions"),
  impliedAutoindex("sqlite_autoindex_platform_sessions_2", "platform_sessions"),
  impliedAutoindex("sqlite_autoindex_platform_skill_version_files_2", "platform_skill_version_files"),
  impliedAutoindex("sqlite_autoindex_web_application_installations_2", "web_application_installations"),
  impliedAutoindex("sqlite_autoindex_web_auth_sessions_2", "web_auth_sessions"),
  impliedAutoindex("sqlite_autoindex_web_auth_sessions_3", "web_auth_sessions"),
  impliedAutoindex("sqlite_autoindex_web_auth_sessions_4", "web_auth_sessions"),
  impliedAutoindex("sqlite_autoindex_web_conversation_agent_revisions_2", "web_conversation_agent_revisions"),
  impliedAutoindex("sqlite_autoindex_web_conversation_agent_revisions_3", "web_conversation_agent_revisions"),
  impliedAutoindex("sqlite_autoindex_web_conversation_agent_revisions_4", "web_conversation_agent_revisions"),
  impliedAutoindex("sqlite_autoindex_web_conversation_revisions_2", "web_conversation_revisions"),
  impliedAutoindex("sqlite_autoindex_web_conversation_revisions_3", "web_conversation_revisions"),
  impliedAutoindex("sqlite_autoindex_web_conversation_revisions_4", "web_conversation_revisions"),
  impliedAutoindex("sqlite_autoindex_web_interaction_action_grant_revisions_2", "web_interaction_action_grant_revisions"),
  impliedAutoindex("sqlite_autoindex_web_interaction_action_grant_revisions_3", "web_interaction_action_grant_revisions"),
  impliedAutoindex("sqlite_autoindex_web_interaction_action_grant_revisions_4", "web_interaction_action_grant_revisions"),
  impliedAutoindex("sqlite_autoindex_web_registry_write_operations_10", "web_registry_write_operations"),
  impliedAutoindex("sqlite_autoindex_web_registry_write_operations_11", "web_registry_write_operations"),
  impliedAutoindex("sqlite_autoindex_web_registry_write_operations_12", "web_registry_write_operations"),
  impliedAutoindex("sqlite_autoindex_web_registry_write_operations_2", "web_registry_write_operations"),
  impliedAutoindex("sqlite_autoindex_web_registry_write_operations_3", "web_registry_write_operations"),
  impliedAutoindex("sqlite_autoindex_web_registry_write_operations_4", "web_registry_write_operations"),
  impliedAutoindex("sqlite_autoindex_web_registry_write_operations_5", "web_registry_write_operations"),
  impliedAutoindex("sqlite_autoindex_web_registry_write_operations_6", "web_registry_write_operations"),
  impliedAutoindex("sqlite_autoindex_web_registry_write_operations_7", "web_registry_write_operations"),
  impliedAutoindex("sqlite_autoindex_web_registry_write_operations_8", "web_registry_write_operations"),
  impliedAutoindex("sqlite_autoindex_web_registry_write_operations_9", "web_registry_write_operations"),
  impliedAutoindex("sqlite_autoindex_web_session_bindings_2", "web_session_bindings"),
]);

interface ExplicitSchemaRow {
  readonly type: unknown;
  readonly name: unknown;
  readonly tbl_name: unknown;
  readonly sql: unknown;
}

interface ImplicitSchemaRow {
  readonly type: unknown;
  readonly name: unknown;
  readonly tbl_name: unknown;
  readonly sql: unknown;
}

const EXPLICIT_SCHEMA_SQL = `SELECT type, name, tbl_name, sql
FROM main.sqlite_schema
WHERE sql IS NOT NULL
ORDER BY type COLLATE BINARY, name COLLATE BINARY`;

const IMPLICIT_SCHEMA_SQL = `SELECT type, name, tbl_name, sql
FROM main.sqlite_schema
WHERE sql IS NULL
ORDER BY type COLLATE BINARY, name COLLATE BINARY`;

const TEMP_SCHEMA_SQL = `SELECT type, name, tbl_name, sql
FROM temp.sqlite_schema
ORDER BY type COLLATE BINARY, name COLLATE BINARY
LIMIT 1`;

const DATABASE_LIST_SQL =
  "SELECT seq, name, file FROM main.pragma_database_list() ORDER BY seq";

function binaryCompare(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function asciiNoCase(value: string): string {
  let folded = "";
  for (const character of value) {
    const code = character.charCodeAt(0);
    folded += code >= 0x41 && code <= 0x5a
      ? String.fromCharCode(code + 0x20)
      : character;
  }
  return folded;
}

const SORTED_EXPLICIT_OBJECTS = Object.freeze(
  [...REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS].sort(
    (left, right) =>
      binaryCompare(left.type, right.type) || binaryCompare(left.name, right.name),
  ),
);

function assertCompileTimeContribution(): void {
  if (
    REGISTRY_ADMIN_POLICY_V12_PUBLICATION_FRAGMENTS.length !== 7 ||
    REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS.length !== 142 ||
    IMPLIED_AUTOINDEXES.length !== 47
  ) {
    throw new Error("Registry publication contribution cardinality is not exact");
  }
  const explicitNames = new Set<string>();
  const namespaceNames = new Set<string>();
  for (const object of REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS) {
    if (!Object.isFrozen(object)) {
      throw new Error(`Registry publication object is mutable: ${object.name}`);
    }
    if (explicitNames.has(object.name)) {
      throw new Error(`duplicate Registry publication object: ${object.name}`);
    }
    explicitNames.add(object.name);
    const folded = asciiNoCase(object.name);
    if (namespaceNames.has(folded)) {
      throw new Error(`Registry publication NOCASE collision: ${object.name}`);
    }
    namespaceNames.add(folded);
  }
  for (const index of IMPLIED_AUTOINDEXES) {
    const folded = asciiNoCase(index.name);
    if (namespaceNames.has(folded)) {
      throw new Error(`Registry publication NOCASE collision: ${index.name}`);
    }
    namespaceNames.add(folded);
  }
}

assertCompileTimeContribution();

function assertInstalledParentGraph(read: PublicationReadSql): void {
  assertServicePrincipalNamespaceV12Schema(read);
  assertRegistryIdentityIngressV12Schema(read);
  assertRegistryAdminPolicyV12Schema(read);
  assertRegistryAgentAssetsV12Schema(read);
  assertRegistryConfigurationCV12Schema(read);
}

/**
 * Install the exact contribution through the caller's scoped mutation facade.
 * Local owner assertions run before peer-owned cross guards attach to the
 * asset/configuration tables. The caller remains the sole transaction owner.
 */
export function installRegistryAdminPolicyV12PublicationContribution(
  sql: PublicationMutationSql,
): void {
  for (const fragment of PARENT_FRAGMENTS) fragment.install(sql);
  assertInstalledParentGraph(sql);
  REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_FRAGMENT.install(sql);
  assertRegistryOperationsCrossGuardsV12Schema(sql);
}

function fail(message: string, cause?: unknown): never {
  throw new RegistryAdminPolicyV12PublicationContributionError(
    message,
    cause === undefined ? {} : { cause },
  );
}

function requireExplicitRow(
  row: ExplicitSchemaRow | undefined,
  ordinal: number,
): asserts row is {
  readonly type: string;
  readonly name: string;
  readonly tbl_name: string;
  readonly sql: string;
} {
  if (
    row === undefined || typeof row.type !== "string" ||
    typeof row.name !== "string" || typeof row.tbl_name !== "string" ||
    typeof row.sql !== "string"
  ) {
    fail(`explicit sqlite_schema row ${ordinal} has a non-TEXT representation`);
  }
}

function assertExplicitObjects(read: PublicationReadSql): readonly string[] {
  const rows = read.queryAll<ExplicitSchemaRow>(EXPLICIT_SCHEMA_SQL);
  if (rows.length !== SORTED_EXPLICIT_OBJECTS.length) {
    fail(
      `explicit sqlite_schema cardinality is ${rows.length}, expected ${SORTED_EXPLICIT_OBJECTS.length}`,
    );
  }
  const names: string[] = [];
  for (let index = 0; index < SORTED_EXPLICIT_OBJECTS.length; index += 1) {
    const row = rows[index];
    const expected = SORTED_EXPLICIT_OBJECTS[index]!;
    requireExplicitRow(row, index);
    let normalized: string;
    try {
      normalized = normalizeSqlStructure(row.sql);
    } catch (cause) {
      fail(`explicit schema SQL is not structurally readable: ${row.name}`, cause);
    }
    if (
      row.type !== expected.type || row.name !== expected.name ||
      row.tbl_name !== expected.table ||
      normalized !== normalizeSqlStructure(expected.sql)
    ) {
      fail(`explicit schema object differs from the exact contribution: ${expected.name}`);
    }
    names.push(row.name);
  }
  return Object.freeze(names);
}

function requireImplicitRow(
  row: ImplicitSchemaRow | undefined,
  ordinal: number,
): asserts row is {
  readonly type: string;
  readonly name: string;
  readonly tbl_name: string;
  readonly sql: null;
} {
  if (
    row === undefined || typeof row.type !== "string" ||
    typeof row.name !== "string" || typeof row.tbl_name !== "string" ||
    row.sql !== null
  ) {
    fail(`implicit sqlite_schema row ${ordinal} has an invalid representation`);
  }
}

function assertImpliedAutoindexes(read: PublicationReadSql): readonly string[] {
  const rows = read.queryAll<ImplicitSchemaRow>(IMPLICIT_SCHEMA_SQL);
  if (rows.length !== IMPLIED_AUTOINDEXES.length) {
    fail(
      `implicit sqlite_schema cardinality is ${rows.length}, expected ${IMPLIED_AUTOINDEXES.length}`,
    );
  }
  const names: string[] = [];
  for (let index = 0; index < IMPLIED_AUTOINDEXES.length; index += 1) {
    const row = rows[index];
    const expected = IMPLIED_AUTOINDEXES[index]!;
    requireImplicitRow(row, index);
    if (
      row.type !== "index" || row.name !== expected.name ||
      row.tbl_name !== expected.table
    ) {
      fail(`implied autoindex differs from the exact contribution: ${expected.name}`);
    }
    names.push(row.name);
  }
  return Object.freeze(names);
}

function assertNoCaseNamespace(names: readonly string[]): void {
  const foldedNames = new Set<string>();
  for (const name of names) {
    const folded = asciiNoCase(name);
    if (foldedNames.has(folded)) {
      fail(`sqlite_schema contains a NOCASE namespace collision: ${name}`);
    }
    foldedNames.add(folded);
  }
  if (foldedNames.size !== 189) {
    fail(`sqlite_schema NOCASE namespace has ${foldedNames.size} names, expected 189`);
  }
}

function assertNamespaceClosure(read: PublicationReadSql): void {
  if (read.queryOne<ExplicitSchemaRow>(TEMP_SCHEMA_SQL) !== undefined) {
    fail("TEMP schema is not empty");
  }
  const databases = read.queryAll<{
    readonly seq: unknown;
    readonly name: unknown;
    readonly file: unknown;
  }>(DATABASE_LIST_SQL);
  if (
    databases.length !== 2 || databases[0]?.name !== "main" ||
    databases[1]?.name !== "temp" ||
    typeof databases[0].file !== "string" || databases[1].file !== ""
  ) {
    fail("Registry publication contribution requires exactly main and empty temp namespaces");
  }
}

/**
 * Assert the committed structural postimage of this contribution. This is not
 * a component-marker, seed, semantic-business-row, or publication-completion
 * assertion; those facts belong to the eventual whole-control-plane owner.
 */
export function assertRegistryAdminPolicyV12GlobalSchemaContribution(
  read: PublicationReadSql,
): void {
  const explicitNames = assertExplicitObjects(read);
  const implicitNames = assertImpliedAutoindexes(read);
  assertNoCaseNamespace([...explicitNames, ...implicitNames]);
  assertNamespaceClosure(read);
}
