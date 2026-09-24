/**
 * Markerless authority-v12 ordinary Admin mutation-purpose seam.
 *
 * This fragment owns only the retained parent-first carrier selected by
 * Decision #48 and its four local guards. The mutation-root reverse XOR,
 * purpose-specific finalizers, writers, markers, and the global manifest are
 * deliberately owned by later publication fragments.
 */
import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import { bareSha256CheckSql } from "./registry-v7-schema-primitives.ts";

export interface OrdinaryAdminMutationPurposesV12SchemaObject {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

interface OrdinaryAdminMutationPurposesV12TableObject
  extends OrdinaryAdminMutationPurposesV12SchemaObject {
  readonly type: "table";
}

interface OrdinaryAdminMutationPurposesV12TriggerObject
  extends OrdinaryAdminMutationPurposesV12SchemaObject {
  readonly type: "trigger";
}

function schemaObject<
  const Type extends OrdinaryAdminMutationPurposesV12SchemaObject["type"],
>(
  type: Type,
  name: string,
  table: string,
  sql: string,
): Readonly<OrdinaryAdminMutationPurposesV12SchemaObject & { readonly type: Type }> {
  return Object.freeze({ type, name, table, sql });
}

const TABLE_NAME = "platform_ordinary_admin_mutation_purposes";

const TABLE = schemaObject(
  "table",
  TABLE_NAME,
  TABLE_NAME,
  `CREATE TABLE platform_ordinary_admin_mutation_purposes (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  admin_operation_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof(admin_operation_id) = 'text'
    AND length(CAST(admin_operation_id AS BLOB)) = 36
    AND instr(admin_operation_id, char(0)) = 0
    AND substr(admin_operation_id, 9, 1) = '-'
    AND substr(admin_operation_id, 14, 1) = '-'
    AND substr(admin_operation_id, 15, 1) = '4'
    AND substr(admin_operation_id, 19, 1) = '-'
    AND substr(admin_operation_id, 20, 1) IN ('8', '9', 'a', 'b')
    AND substr(admin_operation_id, 24, 1) = '-'
    AND length(CAST(replace(admin_operation_id, '-', '') AS BLOB)) = 32
    AND replace(admin_operation_id, '-', '') NOT GLOB '*[^0-9a-f]*'
  ),
  purpose TEXT COLLATE BINARY NOT NULL CHECK (
    purpose IN (
      'CONFIG_RELOAD', 'COMPACTION', 'RESUME_EVENT', 'HIBERNATE',
      'RESTORE', 'ROUTE_REPLACE', 'ROUTE_RETIRE', 'WORKSPACE_EXPIRE'
    )
  ),
  admission_deployment_epoch INTEGER NOT NULL CHECK (admission_deployment_epoch > 0),
  expected_lifecycle_state TEXT COLLATE BINARY NOT NULL CHECK (
    expected_lifecycle_state IN (
      'NEW', 'RESTORING', 'HOT', 'WARM', 'CAPTURING', 'COLD', 'EXPIRED', 'FAILED'
    )
  ),
  expected_row_version INTEGER NOT NULL CHECK (expected_row_version > 0),
  expected_previous_reconciliation_id TEXT COLLATE BINARY,
  config_version INTEGER NOT NULL CHECK (config_version > 0),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK ${bareSha256CheckSql("configuration_digest")},
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK ${bareSha256CheckSql("resolved_bundle_digest")},
  route_id TEXT COLLATE BINARY,
  generation INTEGER,
  sandbox_instance_id TEXT COLLATE BINARY,
  route_deployment_epoch INTEGER,
  target_config_version INTEGER,
  target_configuration_digest TEXT COLLATE BINARY,
  target_resolved_bundle_digest TEXT COLLATE BINARY,
  expected_workspace_last_used_at_ms INTEGER,
  expected_workspace_last_use_mutation_id TEXT COLLATE BINARY,
  PRIMARY KEY (org_id, agent_id, session_id, admin_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, expected_workspace_last_use_mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (org_id, agent_id, session_id, admin_operation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (
    org_id, agent_id, config_version,
    configuration_digest, resolved_bundle_digest
  ) REFERENCES platform_agent_config_versions(
    org_id, agent_id, config_version,
    configuration_digest, resolved_bundle_digest
  ),
  FOREIGN KEY (
    org_id, agent_id, session_id,
    route_id, generation, sandbox_instance_id, route_deployment_epoch,
    config_version, configuration_digest, resolved_bundle_digest
  ) REFERENCES route_generations(
    org_id, agent_id, session_id,
    route_id, generation, sandbox_instance_id, deployment_epoch,
    config_version, configuration_digest, resolved_bundle_digest
  ),
  FOREIGN KEY (
    org_id, agent_id, target_config_version,
    target_configuration_digest, target_resolved_bundle_digest
  ) REFERENCES platform_agent_config_versions(
    org_id, agent_id, config_version,
    configuration_digest, resolved_bundle_digest
  ),
  FOREIGN KEY (
    org_id, agent_id, session_id, expected_previous_reconciliation_id
  ) REFERENCES platform_session_lifecycle_reconciliations(
    org_id, agent_id, session_id, reconciliation_id
  ),
  CHECK (
    (purpose = 'WORKSPACE_EXPIRE'
      AND expected_workspace_last_used_at_ms IS NOT NULL
      AND typeof(expected_workspace_last_used_at_ms) = 'integer'
      AND expected_workspace_last_used_at_ms >= 0
      AND expected_workspace_last_use_mutation_id IS NOT NULL
      AND expected_lifecycle_state = 'COLD'
      AND expected_row_version <= 9223372036854775805
      AND route_id IS NULL AND target_config_version IS NULL)
    OR (purpose <> 'WORKSPACE_EXPIRE'
      AND expected_workspace_last_used_at_ms IS NULL
      AND expected_workspace_last_use_mutation_id IS NULL)
  ),
  CHECK (
    (
      route_id IS NULL
      AND generation IS NULL
      AND sandbox_instance_id IS NULL
      AND route_deployment_epoch IS NULL
    )
    OR (
      route_id IS NOT NULL
      AND generation IS NOT NULL
      AND generation > 0
      AND sandbox_instance_id IS NOT NULL
      AND route_deployment_epoch IS NOT NULL
      AND route_deployment_epoch > 0
    )
  ),
  CHECK (
    (
      target_config_version IS NULL
      AND target_configuration_digest IS NULL
      AND target_resolved_bundle_digest IS NULL
    )
    OR (
      purpose IN ('CONFIG_RELOAD', 'ROUTE_REPLACE')
      AND target_config_version IS NOT NULL
      AND target_config_version > 0
      AND target_configuration_digest IS NOT NULL
      AND ${bareSha256CheckSql("target_configuration_digest")}
      AND target_resolved_bundle_digest IS NOT NULL
      AND ${bareSha256CheckSql("target_resolved_bundle_digest")}
    )
  )
) STRICT, WITHOUT ROWID`,
);

const BIRTH_EXACT = schemaObject(
  "trigger",
  "platform_ordinary_admin_mutation_purposes_birth_exact",
  TABLE_NAME,
  `CREATE TRIGGER platform_ordinary_admin_mutation_purposes_birth_exact
BEFORE INSERT ON platform_ordinary_admin_mutation_purposes
WHEN NOT (
  EXISTS (
    SELECT 1
    FROM platform_session_execution AS session
    WHERE session.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND session.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND session.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND session.current_turn_id IS NULL
      AND session.current_admin_operation_id COLLATE BINARY
            IS NEW.admin_operation_id COLLATE BINARY
      AND session.lifecycle_state COLLATE BINARY
            IS NEW.expected_lifecycle_state COLLATE BINARY
      AND session.row_version IS NEW.expected_row_version
      AND session.last_lifecycle_reconciliation_id COLLATE BINARY
            IS NEW.expected_previous_reconciliation_id COLLATE BINARY
      AND (
        (
          NEW.purpose COLLATE BINARY IN (
            'CONFIG_RELOAD', 'COMPACTION', 'RESUME_EVENT'
          )
          AND session.admission_state COLLATE BINARY IS 'OPEN'
        )
        OR (
          NEW.purpose COLLATE BINARY IN (
            'HIBERNATE', 'RESTORE', 'ROUTE_REPLACE', 'ROUTE_RETIRE', 'WORKSPACE_EXPIRE'
          )
          AND session.admission_state COLLATE BINARY IS 'DRAINING'
        )
      )
      AND session.current_route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY
      AND session.current_generation IS NEW.generation
      AND (NEW.purpose <> 'WORKSPACE_EXPIRE' OR (
        session.workspace_last_used_at_ms IS NEW.expected_workspace_last_used_at_ms
        AND session.workspace_last_use_mutation_id IS NEW.expected_workspace_last_use_mutation_id
        AND session.prepared_route_id IS NULL
      ))
  )
  AND EXISTS (
    SELECT 1
    FROM platform_authority_state AS authority
    WHERE authority.singleton IS 1
      AND authority.deployment_epoch IS NEW.admission_deployment_epoch
  )
  AND NOT EXISTS (
    SELECT 1
    FROM mutations AS mutation
    WHERE mutation.turn_id COLLATE BINARY = NEW.admin_operation_id COLLATE BINARY
  )
)
BEGIN
  SELECT RAISE(ABORT, 'ordinary Admin mutation purpose birth is not exact');
END`,
);

const NO_REPLACE = schemaObject(
  "trigger",
  "platform_ordinary_admin_mutation_purposes_no_replace",
  TABLE_NAME,
  `CREATE TRIGGER platform_ordinary_admin_mutation_purposes_no_replace
BEFORE INSERT ON platform_ordinary_admin_mutation_purposes
WHEN EXISTS (
  SELECT 1
  FROM platform_ordinary_admin_mutation_purposes AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND existing.admin_operation_id COLLATE BINARY
          = NEW.admin_operation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'ordinary Admin mutation purposes cannot be replaced');
END`,
);

const IMMUTABLE = schemaObject(
  "trigger",
  "platform_ordinary_admin_mutation_purposes_immutable",
  TABLE_NAME,
  `CREATE TRIGGER platform_ordinary_admin_mutation_purposes_immutable
BEFORE UPDATE ON platform_ordinary_admin_mutation_purposes
BEGIN
  SELECT RAISE(ABORT, 'ordinary Admin mutation purposes are immutable');
END`,
);

const RETAINED = schemaObject(
  "trigger",
  "platform_ordinary_admin_mutation_purposes_retained",
  TABLE_NAME,
  `CREATE TRIGGER platform_ordinary_admin_mutation_purposes_retained
BEFORE DELETE ON platform_ordinary_admin_mutation_purposes
BEGIN
  SELECT RAISE(ABORT, 'ordinary Admin mutation purposes are retained');
END`,
);

type OrdinaryAdminMutationPurposesV12ObjectInventory = readonly [
  OrdinaryAdminMutationPurposesV12TableObject,
  OrdinaryAdminMutationPurposesV12TriggerObject,
  OrdinaryAdminMutationPurposesV12TriggerObject,
  OrdinaryAdminMutationPurposesV12TriggerObject,
  OrdinaryAdminMutationPurposesV12TriggerObject,
];

export const ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS = Object.freeze([
  TABLE,
  BIRTH_EXACT,
  NO_REPLACE,
  IMMUTABLE,
  RETAINED,
]) satisfies OrdinaryAdminMutationPurposesV12ObjectInventory;

export const ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT: PublicationFragment =
  Object.freeze({
    name: "ordinary-admin-mutation-purposes-v12-schema",
    install(sql: PublicationMutationSql): void {
      for (const object of ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS) {
        sql.execute(object.sql);
      }
    },
  });

export class OrdinaryAdminMutationPurposesV12SchemaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OrdinaryAdminMutationPurposesV12SchemaError";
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
  const names = ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS.map(
    (object) => object.name,
  );
  const placeholders = names.map(() => "?").join(", ");
  return {
    sql: `SELECT type, name, tbl_name, sql
FROM ${schemaTable}
WHERE sql IS NOT NULL
  AND name NOT GLOB 'sqlite_*'
  AND (
    name COLLATE NOCASE IN (${placeholders})
    OR tbl_name COLLATE NOCASE IS ? COLLATE NOCASE
  )
ORDER BY type COLLATE BINARY, name COLLATE BINARY`,
    bindings: [...names, TABLE_NAME],
  };
}

/**
 * Assert this fragment's exact installation-phase manifest. Run before later
 * global fragments attach reverse-XOR or purpose-specific finalizer guards.
 */
export function assertOrdinaryAdminMutationPurposesV12Schema(
  read: PublicationReadSql,
): void {
  const databaseListShadow = read.queryOne<{ readonly name: unknown }>(
    `SELECT name
       FROM main.sqlite_schema
      WHERE name COLLATE NOCASE = 'pragma_database_list' COLLATE NOCASE
      LIMIT 1`,
  );
  if (databaseListShadow !== undefined) {
    throw new OrdinaryAdminMutationPurposesV12SchemaError(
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
    throw new OrdinaryAdminMutationPurposesV12SchemaError(
      `attached schemas are outside ordinary-Admin-purpose-v12 ownership: ${attached.map((database) => JSON.stringify(database.name)).join(", ")}`,
    );
  }

  const mainQuery = schemaScopeQuery("sqlite_schema");
  const actual = read.queryAll<SqliteSchemaRow>(mainQuery.sql, mainQuery.bindings);
  const expectedByFoldedName = new Map(
    ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS.map((object) => [
      object.name.toLowerCase(),
      object,
    ]),
  );
  const seen = new Set<string>();

  for (const row of actual) {
    const foldedName = row.name.toLowerCase();
    const expected = expectedByFoldedName.get(foldedName);
    if (expected === undefined) {
      throw new OrdinaryAdminMutationPurposesV12SchemaError(
        `unexpected ordinary-Admin-purpose-v12 object ${JSON.stringify(row.type)} ${JSON.stringify(row.name)} on ${JSON.stringify(row.tbl_name)}`,
      );
    }
    if (seen.has(foldedName)) {
      throw new OrdinaryAdminMutationPurposesV12SchemaError(
        `duplicate ordinary-Admin-purpose-v12 object name ${JSON.stringify(row.name)}`,
      );
    }
    seen.add(foldedName);
    if (
      row.type !== expected.type ||
      row.name !== expected.name ||
      row.tbl_name !== expected.table ||
      normalizeSqlStructure(row.sql) !== normalizeSqlStructure(expected.sql)
    ) {
      throw new OrdinaryAdminMutationPurposesV12SchemaError(
        `ordinary-Admin-purpose-v12 object does not match the manifest: ${JSON.stringify(expected.name)}`,
      );
    }
  }

  const missing = ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS
    .filter((object) => !seen.has(object.name.toLowerCase()))
    .map((object) => object.name);
  if (missing.length > 0) {
    throw new OrdinaryAdminMutationPurposesV12SchemaError(
      `missing ordinary-Admin-purpose-v12 objects: ${missing.join(", ")}`,
    );
  }

  const tempQuery = schemaScopeQuery("sqlite_temp_schema");
  const temporary = read.queryAll<SqliteSchemaRow>(tempQuery.sql, tempQuery.bindings);
  if (temporary.length > 0) {
    throw new OrdinaryAdminMutationPurposesV12SchemaError(
      `TEMP schema shadows ordinary-Admin-purpose-v12 ownership: ${temporary.map((row) => row.name).join(", ")}`,
    );
  }
}
