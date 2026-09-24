/**
 * Markerless authority-v12 Session-execution seam.
 *
 * This fragment owns only the exact Session authority row and its local
 * structural guards. Parent authority tables, cross-authority late guards,
 * seeds, markers, the global manifest, and the production initializer belong
 * to later publication fragments.
 */
import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";

export interface SessionExecutionV12SchemaObject {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

export const SESSION_EXECUTION_V12_SCHEMA_LIMITS = Object.freeze({
  cwdBytes: 4_096,
  agentEnvJsonBytes: 65_536,
  agentEnvEntries: 256,
});

export const SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL =
  "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";

function schemaObject(
  type: SessionExecutionV12SchemaObject["type"],
  name: string,
  table: string,
  sql: string,
): SessionExecutionV12SchemaObject {
  return Object.freeze({ type, name, table, sql });
}

const safeAgentEnvJsonSql = (reference: "NEW" | "agent_env_json"): string => {
  const value = reference === "NEW" ? "NEW.agent_env_json" : reference;
  return `CASE
    WHEN json_valid(${value})
      THEN CASE WHEN json_type(${value}) = 'object' THEN ${value} ELSE '{}' END
    ELSE '{}'
  END`;
};

const isAgentEnvJsonObjectSql = (reference: "NEW" | "agent_env_json"): string => {
  const value = reference === "NEW" ? "NEW.agent_env_json" : reference;
  return `CASE
    WHEN json_valid(${value}) THEN json_type(${value}) = 'object'
    ELSE 0
  END`;
};

const changedText = (column: string): string =>
  `CAST(NEW.${column} AS BLOB) IS NOT CAST(OLD.${column} AS BLOB)`;
const sameText = (column: string): string =>
  `CAST(NEW.${column} AS BLOB) IS CAST(OLD.${column} AS BLOB)`;
const changedInteger = (column: string): string => `NEW.${column} IS NOT OLD.${column}`;
const sameInteger = (column: string): string => `NEW.${column} IS OLD.${column}`;

const PAYLOAD_COMPARISONS = Object.freeze([
  ["lifecycle_state", "text"],
  ["prepared_route_id", "text"],
  ["current_route_id", "text"],
  ["current_generation", "integer"],
  ["next_generation", "integer"],
  ["admission_state", "text"],
  ["last_lifecycle_reconciliation_id", "text"],
  ["current_turn_id", "text"],
  ["current_admin_operation_id", "text"],
  ["committed_transcript_head", "text"],
  ["transcript_version", "integer"],
  ["workspace_manifest_id", "text"],
  ["workspace_version", "integer"],
  ["cwd", "text"],
  ["agent_env_json", "text"],
  ["workspace_last_used_at_ms", "integer"],
  ["workspace_last_use_mutation_id", "text"],
] as const);

const payloadUnchangedSql = PAYLOAD_COMPARISONS.map(([column, type]) =>
  type === "text" ? sameText(column) : sameInteger(column)
).join("\n      AND ");

const payloadChangedSql = PAYLOAD_COMPARISONS.map(([column, type]) =>
  type === "text" ? changedText(column) : changedInteger(column)
).join("\n      OR ");

const safeNewAgentEnvJson = safeAgentEnvJsonSql("NEW");
const selectedTranscriptProofMatchesNewSql = `EXISTS (
    SELECT 1
    FROM platform_session_transcript_versions AS proof
    WHERE proof.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND proof.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND proof.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND proof.transcript_version IS NEW.transcript_version
      AND proof.committed_transcript_head COLLATE BINARY
            IS NEW.committed_transcript_head COLLATE BINARY
  )`;
const selectedWorkspaceProofMatchesNewSql = `EXISTS (
    SELECT 1
    FROM platform_session_workspace_versions AS proof
    WHERE proof.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND proof.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND proof.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND proof.workspace_version IS NEW.workspace_version
      AND proof.workspace_manifest_id COLLATE BINARY
            IS NEW.workspace_manifest_id COLLATE BINARY
      AND (proof.workspace_state <> 'PRESENT'
        OR (NEW.workspace_last_used_at_ms IS NOT NULL AND NEW.workspace_last_use_mutation_id IS NOT NULL))
      AND (NEW.lifecycle_state <> 'EXPIRED' OR proof.workspace_state = 'EXPIRED')
  )`;

const TABLE_OBJECTS: readonly SessionExecutionV12SchemaObject[] = Object.freeze([
  schemaObject(
    "table",
    "platform_session_execution",
    "platform_session_execution",
    `CREATE TABLE platform_session_execution (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  lifecycle_state TEXT COLLATE BINARY NOT NULL CHECK (
    lifecycle_state IN ('NEW', 'RESTORING', 'HOT', 'WARM', 'CAPTURING', 'COLD', 'EXPIRED', 'FAILED')
  ),
  prepared_route_id TEXT COLLATE BINARY,
  current_route_id TEXT COLLATE BINARY,
  current_generation INTEGER,
  next_generation INTEGER NOT NULL CHECK (next_generation > 0),
  admission_state TEXT COLLATE BINARY NOT NULL CHECK (admission_state IN ('OPEN', 'DRAINING')),
  last_lifecycle_reconciliation_id TEXT COLLATE BINARY,
  current_turn_id TEXT COLLATE BINARY,
  current_admin_operation_id TEXT COLLATE BINARY,
  committed_transcript_head TEXT COLLATE BINARY,
  transcript_version INTEGER NOT NULL CHECK (transcript_version >= 0),
  workspace_manifest_id TEXT COLLATE BINARY,
  workspace_version INTEGER NOT NULL CHECK (workspace_version >= 0),
  cwd TEXT COLLATE BINARY NOT NULL CHECK (
    typeof(cwd) = 'text'
    AND length(CAST(cwd AS BLOB)) BETWEEN 1 AND ${SESSION_EXECUTION_V12_SCHEMA_LIMITS.cwdBytes}
    AND instr(cwd, char(0)) = 0
    AND (
      cwd = '/workspace'
      OR (
        substr(cwd, 1, 11) = '/workspace/'
        AND substr(cwd, -1) <> '/'
        AND instr(cwd, '//') = 0
        AND instr(cwd, '/./') = 0
        AND instr(cwd, '/../') = 0
        AND substr(cwd, -2) <> '/.'
        AND substr(cwd, -3) <> '/..'
      )
    )
  ),
  agent_env_json TEXT COLLATE BINARY NOT NULL CHECK (
    typeof(agent_env_json) = 'text'
    AND length(CAST(agent_env_json AS BLOB)) BETWEEN 2 AND ${SESSION_EXECUTION_V12_SCHEMA_LIMITS.agentEnvJsonBytes}
    AND instr(agent_env_json, char(0)) = 0
    AND json_valid(agent_env_json)
    AND ${isAgentEnvJsonObjectSql("agent_env_json")}
  ),
  row_version INTEGER NOT NULL CHECK (row_version >= 0),
  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= 0),
  ownerless_restoring_session_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN lifecycle_state='RESTORING' AND current_turn_id IS NULL AND current_admin_operation_id IS NULL
      AND admission_state='OPEN' THEN session_id END
  ) VIRTUAL,
  workspace_last_used_at_ms INTEGER,
  workspace_last_use_mutation_id TEXT COLLATE BINARY,
  PRIMARY KEY (org_id, agent_id, session_id),
  UNIQUE (org_id, agent_id, session_id, current_turn_id),
  UNIQUE (org_id, agent_id, session_id, ownerless_restoring_session_id),
  UNIQUE (org_id, agent_id, session_id, current_admin_operation_id),
  UNIQUE (org_id, agent_id, session_id, row_version),
  UNIQUE (org_id, agent_id, session_id, prepared_route_id),
  UNIQUE (org_id, agent_id, session_id, current_route_id),
  UNIQUE (org_id, agent_id, session_id, lifecycle_state),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, prepared_route_id)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id),
  FOREIGN KEY (org_id, agent_id, session_id, current_route_id, current_generation)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation),
  FOREIGN KEY (org_id, agent_id, session_id, current_turn_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, current_admin_operation_id)
    REFERENCES mutations(org_id, agent_id, session_id, running_admin_operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, transcript_version)
    REFERENCES platform_session_transcript_versions(org_id, agent_id, session_id, transcript_version),
  FOREIGN KEY (org_id, agent_id, session_id, transcript_version, committed_transcript_head)
    REFERENCES platform_session_transcript_versions(
      org_id, agent_id, session_id, transcript_version, committed_transcript_head
    ),
  FOREIGN KEY (org_id, agent_id, session_id, workspace_version)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, workspace_version, workspace_manifest_id)
    REFERENCES platform_session_workspace_versions(
      org_id, agent_id, session_id, workspace_version, workspace_manifest_id
    ),
  FOREIGN KEY (org_id, agent_id, session_id, last_lifecycle_reconciliation_id)
    REFERENCES platform_session_lifecycle_reconciliations(
      org_id, agent_id, session_id, reconciliation_id
    ) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, workspace_last_use_mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
    (workspace_last_used_at_ms IS NULL AND workspace_last_use_mutation_id IS NULL)
    OR (typeof(workspace_last_used_at_ms) = 'integer' AND workspace_last_used_at_ms >= 0
      AND workspace_last_use_mutation_id IS NOT NULL
      AND length(CAST(workspace_last_use_mutation_id AS BLOB)) = 36
      AND substr(workspace_last_use_mutation_id, 9, 1) = '-'
      AND substr(workspace_last_use_mutation_id, 14, 1) = '-'
      AND substr(workspace_last_use_mutation_id, 19, 1) = '-'
      AND substr(workspace_last_use_mutation_id, 24, 1) = '-'
      AND substr(workspace_last_use_mutation_id, 15, 1) = '4'
      AND substr(workspace_last_use_mutation_id, 20, 1) GLOB '[89ab]'
      AND length(replace(workspace_last_use_mutation_id, '-', '')) = 32
      AND replace(workspace_last_use_mutation_id, '-', '') NOT GLOB '*[^0-9a-f]*')
  ),
  CHECK (
    (
      lifecycle_state IN ('NEW', 'WARM', 'COLD', 'EXPIRED', 'FAILED')
      AND prepared_route_id IS NULL
      AND current_route_id IS NULL
      AND current_generation IS NULL
    )
    OR (
      lifecycle_state = 'RESTORING'
      AND prepared_route_id IS NOT NULL
      AND current_route_id IS NULL
      AND current_generation IS NULL
    )
    OR (
      lifecycle_state IN ('HOT', 'CAPTURING')
      AND prepared_route_id IS NULL
      AND current_route_id IS NOT NULL
      AND current_generation IS NOT NULL
      AND current_generation > 0
    )
  ),
  CHECK (
    prepared_route_id IS NULL
    OR current_route_id IS NULL
    OR CAST(prepared_route_id AS BLOB) <> CAST(current_route_id AS BLOB)
  ),
  CHECK (current_generation IS NULL OR next_generation > current_generation),
  CHECK (current_turn_id IS NULL OR current_admin_operation_id IS NULL),
  CHECK (
    admission_state = 'OPEN'
    OR (admission_state = 'DRAINING' AND current_turn_id IS NULL AND current_admin_operation_id IS NOT NULL)
  ),
  CHECK (lifecycle_state <> 'FAILED' OR last_lifecycle_reconciliation_id IS NOT NULL),
  CHECK (
    (transcript_version = 0 AND committed_transcript_head IS NULL)
    OR (transcript_version > 0 AND committed_transcript_head IS NOT NULL)
  ),
  CHECK (workspace_version > 0 OR workspace_manifest_id IS NULL)
) STRICT, WITHOUT ROWID`,
  ),
]);

const TRIGGER_OBJECTS: readonly SessionExecutionV12SchemaObject[] = Object.freeze([
  schemaObject(
    "trigger",
    "platform_session_execution_birth_shape",
    "platform_session_execution",
    `CREATE TRIGGER platform_session_execution_birth_shape
BEFORE INSERT ON platform_session_execution
WHEN NOT (
  NEW.lifecycle_state COLLATE BINARY IS 'NEW'
  AND NEW.prepared_route_id IS NULL
  AND NEW.current_route_id IS NULL
  AND NEW.current_generation IS NULL
  AND NEW.next_generation IS 1
  AND NEW.admission_state COLLATE BINARY IS 'OPEN'
  AND NEW.last_lifecycle_reconciliation_id IS NULL
  AND NEW.current_turn_id IS NULL
  AND NEW.current_admin_operation_id IS NULL
  AND NEW.committed_transcript_head IS NULL
  AND NEW.transcript_version IS 0
  AND ${selectedTranscriptProofMatchesNewSql}
  AND NEW.workspace_manifest_id IS NULL
  AND NEW.workspace_version IS 0
  AND NEW.workspace_last_used_at_ms IS NULL
  AND NEW.workspace_last_use_mutation_id IS NULL
  AND ${selectedWorkspaceProofMatchesNewSql}
  AND NEW.cwd COLLATE BINARY IS '/workspace'
  AND NEW.agent_env_json COLLATE BINARY IS '{}'
  AND NEW.row_version IS 0
  AND NEW.updated_at_ms IS ${SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL}
)
BEGIN
  SELECT RAISE(ABORT, 'platform Session execution birth shape mismatch');
END`,
  ),

  schemaObject(
    "trigger",
    "platform_session_execution_update_shape",
    "platform_session_execution",
    `CREATE TRIGGER platform_session_execution_update_shape
BEFORE UPDATE ON platform_session_execution
WHEN NOT (
  ${sameText("org_id")}
  AND ${sameText("agent_id")}
  AND ${sameText("session_id")}
  AND ${selectedTranscriptProofMatchesNewSql}
  AND ${selectedWorkspaceProofMatchesNewSql}
  AND NEW.next_generation >= OLD.next_generation
  AND NEW.transcript_version >= OLD.transcript_version
  AND NEW.workspace_version >= OLD.workspace_version
  AND (OLD.workspace_last_used_at_ms IS NULL
    OR (NEW.workspace_last_used_at_ms IS NOT NULL AND NEW.workspace_last_used_at_ms >= OLD.workspace_last_used_at_ms))
  AND (
    (
      (
        (
          OLD.lifecycle_state COLLATE BINARY IS 'RESTORING'
          AND NEW.lifecycle_state COLLATE BINARY IS 'FAILED'
        )
        OR (
          OLD.lifecycle_state COLLATE BINARY IS 'FAILED'
          AND NEW.lifecycle_state COLLATE BINARY IS 'RESTORING'
        )
      )
      AND NEW.last_lifecycle_reconciliation_id IS NOT NULL
      AND ${changedText("last_lifecycle_reconciliation_id")}
    )
    OR (
      (OLD.lifecycle_state COLLATE BINARY IS 'FAILED')
        IS (NEW.lifecycle_state COLLATE BINARY IS 'FAILED')
      AND ${sameText("last_lifecycle_reconciliation_id")}
    )
  )
  AND CASE
    WHEN ${sameText("agent_env_json")} THEN 1
    WHEN typeof(NEW.agent_env_json) <> 'text'
      OR length(CAST(NEW.agent_env_json AS BLOB)) NOT BETWEEN 2
        AND ${SESSION_EXECUTION_V12_SCHEMA_LIMITS.agentEnvJsonBytes}
      OR instr(NEW.agent_env_json, char(0)) <> 0
      THEN 0
    ELSE (
      ${isAgentEnvJsonObjectSql("NEW")}
      AND (SELECT COUNT(*) FROM json_each(${safeNewAgentEnvJson})) <= ${SESSION_EXECUTION_V12_SCHEMA_LIMITS.agentEnvEntries}
      AND NOT EXISTS (
        SELECT 1
        FROM json_each(${safeNewAgentEnvJson}) AS item
        WHERE item.type COLLATE BINARY IS NOT 'text'
          OR item.key IS NULL
          OR instr(item.key, char(0)) <> 0
          OR item.value IS NULL
          OR instr(item.value, char(0)) <> 0
          OR substr(item.key, 1, 1) NOT GLOB '[A-Za-z_]'
          OR substr(item.key, 2) GLOB '*[^A-Za-z0-9_]*'
      )
      AND (
        SELECT COUNT(*) = COUNT(DISTINCT CAST(item.key AS BLOB))
        FROM json_each(${safeNewAgentEnvJson}) AS item
      )
    )
  END
  AND (
    (
      ${payloadUnchangedSql}
      AND NEW.row_version IS OLD.row_version
      AND NEW.updated_at_ms IS OLD.updated_at_ms
    )
    OR (
      (
        ${payloadChangedSql}
      )
      AND OLD.row_version < 9223372036854775807
      AND NEW.row_version IS OLD.row_version + 1
      AND NEW.updated_at_ms IS max(
        OLD.updated_at_ms,
        ${SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL}
      )
    )
  )
)
BEGIN
  SELECT RAISE(ABORT, 'platform Session execution update shape mismatch');
END`,
  ),

  schemaObject(
    "trigger",
    "platform_session_execution_no_replace",
    "platform_session_execution",
    `CREATE TRIGGER platform_session_execution_no_replace
BEFORE INSERT ON platform_session_execution
WHEN EXISTS (
  SELECT 1
  FROM platform_session_execution
  WHERE org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'platform Session execution cannot be replaced');
END`,
  ),

  schemaObject(
    "trigger",
    "platform_session_execution_retained",
    "platform_session_execution",
    `CREATE TRIGGER platform_session_execution_retained
BEFORE DELETE ON platform_session_execution
BEGIN
  SELECT RAISE(ABORT, 'platform Session execution is retained');
END`,
  ),
]);

export const SESSION_EXECUTION_V12_SCHEMA_OBJECTS: readonly SessionExecutionV12SchemaObject[] =
  Object.freeze([...TABLE_OBJECTS, ...TRIGGER_OBJECTS]);

export const SESSION_EXECUTION_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-execution-v12-schema",
  install(sql: PublicationMutationSql): void {
    for (const object of SESSION_EXECUTION_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});

export class SessionExecutionV12SchemaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SessionExecutionV12SchemaError";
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
  const names = SESSION_EXECUTION_V12_SCHEMA_OBJECTS.map((object) => object.name);
  const placeholders = names.map(() => "?").join(", ");
  return {
    sql: `SELECT type, name, tbl_name, sql
FROM ${schemaTable}
WHERE sql IS NOT NULL
  AND name NOT GLOB 'sqlite_*'
  AND (
    name COLLATE NOCASE IN (${placeholders})
    OR tbl_name COLLATE NOCASE = 'platform_session_execution'
  )
ORDER BY type COLLATE BINARY, name COLLATE BINARY`,
    bindings: names,
  };
}

/**
 * Assert the exact local seam during its installation phase.
 *
 * Run this before later fragments attach cross-authority triggers. The final
 * global manifest, not this assertion, closes a completed database.
 */
export function assertSessionExecutionV12Schema(read: PublicationReadSql): void {
  const mainQuery = schemaScopeQuery("sqlite_schema");
  const actual = read.queryAll<SqliteSchemaRow>(mainQuery.sql, mainQuery.bindings);
  const expectedByFoldedName = new Map(
    SESSION_EXECUTION_V12_SCHEMA_OBJECTS.map((object) => [object.name.toLowerCase(), object]),
  );
  const seen = new Set<string>();

  for (const row of actual) {
    const foldedName = row.name.toLowerCase();
    const expected = expectedByFoldedName.get(foldedName);
    if (expected === undefined) {
      throw new SessionExecutionV12SchemaError(
        `unexpected Session-execution-v12 object ${JSON.stringify(row.type)} ${JSON.stringify(row.name)} on ${JSON.stringify(row.tbl_name)}`,
      );
    }
    if (seen.has(foldedName)) {
      throw new SessionExecutionV12SchemaError(
        `duplicate Session-execution-v12 object name ${JSON.stringify(row.name)}`,
      );
    }
    seen.add(foldedName);
    if (
      row.type !== expected.type ||
      row.name !== expected.name ||
      row.tbl_name !== expected.table ||
      normalizeSqlStructure(row.sql) !== normalizeSqlStructure(expected.sql)
    ) {
      throw new SessionExecutionV12SchemaError(
        `Session-execution-v12 object does not match the manifest: ${JSON.stringify(expected.name)}`,
      );
    }
  }

  const missing = SESSION_EXECUTION_V12_SCHEMA_OBJECTS
    .filter((object) => !seen.has(object.name.toLowerCase()))
    .map((object) => object.name);
  if (missing.length > 0) {
    throw new SessionExecutionV12SchemaError(
      `missing Session-execution-v12 objects: ${missing.join(", ")}`,
    );
  }

  const tempQuery = schemaScopeQuery("sqlite_temp_schema");
  const temp = read.queryAll<SqliteSchemaRow>(tempQuery.sql, tempQuery.bindings);
  if (temp.length > 0) {
    throw new SessionExecutionV12SchemaError(
      `TEMP schema shadows Session-execution-v12 ownership: ${temp.map((row) => row.name).join(", ")}`,
    );
  }
}

if (TABLE_OBJECTS.length !== 1 || TRIGGER_OBJECTS.length !== 4 || SESSION_EXECUTION_V12_SCHEMA_OBJECTS.length !== 5) {
  throw new Error("Session-execution-v12 manifest must contain exactly 1 table and 4 triggers");
}
