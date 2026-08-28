/**
 * Markerless fresh-v12 Registry configuration-C replacement fragment.
 *
 * This fragment replaces the two pre-Decision-#45 configuration tables. It
 * owns only child-first reference construction, parent-last completeness, the
 * exact C parent key, creator scope, and local history closure. It deliberately
 * does not derive the resolved-bundle digest, move an Agent current pointer,
 * require an audit row, publish a marker, or assert the global manifest.
 */
import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import {
  bareSha256CheckSql,
  boundedJsonSqliteTextBytesCheckSql,
  boundedSqliteTextBytesCheckSql,
  registryV7PlatformIdCheckSql,
} from "./registry-v7-schema-primitives.ts";

export interface RegistryConfigurationCV12SchemaObject {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

interface RegistryConfigurationCV12TableObject
  extends RegistryConfigurationCV12SchemaObject {
  readonly type: "table";
}

interface RegistryConfigurationCV12TriggerObject
  extends RegistryConfigurationCV12SchemaObject {
  readonly type: "trigger";
}

function schemaObject<
  const Type extends RegistryConfigurationCV12SchemaObject["type"],
>(
  type: Type,
  name: string,
  table: string,
  sql: string,
): Readonly<RegistryConfigurationCV12SchemaObject & { readonly type: Type }> {
  return Object.freeze({ type, name, table, sql });
}

const CONFIGURATION_TABLE = "platform_agent_config_versions";
const REFERENCE_TABLE = "platform_agent_config_asset_refs";
const MAX_REFERENCES_PER_KIND = 128;

const REFERENCE_TABLE_OBJECT = schemaObject(
  "table",
  REFERENCE_TABLE,
  REFERENCE_TABLE,
  `CREATE TABLE platform_agent_config_asset_refs (
  org_id TEXT COLLATE BINARY NOT NULL CHECK ${boundedSqliteTextBytesCheckSql("org_id", 1, 1024)},
  agent_id TEXT COLLATE BINARY NOT NULL,
  config_version INTEGER NOT NULL CHECK (config_version > 0),
  asset_kind TEXT COLLATE BINARY NOT NULL CHECK (
    asset_kind IN ('TOOL_MANIFEST', 'SKILL')
  ),
  asset_ordinal INTEGER NOT NULL CHECK (
    asset_ordinal BETWEEN 0 AND ${MAX_REFERENCES_PER_KIND - 1}
  ),
  asset_version_id TEXT COLLATE BINARY NOT NULL,
  asset_digest TEXT COLLATE BINARY NOT NULL,
  PRIMARY KEY (org_id, agent_id, config_version, asset_kind, asset_ordinal),
  UNIQUE (org_id, agent_id, config_version, asset_kind, asset_version_id),
  FOREIGN KEY (org_id, agent_id, config_version)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, asset_version_id, asset_kind, asset_digest)
    REFERENCES platform_agent_asset_versions(
      org_id, agent_id, asset_version_id, asset_kind, asset_digest
    )
) STRICT, WITHOUT ROWID`,
);

const CONFIGURATION_TABLE_OBJECT = schemaObject(
  "table",
  CONFIGURATION_TABLE,
  CONFIGURATION_TABLE,
  `CREATE TABLE platform_agent_config_versions (
  org_id TEXT COLLATE BINARY NOT NULL CHECK ${boundedSqliteTextBytesCheckSql("org_id", 1, 1024)},
  agent_id TEXT COLLATE BINARY NOT NULL CHECK ${registryV7PlatformIdCheckSql("agent_id", "agent")},
  config_version INTEGER NOT NULL CHECK (config_version > 0),
  schema_version INTEGER NOT NULL CHECK (schema_version = 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK ${bareSha256CheckSql("configuration_digest")},
  configuration_json TEXT COLLATE BINARY NOT NULL CHECK ${boundedJsonSqliteTextBytesCheckSql("configuration_json", 1, 1_048_576)},
  tool_manifest_ref_count INTEGER NOT NULL CHECK (
    tool_manifest_ref_count BETWEEN 0 AND ${MAX_REFERENCES_PER_KIND}
  ),
  skill_ref_count INTEGER NOT NULL CHECK (
    skill_ref_count BETWEEN 0 AND ${MAX_REFERENCES_PER_KIND}
  ),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK ${bareSha256CheckSql("resolved_bundle_digest")},
  created_by_actor_id TEXT COLLATE BINARY NOT NULL CHECK ${registryV7PlatformIdCheckSql("created_by_actor_id", "actor")},
  created_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL CHECK ${registryV7PlatformIdCheckSql("created_by_actor_assertion_id", "assertion")},
  created_trace_id TEXT COLLATE BINARY NOT NULL CHECK ${registryV7PlatformIdCheckSql("created_trace_id", "trace")},
  created_at_ms INTEGER NOT NULL,
  PRIMARY KEY (org_id, agent_id, config_version),
  UNIQUE (created_by_actor_assertion_id),
  UNIQUE (
    org_id, agent_id, config_version,
    configuration_digest, resolved_bundle_digest
  ),
  FOREIGN KEY (org_id, agent_id)
    REFERENCES platform_agents(org_id, agent_id),
  FOREIGN KEY (created_by_actor_assertion_id)
    REFERENCES platform_actor_assertions(assertion_id)
    DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID`,
);

const REFERENCE_NO_REPLACE = schemaObject(
  "trigger",
  "platform_agent_config_asset_refs_no_replace",
  REFERENCE_TABLE,
  `CREATE TRIGGER platform_agent_config_asset_refs_no_replace
BEFORE INSERT ON platform_agent_config_asset_refs
WHEN EXISTS (
  SELECT 1
  FROM platform_agent_config_versions AS sealed
  WHERE sealed.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND sealed.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND sealed.config_version IS NEW.config_version
)
OR EXISTS (
  SELECT 1
  FROM platform_agent_config_asset_refs AS existing
  WHERE (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.config_version IS NEW.config_version
    AND existing.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY
    AND existing.asset_ordinal IS NEW.asset_ordinal
  )
  OR (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.config_version IS NEW.config_version
    AND existing.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY
    AND existing.asset_version_id COLLATE BINARY
          = NEW.asset_version_id COLLATE BINARY
  )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry configuration references are sealed or cannot be replaced');
END`,
);

const REFERENCE_IMMUTABLE = schemaObject(
  "trigger",
  "platform_agent_config_asset_refs_immutable",
  REFERENCE_TABLE,
  `CREATE TRIGGER platform_agent_config_asset_refs_immutable
BEFORE UPDATE ON platform_agent_config_asset_refs
BEGIN
  SELECT RAISE(ABORT, 'Registry configuration references are immutable');
END`,
);

const REFERENCE_RETAINED = schemaObject(
  "trigger",
  "platform_agent_config_asset_refs_retained",
  REFERENCE_TABLE,
  `CREATE TRIGGER platform_agent_config_asset_refs_retained
BEFORE DELETE ON platform_agent_config_asset_refs
BEGIN
  SELECT RAISE(ABORT, 'Registry configuration references are retained');
END`,
);

const CONFIGURATION_NO_REPLACE = schemaObject(
  "trigger",
  "platform_agent_config_versions_no_replace",
  CONFIGURATION_TABLE,
  `CREATE TRIGGER platform_agent_config_versions_no_replace
BEFORE INSERT ON platform_agent_config_versions
WHEN EXISTS (
  SELECT 1
  FROM platform_agent_config_versions AS existing
  WHERE (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.config_version IS NEW.config_version
  )
  OR existing.created_by_actor_assertion_id COLLATE BINARY
       = NEW.created_by_actor_assertion_id COLLATE BINARY
  OR (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.config_version IS NEW.config_version
    AND existing.configuration_digest COLLATE BINARY
          = NEW.configuration_digest COLLATE BINARY
    AND existing.resolved_bundle_digest COLLATE BINARY
          = NEW.resolved_bundle_digest COLLATE BINARY
  )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry configuration versions cannot be replaced');
END`,
);

const CONFIGURATION_IMMUTABLE = schemaObject(
  "trigger",
  "platform_agent_config_versions_immutable",
  CONFIGURATION_TABLE,
  `CREATE TRIGGER platform_agent_config_versions_immutable
BEFORE UPDATE ON platform_agent_config_versions
BEGIN
  SELECT RAISE(ABORT, 'Registry configuration versions are immutable');
END`,
);

const CONFIGURATION_RETAINED = schemaObject(
  "trigger",
  "platform_agent_config_versions_retained",
  CONFIGURATION_TABLE,
  `CREATE TRIGGER platform_agent_config_versions_retained
BEFORE DELETE ON platform_agent_config_versions
BEGIN
  SELECT RAISE(ABORT, 'Registry configuration versions are retained');
END`,
);

const CONFIGURATION_CREATOR_SCOPE = schemaObject(
  "trigger",
  "platform_agent_config_versions_creator_scope",
  CONFIGURATION_TABLE,
  `CREATE TRIGGER platform_agent_config_versions_creator_scope
BEFORE INSERT ON platform_agent_config_versions
WHEN NOT (
  EXISTS (
    SELECT 1
    FROM platform_agents AS agent
    WHERE agent.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND agent.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
      AND agent.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
      AND agent.next_config_version IS NEW.config_version
  )
  AND EXISTS (
    SELECT 1
    FROM platform_actor_assertions AS assertion
    WHERE assertion.assertion_id COLLATE BINARY
            = NEW.created_by_actor_assertion_id COLLATE BINARY
      AND assertion.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND assertion.actor_id COLLATE BINARY
            = NEW.created_by_actor_id COLLATE BINARY
      AND assertion.action COLLATE BINARY IS 'CONFIG_PUBLISH' COLLATE BINARY
      AND assertion.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
      AND assertion.session_id IS NULL
      AND assertion.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
  )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry configuration creator scope mismatch');
END`,
);

const CONFIGURATION_REFERENCES_COMPLETE = schemaObject(
  "trigger",
  "platform_agent_config_versions_references_complete",
  CONFIGURATION_TABLE,
  `CREATE TRIGGER platform_agent_config_versions_references_complete
BEFORE INSERT ON platform_agent_config_versions
WHEN NOT (
  (SELECT COUNT(*)
     FROM platform_agent_config_asset_refs AS reference
    WHERE reference.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND reference.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
      AND reference.config_version IS NEW.config_version
      AND reference.asset_kind COLLATE BINARY IS 'TOOL_MANIFEST' COLLATE BINARY)
    IS NEW.tool_manifest_ref_count
  AND COALESCE((
    SELECT MIN(reference.asset_ordinal)
    FROM platform_agent_config_asset_refs AS reference
    WHERE reference.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND reference.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
      AND reference.config_version IS NEW.config_version
      AND reference.asset_kind COLLATE BINARY IS 'TOOL_MANIFEST' COLLATE BINARY
  ), -1) IS CASE NEW.tool_manifest_ref_count WHEN 0 THEN -1 ELSE 0 END
  AND COALESCE((
    SELECT MAX(reference.asset_ordinal)
    FROM platform_agent_config_asset_refs AS reference
    WHERE reference.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND reference.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
      AND reference.config_version IS NEW.config_version
      AND reference.asset_kind COLLATE BINARY IS 'TOOL_MANIFEST' COLLATE BINARY
  ), -1) IS NEW.tool_manifest_ref_count - 1
  AND (SELECT COUNT(*)
     FROM platform_agent_config_asset_refs AS reference
    WHERE reference.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND reference.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
      AND reference.config_version IS NEW.config_version
      AND reference.asset_kind COLLATE BINARY IS 'SKILL' COLLATE BINARY)
    IS NEW.skill_ref_count
  AND COALESCE((
    SELECT MIN(reference.asset_ordinal)
    FROM platform_agent_config_asset_refs AS reference
    WHERE reference.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND reference.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
      AND reference.config_version IS NEW.config_version
      AND reference.asset_kind COLLATE BINARY IS 'SKILL' COLLATE BINARY
  ), -1) IS CASE NEW.skill_ref_count WHEN 0 THEN -1 ELSE 0 END
  AND COALESCE((
    SELECT MAX(reference.asset_ordinal)
    FROM platform_agent_config_asset_refs AS reference
    WHERE reference.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND reference.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
      AND reference.config_version IS NEW.config_version
      AND reference.asset_kind COLLATE BINARY IS 'SKILL' COLLATE BINARY
  ), -1) IS NEW.skill_ref_count - 1
)
BEGIN
  SELECT RAISE(ABORT, 'Registry configuration references are incomplete');
END`,
);

type RegistryConfigurationCV12ObjectInventory = readonly [
  RegistryConfigurationCV12TableObject,
  RegistryConfigurationCV12TableObject,
  RegistryConfigurationCV12TriggerObject,
  RegistryConfigurationCV12TriggerObject,
  RegistryConfigurationCV12TriggerObject,
  RegistryConfigurationCV12TriggerObject,
  RegistryConfigurationCV12TriggerObject,
  RegistryConfigurationCV12TriggerObject,
  RegistryConfigurationCV12TriggerObject,
  RegistryConfigurationCV12TriggerObject,
];

export const REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS = Object.freeze([
  REFERENCE_TABLE_OBJECT,
  CONFIGURATION_TABLE_OBJECT,
  REFERENCE_NO_REPLACE,
  REFERENCE_IMMUTABLE,
  REFERENCE_RETAINED,
  CONFIGURATION_NO_REPLACE,
  CONFIGURATION_IMMUTABLE,
  CONFIGURATION_RETAINED,
  CONFIGURATION_CREATOR_SCOPE,
  CONFIGURATION_REFERENCES_COMPLETE,
]) satisfies RegistryConfigurationCV12ObjectInventory;

export const REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT: PublicationFragment =
  Object.freeze({
    name: "registry-configuration-c-v12-schema",
    install(sql: PublicationMutationSql): void {
      for (const object of REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS) {
        sql.execute(object.sql);
      }
    },
  });

export class RegistryConfigurationCV12SchemaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RegistryConfigurationCV12SchemaError";
  }
}

interface SqliteSchemaRow {
  readonly type: string;
  readonly name: string;
  readonly tbl_name: string;
  readonly sql: string;
}

function schemaScopeQuery(schemaTable: "sqlite_schema" | "sqlite_temp_schema"): {
  readonly sql: string;
  readonly bindings: readonly string[];
} {
  const names = REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS.map(
    (object) => object.name,
  );
  const tables = [REFERENCE_TABLE, CONFIGURATION_TABLE] as const;
  const placeholders = (values: readonly string[]): string =>
    values.map(() => "?").join(", ");
  return {
    sql: `SELECT type, name, tbl_name, sql
FROM ${schemaTable}
WHERE sql IS NOT NULL
  AND name NOT GLOB 'sqlite_*'
  AND (
    name COLLATE NOCASE IN (${placeholders(names)})
    OR tbl_name COLLATE NOCASE IN (${placeholders(tables)})
  )
ORDER BY type COLLATE BINARY, name COLLATE BINARY`,
    bindings: [...names, ...tables],
  };
}

/** Assert only this replacement fragment's exact installation-phase bytes. */
export function assertRegistryConfigurationCV12Schema(
  read: PublicationReadSql,
): void {
  const databaseListShadow = read.queryOne<{ readonly name: unknown }>(
    `SELECT name
       FROM main.sqlite_schema
      WHERE name COLLATE NOCASE = 'pragma_database_list' COLLATE NOCASE
      LIMIT 1`,
  );
  if (databaseListShadow !== undefined) {
    throw new RegistryConfigurationCV12SchemaError(
      "main schema shadows the database-list authority",
    );
  }
  const databases = read.queryAll<{ readonly name: unknown }>(
    "SELECT name FROM main.pragma_database_list() ORDER BY seq",
  );
  const attached = databases.filter(
    (database) => database.name !== "main" && database.name !== "temp",
  );
  if (attached.length > 0) {
    throw new RegistryConfigurationCV12SchemaError(
      `attached schemas are outside Registry-configuration-C-v12 ownership: ${attached.map((database) => JSON.stringify(database.name)).join(", ")}`,
    );
  }

  const mainQuery = schemaScopeQuery("sqlite_schema");
  const actual = read.queryAll<SqliteSchemaRow>(mainQuery.sql, mainQuery.bindings);
  const expectedByFoldedName = new Map(
    REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS.map((object) => [
      object.name.toLowerCase(),
      object,
    ]),
  );
  const seen = new Set<string>();

  for (const row of actual) {
    const foldedName = row.name.toLowerCase();
    const expected = expectedByFoldedName.get(foldedName);
    if (expected === undefined) {
      throw new RegistryConfigurationCV12SchemaError(
        `unexpected Registry-configuration-C-v12 object ${JSON.stringify(row.type)} ${JSON.stringify(row.name)} on ${JSON.stringify(row.tbl_name)}`,
      );
    }
    if (seen.has(foldedName)) {
      throw new RegistryConfigurationCV12SchemaError(
        `duplicate Registry-configuration-C-v12 object name ${JSON.stringify(row.name)}`,
      );
    }
    seen.add(foldedName);
    if (
      row.type !== expected.type ||
      row.name !== expected.name ||
      row.tbl_name !== expected.table ||
      normalizeSqlStructure(row.sql) !== normalizeSqlStructure(expected.sql)
    ) {
      throw new RegistryConfigurationCV12SchemaError(
        `Registry-configuration-C-v12 object does not match the manifest: ${JSON.stringify(expected.name)}`,
      );
    }
  }

  const missing = REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS
    .filter((object) => !seen.has(object.name.toLowerCase()))
    .map((object) => object.name);
  if (missing.length > 0) {
    throw new RegistryConfigurationCV12SchemaError(
      `missing Registry-configuration-C-v12 objects: ${missing.join(", ")}`,
    );
  }

  const tempQuery = schemaScopeQuery("sqlite_temp_schema");
  const temporary = read.queryAll<SqliteSchemaRow>(tempQuery.sql, tempQuery.bindings);
  if (temporary.length > 0) {
    throw new RegistryConfigurationCV12SchemaError(
      `TEMP schema shadows Registry-configuration-C-v12 ownership: ${temporary.map((row) => row.name).join(", ")}`,
    );
  }
}
