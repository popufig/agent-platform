/**
 * Markerless fresh-v12 Registry Agent-asset fragment.
 *
 * This module owns only immutable Tool-manifest/Skill content, parent-last
 * completeness, creator scope, and local history closure. External Agent,
 * actor-assertion, and service-principal relations remain unowned parents.
 * It deliberately owns no writer, reader, audit, marker, initializer, or
 * global-manifest composition.
 */
import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";

export interface RegistryAgentAssetsV12SchemaObject {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

export interface RegistryAgentAssetsV12TableObject
  extends RegistryAgentAssetsV12SchemaObject {
  readonly type: "table";
}

export interface RegistryAgentAssetsV12TriggerObject
  extends RegistryAgentAssetsV12SchemaObject {
  readonly type: "trigger";
}

export type RegistryAgentAssetsV12ObjectInventory = readonly [
  RegistryAgentAssetsV12TableObject,
  RegistryAgentAssetsV12TableObject,
  RegistryAgentAssetsV12TableObject,
  RegistryAgentAssetsV12TriggerObject,
  RegistryAgentAssetsV12TriggerObject,
  RegistryAgentAssetsV12TriggerObject,
  RegistryAgentAssetsV12TriggerObject,
  RegistryAgentAssetsV12TriggerObject,
  RegistryAgentAssetsV12TriggerObject,
  RegistryAgentAssetsV12TriggerObject,
  RegistryAgentAssetsV12TriggerObject,
  RegistryAgentAssetsV12TriggerObject,
  RegistryAgentAssetsV12TriggerObject,
  RegistryAgentAssetsV12TriggerObject,
];

function schemaObject<
  const Type extends RegistryAgentAssetsV12SchemaObject["type"],
>(
  type: Type,
  name: string,
  table: string,
  sql: string,
): Readonly<RegistryAgentAssetsV12SchemaObject & { readonly type: Type }> {
  return Object.freeze({ type, name, table, sql });
}

const TOOL_CONTENT_TABLE = "platform_tool_manifest_version_content";
const SKILL_FILES_TABLE = "platform_skill_version_files";
const ASSET_PARENT_TABLE = "platform_agent_asset_versions";

const TOOL_CONTENT_TABLE_OBJECT = schemaObject(
  "table",
  TOOL_CONTENT_TABLE,
  TOOL_CONTENT_TABLE,
  `CREATE TABLE platform_tool_manifest_version_content (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("org_id") = 'text'
    AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("org_id", char(0)) = 0
  ),
  agent_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("agent_id") = 'text'
    AND length(CAST("agent_id" AS BLOB)) = 26
    AND instr("agent_id", char(0)) = 0
    AND substr("agent_id", 1, 4) = 'agt_'
    AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  asset_version_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("asset_version_id") = 'text'
    AND length(CAST("asset_version_id" AS BLOB)) = 26
    AND instr("asset_version_id", char(0)) = 0
    AND substr("asset_version_id", 1, 4) = 'tmv_'
    AND substr("asset_version_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  asset_kind TEXT COLLATE BINARY NOT NULL CHECK (asset_kind = 'TOOL_MANIFEST'),
  manifest_json TEXT COLLATE BINARY NOT NULL CHECK (
    (
      typeof("manifest_json") = 'text'
      AND length(CAST("manifest_json" AS BLOB)) BETWEEN 1 AND 1048576
      AND instr("manifest_json", char(0)) = 0
    )
    AND json_valid("manifest_json")
  ),
  PRIMARY KEY (org_id, agent_id, asset_version_id),
  FOREIGN KEY (org_id, agent_id, asset_version_id, asset_kind)
    REFERENCES platform_agent_asset_versions(
      org_id, agent_id, asset_version_id, asset_kind
    )
    DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID`,
);

const SKILL_FILES_TABLE_OBJECT = schemaObject(
  "table",
  SKILL_FILES_TABLE,
  SKILL_FILES_TABLE,
  `CREATE TABLE platform_skill_version_files (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("org_id") = 'text'
    AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("org_id", char(0)) = 0
  ),
  agent_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("agent_id") = 'text'
    AND length(CAST("agent_id" AS BLOB)) = 26
    AND instr("agent_id", char(0)) = 0
    AND substr("agent_id", 1, 4) = 'agt_'
    AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  asset_version_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("asset_version_id") = 'text'
    AND length(CAST("asset_version_id" AS BLOB)) = 26
    AND instr("asset_version_id", char(0)) = 0
    AND substr("asset_version_id", 1, 4) = 'skv_'
    AND substr("asset_version_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  asset_kind TEXT COLLATE BINARY NOT NULL CHECK (asset_kind = 'SKILL'),
  file_ordinal INTEGER NOT NULL CHECK (file_ordinal BETWEEN 0 AND 1023),
  file_path TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("file_path") = 'text'
    AND length(CAST("file_path" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("file_path", char(0)) = 0
  ),
  file_mode INTEGER NOT NULL CHECK (file_mode IN (292, 365)),
  file_content BLOB NOT NULL CHECK (
    typeof(file_content) = 'blob'
    AND length(file_content) BETWEEN 0 AND 1048576
  ),
  PRIMARY KEY (org_id, agent_id, asset_version_id, file_ordinal),
  UNIQUE (org_id, agent_id, asset_version_id, file_path),
  FOREIGN KEY (org_id, agent_id, asset_version_id, asset_kind)
    REFERENCES platform_agent_asset_versions(
      org_id, agent_id, asset_version_id, asset_kind
    )
    DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID`,
);

const ASSET_PARENT_TABLE_OBJECT = schemaObject(
  "table",
  ASSET_PARENT_TABLE,
  ASSET_PARENT_TABLE,
  `CREATE TABLE platform_agent_asset_versions (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("org_id") = 'text'
    AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("org_id", char(0)) = 0
  ),
  agent_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("agent_id") = 'text'
    AND length(CAST("agent_id" AS BLOB)) = 26
    AND instr("agent_id", char(0)) = 0
    AND substr("agent_id", 1, 4) = 'agt_'
    AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  asset_version_id TEXT COLLATE BINARY NOT NULL,
  asset_kind TEXT COLLATE BINARY NOT NULL CHECK (
    asset_kind IN ('TOOL_MANIFEST', 'SKILL')
  ),
  asset_digest TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("asset_digest") = 'text'
    AND length(CAST("asset_digest" AS BLOB)) = 64
    AND instr("asset_digest", char(0)) = 0
    AND "asset_digest" NOT GLOB '*[^0-9a-f]*'
  ),
  file_count INTEGER NOT NULL,
  byte_size INTEGER NOT NULL,
  created_by_actor_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("created_by_actor_id") = 'text'
    AND length(CAST("created_by_actor_id" AS BLOB)) = 26
    AND instr("created_by_actor_id", char(0)) = 0
    AND substr("created_by_actor_id", 1, 4) = 'act_'
    AND substr("created_by_actor_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  created_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("created_by_actor_assertion_id") = 'text'
    AND length(CAST("created_by_actor_assertion_id" AS BLOB)) = 26
    AND instr("created_by_actor_assertion_id", char(0)) = 0
    AND substr("created_by_actor_assertion_id", 1, 4) = 'asn_'
    AND substr("created_by_actor_assertion_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  created_by_service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("created_by_service_principal_id") = 'text'
    AND length(CAST("created_by_service_principal_id" AS BLOB)) BETWEEN 1 AND 1024
    AND instr("created_by_service_principal_id", char(0)) = 0
  ),
  created_trace_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof("created_trace_id") = 'text'
    AND length(CAST("created_trace_id" AS BLOB)) = 26
    AND instr("created_trace_id", char(0)) = 0
    AND substr("created_trace_id", 1, 4) = 'trc_'
    AND substr("created_trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, asset_version_id),
  UNIQUE (asset_version_id),
  UNIQUE (created_by_actor_assertion_id),
  UNIQUE (org_id, agent_id, asset_version_id, asset_kind),
  UNIQUE (org_id, agent_id, asset_version_id, asset_kind, asset_digest),
  UNIQUE (org_id, agent_id, asset_kind, asset_digest),
  FOREIGN KEY (org_id, agent_id)
    REFERENCES platform_agents(org_id, agent_id),
  FOREIGN KEY (created_by_actor_assertion_id)
    REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (created_by_service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  CHECK (
    (
      asset_kind = 'TOOL_MANIFEST'
      AND typeof("asset_version_id") = 'text'
      AND length(CAST("asset_version_id" AS BLOB)) = 26
      AND instr("asset_version_id", char(0)) = 0
      AND substr("asset_version_id", 1, 4) = 'tmv_'
      AND substr("asset_version_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
      AND file_count = 1
      AND byte_size BETWEEN 1 AND 1048576
    )
    OR
    (
      asset_kind = 'SKILL'
      AND typeof("asset_version_id") = 'text'
      AND length(CAST("asset_version_id" AS BLOB)) = 26
      AND instr("asset_version_id", char(0)) = 0
      AND substr("asset_version_id", 1, 4) = 'skv_'
      AND substr("asset_version_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'
      AND file_count BETWEEN 1 AND 1024
      AND byte_size BETWEEN 1 AND 16777216
    )
  )
) STRICT, WITHOUT ROWID`,
);

const TOOL_CONTENT_NO_REPLACE = schemaObject(
  "trigger",
  "platform_tool_manifest_version_content_no_replace",
  TOOL_CONTENT_TABLE,
  `CREATE TRIGGER platform_tool_manifest_version_content_no_replace
BEFORE INSERT ON platform_tool_manifest_version_content
WHEN EXISTS (
  SELECT 1
  FROM platform_agent_asset_versions AS sealed
  WHERE sealed.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND sealed.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND sealed.asset_version_id COLLATE BINARY
          = NEW.asset_version_id COLLATE BINARY
    AND sealed.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY
)
OR EXISTS (
  SELECT 1
  FROM platform_tool_manifest_version_content AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.asset_version_id COLLATE BINARY
          = NEW.asset_version_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Tool-manifest content is sealed or cannot be replaced');
END`,
);

const TOOL_CONTENT_IMMUTABLE = schemaObject(
  "trigger",
  "platform_tool_manifest_version_content_immutable",
  TOOL_CONTENT_TABLE,
  `CREATE TRIGGER platform_tool_manifest_version_content_immutable
BEFORE UPDATE ON platform_tool_manifest_version_content
BEGIN
  SELECT RAISE(ABORT, 'Registry Tool-manifest content is immutable');
END`,
);

const TOOL_CONTENT_RETAINED = schemaObject(
  "trigger",
  "platform_tool_manifest_version_content_retained",
  TOOL_CONTENT_TABLE,
  `CREATE TRIGGER platform_tool_manifest_version_content_retained
BEFORE DELETE ON platform_tool_manifest_version_content
BEGIN
  SELECT RAISE(ABORT, 'Registry Tool-manifest content is retained');
END`,
);

const SKILL_FILES_NO_REPLACE = schemaObject(
  "trigger",
  "platform_skill_version_files_no_replace",
  SKILL_FILES_TABLE,
  `CREATE TRIGGER platform_skill_version_files_no_replace
BEFORE INSERT ON platform_skill_version_files
WHEN EXISTS (
  SELECT 1
  FROM platform_agent_asset_versions AS sealed
  WHERE sealed.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND sealed.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND sealed.asset_version_id COLLATE BINARY
          = NEW.asset_version_id COLLATE BINARY
    AND sealed.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY
)
OR EXISTS (
  SELECT 1
  FROM platform_skill_version_files AS existing
  WHERE (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.asset_version_id COLLATE BINARY
          = NEW.asset_version_id COLLATE BINARY
    AND existing.file_ordinal IS NEW.file_ordinal
  )
  OR (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.asset_version_id COLLATE BINARY
          = NEW.asset_version_id COLLATE BINARY
    AND existing.file_path COLLATE BINARY = NEW.file_path COLLATE BINARY
  )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Skill files are sealed or cannot be replaced');
END`,
);

const SKILL_FILES_IMMUTABLE = schemaObject(
  "trigger",
  "platform_skill_version_files_immutable",
  SKILL_FILES_TABLE,
  `CREATE TRIGGER platform_skill_version_files_immutable
BEFORE UPDATE ON platform_skill_version_files
BEGIN
  SELECT RAISE(ABORT, 'Registry Skill files are immutable');
END`,
);

const SKILL_FILES_RETAINED = schemaObject(
  "trigger",
  "platform_skill_version_files_retained",
  SKILL_FILES_TABLE,
  `CREATE TRIGGER platform_skill_version_files_retained
BEFORE DELETE ON platform_skill_version_files
BEGIN
  SELECT RAISE(ABORT, 'Registry Skill files are retained');
END`,
);

const ASSET_PARENT_NO_REPLACE = schemaObject(
  "trigger",
  "platform_agent_asset_versions_no_replace",
  ASSET_PARENT_TABLE,
  `CREATE TRIGGER platform_agent_asset_versions_no_replace
BEFORE INSERT ON platform_agent_asset_versions
WHEN EXISTS (
  SELECT 1
  FROM platform_agent_asset_versions AS existing
  WHERE (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.asset_version_id COLLATE BINARY
          = NEW.asset_version_id COLLATE BINARY
  )
  OR existing.asset_version_id COLLATE BINARY
       = NEW.asset_version_id COLLATE BINARY
  OR existing.created_by_actor_assertion_id COLLATE BINARY
       = NEW.created_by_actor_assertion_id COLLATE BINARY
  OR (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.asset_version_id COLLATE BINARY
          = NEW.asset_version_id COLLATE BINARY
    AND existing.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY
  )
  OR (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.asset_version_id COLLATE BINARY
          = NEW.asset_version_id COLLATE BINARY
    AND existing.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY
    AND existing.asset_digest COLLATE BINARY = NEW.asset_digest COLLATE BINARY
  )
  OR (
    existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY
    AND existing.asset_digest COLLATE BINARY = NEW.asset_digest COLLATE BINARY
  )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent asset versions cannot be replaced');
END`,
);

const ASSET_PARENT_IMMUTABLE = schemaObject(
  "trigger",
  "platform_agent_asset_versions_immutable",
  ASSET_PARENT_TABLE,
  `CREATE TRIGGER platform_agent_asset_versions_immutable
BEFORE UPDATE ON platform_agent_asset_versions
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent asset versions are immutable');
END`,
);

const ASSET_PARENT_RETAINED = schemaObject(
  "trigger",
  "platform_agent_asset_versions_retained",
  ASSET_PARENT_TABLE,
  `CREATE TRIGGER platform_agent_asset_versions_retained
BEFORE DELETE ON platform_agent_asset_versions
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent asset versions are retained');
END`,
);

const ASSET_PARENT_CREATOR_SCOPE = schemaObject(
  "trigger",
  "platform_agent_asset_versions_creator_scope",
  ASSET_PARENT_TABLE,
  `CREATE TRIGGER platform_agent_asset_versions_creator_scope
BEFORE INSERT ON platform_agent_asset_versions
WHEN NOT (
  EXISTS (
    SELECT 1
    FROM platform_agents AS agent
    WHERE agent.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND agent.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
      AND agent.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
  )
  AND EXISTS (
    SELECT 1
    FROM platform_actor_assertions AS assertion
    WHERE assertion.assertion_id COLLATE BINARY
            = NEW.created_by_actor_assertion_id COLLATE BINARY
      AND assertion.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND assertion.actor_id COLLATE BINARY
            = NEW.created_by_actor_id COLLATE BINARY
      AND assertion.action COLLATE BINARY IS 'ASSET_PUBLISH' COLLATE BINARY
      AND assertion.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
      AND assertion.session_id IS NULL
      AND assertion.application_id IS NULL
      AND assertion.conversation_id IS NULL
      AND assertion.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
  )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent asset creator scope mismatch');
END`,
);

const ASSET_PARENT_CONTENT_COMPLETE = schemaObject(
  "trigger",
  "platform_agent_asset_versions_content_complete",
  ASSET_PARENT_TABLE,
  `CREATE TRIGGER platform_agent_asset_versions_content_complete
BEFORE INSERT ON platform_agent_asset_versions
WHEN NOT (
  (
    NEW.asset_kind COLLATE BINARY IS 'TOOL_MANIFEST' COLLATE BINARY
    AND (SELECT COUNT(*)
         FROM platform_tool_manifest_version_content AS content
         WHERE content.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
           AND content.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
           AND content.asset_version_id COLLATE BINARY
                 = NEW.asset_version_id COLLATE BINARY
           AND content.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY)
        IS 1
    AND NEW.byte_size IS (
      SELECT length(CAST(content.manifest_json AS BLOB))
      FROM platform_tool_manifest_version_content AS content
      WHERE content.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
        AND content.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
        AND content.asset_version_id COLLATE BINARY
              = NEW.asset_version_id COLLATE BINARY
        AND content.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY
    )
  )
  OR
  (
    NEW.asset_kind COLLATE BINARY IS 'SKILL' COLLATE BINARY
    AND (SELECT COUNT(*)
         FROM platform_skill_version_files AS file
         WHERE file.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
           AND file.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
           AND file.asset_version_id COLLATE BINARY
                 = NEW.asset_version_id COLLATE BINARY
           AND file.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY)
        IS NEW.file_count
    AND COALESCE((
      SELECT SUM(length(file.file_content))
      FROM platform_skill_version_files AS file
      WHERE file.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
        AND file.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
        AND file.asset_version_id COLLATE BINARY
              = NEW.asset_version_id COLLATE BINARY
        AND file.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY
    ), 0) IS NEW.byte_size
    AND COALESCE((
      SELECT MIN(file.file_ordinal)
      FROM platform_skill_version_files AS file
      WHERE file.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
        AND file.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
        AND file.asset_version_id COLLATE BINARY
              = NEW.asset_version_id COLLATE BINARY
        AND file.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY
    ), -1) IS 0
    AND COALESCE((
      SELECT MAX(file.file_ordinal)
      FROM platform_skill_version_files AS file
      WHERE file.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
        AND file.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
        AND file.asset_version_id COLLATE BINARY
              = NEW.asset_version_id COLLATE BINARY
        AND file.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY
    ), -1) IS NEW.file_count - 1
  )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent asset content is incomplete');
END`,
);

export const REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS = Object.freeze([
  TOOL_CONTENT_TABLE_OBJECT,
  SKILL_FILES_TABLE_OBJECT,
  ASSET_PARENT_TABLE_OBJECT,
  TOOL_CONTENT_NO_REPLACE,
  TOOL_CONTENT_IMMUTABLE,
  TOOL_CONTENT_RETAINED,
  SKILL_FILES_NO_REPLACE,
  SKILL_FILES_IMMUTABLE,
  SKILL_FILES_RETAINED,
  ASSET_PARENT_NO_REPLACE,
  ASSET_PARENT_IMMUTABLE,
  ASSET_PARENT_RETAINED,
  ASSET_PARENT_CREATOR_SCOPE,
  ASSET_PARENT_CONTENT_COMPLETE,
]) satisfies RegistryAgentAssetsV12ObjectInventory;

export const REGISTRY_AGENT_ASSETS_V12_SCHEMA_FRAGMENT: PublicationFragment =
  Object.freeze({
    name: "registry-agent-assets-v12-schema",
    install(sql: PublicationMutationSql): void {
      for (const object of REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS) {
        sql.execute(object.sql);
      }
    },
  });

export class RegistryAgentAssetsV12SchemaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RegistryAgentAssetsV12SchemaError";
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
  const names = REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS.map(
    (object) => object.name,
  );
  const tables = [
    TOOL_CONTENT_TABLE,
    SKILL_FILES_TABLE,
    ASSET_PARENT_TABLE,
  ] as const;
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

/** Assert only this fragment's exact installation-phase bytes. */
export function assertRegistryAgentAssetsV12Schema(
  read: PublicationReadSql,
): void {
  const databaseListShadow = read.queryOne<{ readonly name: unknown }>(
    `SELECT name
       FROM main.sqlite_schema
      WHERE name COLLATE NOCASE = 'pragma_database_list' COLLATE NOCASE
      LIMIT 1`,
  );
  if (databaseListShadow !== undefined) {
    throw new RegistryAgentAssetsV12SchemaError(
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
    throw new RegistryAgentAssetsV12SchemaError(
      `attached schemas are outside Registry-Agent-assets-v12 ownership: ${attached.map((database) => JSON.stringify(database.name)).join(", ")}`,
    );
  }

  const mainQuery = schemaScopeQuery("sqlite_schema");
  const actual = read.queryAll<SqliteSchemaRow>(mainQuery.sql, mainQuery.bindings);
  const expectedByFoldedName = new Map(
    REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS.map((object) => [
      object.name.toLowerCase(),
      object,
    ]),
  );
  const seen = new Set<string>();

  for (const row of actual) {
    const foldedName = row.name.toLowerCase();
    const expected = expectedByFoldedName.get(foldedName);
    if (expected === undefined) {
      throw new RegistryAgentAssetsV12SchemaError(
        `unexpected Registry-Agent-assets-v12 object ${JSON.stringify(row.type)} ${JSON.stringify(row.name)} on ${JSON.stringify(row.tbl_name)}`,
      );
    }
    if (seen.has(foldedName)) {
      throw new RegistryAgentAssetsV12SchemaError(
        `duplicate Registry-Agent-assets-v12 object name ${JSON.stringify(row.name)}`,
      );
    }
    seen.add(foldedName);
    if (
      row.type !== expected.type ||
      row.name !== expected.name ||
      row.tbl_name !== expected.table ||
      normalizeSqlStructure(row.sql) !== normalizeSqlStructure(expected.sql)
    ) {
      throw new RegistryAgentAssetsV12SchemaError(
        `Registry-Agent-assets-v12 object does not match the manifest: ${JSON.stringify(expected.name)}`,
      );
    }
  }

  const missing = REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS
    .filter((object) => !seen.has(object.name.toLowerCase()))
    .map((object) => object.name);
  if (missing.length > 0) {
    throw new RegistryAgentAssetsV12SchemaError(
      `missing Registry-Agent-assets-v12 objects: ${missing.join(", ")}`,
    );
  }

  const tempQuery = schemaScopeQuery("sqlite_temp_schema");
  const temporary = read.queryAll<SqliteSchemaRow>(
    tempQuery.sql,
    tempQuery.bindings,
  );
  if (temporary.length > 0) {
    throw new RegistryAgentAssetsV12SchemaError(
      `TEMP schema shadows Registry-Agent-assets-v12 ownership: ${temporary.map((row) => row.name).join(", ")}`,
    );
  }
}
