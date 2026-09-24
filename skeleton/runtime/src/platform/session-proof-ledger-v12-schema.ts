/**
 * Markerless authority-v12 Session proof-ledger fragment.
 *
 * This fragment owns only the retained Transcript and Workspace version-proof
 * ledgers and their local row-level append-only guards. Proof-birth authority, parent
 * history tables, Session selector guards, the global manifest, and the
 * production initializer belong to later publication fragments.
 */
import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";

export interface SessionProofLedgerV12SchemaObject {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

interface SessionProofLedgerV12TableObject extends SessionProofLedgerV12SchemaObject {
  readonly type: "table";
}

interface SessionProofLedgerV12TriggerObject extends SessionProofLedgerV12SchemaObject {
  readonly type: "trigger";
}

function schemaObject<const Type extends SessionProofLedgerV12SchemaObject["type"]>(
  type: Type,
  name: string,
  table: string,
  sql: string,
): Readonly<SessionProofLedgerV12SchemaObject & { readonly type: Type }> {
  return Object.freeze({ type, name, table, sql });
}

const TRANSCRIPT_TABLE = schemaObject(
  "table",
  "platform_session_transcript_versions",
  "platform_session_transcript_versions",
  `CREATE TABLE platform_session_transcript_versions (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  transcript_version INTEGER NOT NULL CHECK (transcript_version >= 0),
  committed_transcript_head TEXT COLLATE BINARY,
  publication_mutation_id TEXT COLLATE BINARY,
  PRIMARY KEY (org_id, agent_id, session_id, transcript_version),
  UNIQUE (
    org_id, agent_id, session_id, transcript_version, committed_transcript_head
  ),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, publication_mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (org_id, agent_id, session_id, committed_transcript_head)
    REFERENCES platform_transcript_entries(org_id, agent_id, session_id, entry_id),
  CHECK (
    (
      transcript_version = 0
      AND committed_transcript_head IS NULL
      AND publication_mutation_id IS NULL
    )
    OR (
      transcript_version > 0
      AND committed_transcript_head IS NOT NULL
      AND publication_mutation_id IS NOT NULL
    )
  )
) STRICT, WITHOUT ROWID`,
);

const TRANSCRIPT_IMMUTABLE = schemaObject(
  "trigger",
  "platform_session_transcript_version_immutable",
  "platform_session_transcript_versions",
  `CREATE TRIGGER platform_session_transcript_version_immutable
BEFORE UPDATE ON platform_session_transcript_versions
BEGIN
  SELECT RAISE(ABORT, 'platform Session Transcript versions are immutable');
END`,
);

const TRANSCRIPT_RETAINED = schemaObject(
  "trigger",
  "platform_session_transcript_version_retained",
  "platform_session_transcript_versions",
  `CREATE TRIGGER platform_session_transcript_version_retained
BEFORE DELETE ON platform_session_transcript_versions
BEGIN
  SELECT RAISE(ABORT, 'platform Session Transcript versions are retained');
END`,
);

const TRANSCRIPT_NO_REPLACE = schemaObject(
  "trigger",
  "platform_session_transcript_version_no_replace",
  "platform_session_transcript_versions",
  `CREATE TRIGGER platform_session_transcript_version_no_replace
BEFORE INSERT ON platform_session_transcript_versions
WHEN EXISTS (
  SELECT 1
  FROM platform_session_transcript_versions
  WHERE org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND transcript_version = NEW.transcript_version
)
BEGIN
  SELECT RAISE(ABORT, 'platform Session Transcript versions cannot be replaced');
END`,
);

const WORKSPACE_TABLE = schemaObject(
  "table",
  "platform_session_workspace_versions",
  "platform_session_workspace_versions",
  `CREATE TABLE platform_session_workspace_versions (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  workspace_version INTEGER NOT NULL CHECK (workspace_version >= 0),
  workspace_manifest_id TEXT COLLATE BINARY,
  workspace_state TEXT COLLATE BINARY NOT NULL,
  publication_mutation_id TEXT COLLATE BINARY,
  required_publication_status TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN workspace_version > 0 THEN 'COMMITTED' END
  ) VIRTUAL,
  PRIMARY KEY (org_id, agent_id, session_id, workspace_version),
  UNIQUE (org_id, agent_id, session_id, workspace_version, publication_mutation_id, workspace_state),
  UNIQUE (
    org_id, agent_id, session_id, workspace_version, workspace_manifest_id
  ),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, publication_mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (org_id, agent_id, session_id, workspace_manifest_id)
    REFERENCES platform_workspace_manifest_candidates(org_id, agent_id, session_id, manifest_id),
  FOREIGN KEY (publication_mutation_id, required_publication_status)
    REFERENCES mutations(turn_id, status) DEFERRABLE INITIALLY DEFERRED,
  CHECK (
    (
      workspace_version = 0
      AND workspace_manifest_id IS NULL
      AND workspace_state = 'ABSENT'
      AND publication_mutation_id IS NULL
    )
    OR (
      workspace_version > 0
      AND publication_mutation_id IS NOT NULL
      AND (
        (workspace_state = 'PRESENT' AND workspace_manifest_id IS NOT NULL)
        OR (
          workspace_state IN ('ABSENT', 'EXPIRED')
          AND workspace_manifest_id IS NULL
        )
      )
    )
  )
) STRICT, WITHOUT ROWID`,
);

const WORKSPACE_IMMUTABLE = schemaObject(
  "trigger",
  "platform_session_workspace_version_immutable",
  "platform_session_workspace_versions",
  `CREATE TRIGGER platform_session_workspace_version_immutable
BEFORE UPDATE ON platform_session_workspace_versions
BEGIN
  SELECT RAISE(ABORT, 'platform Session Workspace versions are immutable');
END`,
);

const WORKSPACE_RETAINED = schemaObject(
  "trigger",
  "platform_session_workspace_version_retained",
  "platform_session_workspace_versions",
  `CREATE TRIGGER platform_session_workspace_version_retained
BEFORE DELETE ON platform_session_workspace_versions
BEGIN
  SELECT RAISE(ABORT, 'platform Session Workspace versions are retained');
END`,
);

const WORKSPACE_NO_REPLACE = schemaObject(
  "trigger",
  "platform_session_workspace_version_no_replace",
  "platform_session_workspace_versions",
  `CREATE TRIGGER platform_session_workspace_version_no_replace
BEFORE INSERT ON platform_session_workspace_versions
WHEN EXISTS (
  SELECT 1
  FROM platform_session_workspace_versions
  WHERE org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND workspace_version = NEW.workspace_version
)
BEGIN
  SELECT RAISE(ABORT, 'platform Session Workspace versions cannot be replaced');
END`,
);

type SessionProofLedgerV12ObjectInventory = readonly [
  SessionProofLedgerV12TableObject,
  SessionProofLedgerV12TriggerObject,
  SessionProofLedgerV12TriggerObject,
  SessionProofLedgerV12TriggerObject,
  SessionProofLedgerV12TableObject,
  SessionProofLedgerV12TriggerObject,
  SessionProofLedgerV12TriggerObject,
  SessionProofLedgerV12TriggerObject,
];

export const SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS = Object.freeze([
  TRANSCRIPT_TABLE,
  TRANSCRIPT_IMMUTABLE,
  TRANSCRIPT_RETAINED,
  TRANSCRIPT_NO_REPLACE,
  WORKSPACE_TABLE,
  WORKSPACE_IMMUTABLE,
  WORKSPACE_RETAINED,
  WORKSPACE_NO_REPLACE,
]) satisfies SessionProofLedgerV12ObjectInventory;

export const SESSION_PROOF_LEDGER_V12_TABLE_NAMES: readonly string[] = Object.freeze([
  TRANSCRIPT_TABLE.name,
  WORKSPACE_TABLE.name,
]);

export const SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-proof-ledger-v12-schema",
  install(sql: PublicationMutationSql): void {
    for (const object of SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});

export class SessionProofLedgerV12SchemaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SessionProofLedgerV12SchemaError";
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
  const names = SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS.map((object) => object.name);
  const tables = SESSION_PROOF_LEDGER_V12_TABLE_NAMES;
  const placeholders = (values: readonly string[]): string => values.map(() => "?").join(", ");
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

/**
 * Assert the structurally exact proof-ledger manifest during its installation phase.
 * The installer owns creation order and tests pin its stored SQL bytes; this
 * assertion compares the completed local set using normalized SQL structure.
 *
 * Run this before later fragments attach proof-birth or other cross-authority
 * triggers to either ledger. The final global manifest, not this assertion,
 * closes a completed database.
 */
export function assertSessionProofLedgerV12Schema(read: PublicationReadSql): void {
  const mainQuery = schemaScopeQuery("sqlite_schema");
  const actual = read.queryAll<SqliteSchemaRow>(mainQuery.sql, mainQuery.bindings);
  const expectedByFoldedName = new Map(
    SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS.map((object) => [
      object.name.toLowerCase(),
      object,
    ]),
  );
  const seen = new Set<string>();

  for (const row of actual) {
    const foldedName = row.name.toLowerCase();
    const expected = expectedByFoldedName.get(foldedName);
    if (expected === undefined) {
      throw new SessionProofLedgerV12SchemaError(
        `unexpected Session-proof-ledger-v12 object ${JSON.stringify(row.type)} ${JSON.stringify(row.name)} on ${JSON.stringify(row.tbl_name)}`,
      );
    }
    if (seen.has(foldedName)) {
      throw new SessionProofLedgerV12SchemaError(
        `duplicate Session-proof-ledger-v12 object name ${JSON.stringify(row.name)}`,
      );
    }
    seen.add(foldedName);
    if (
      row.type !== expected.type ||
      row.name !== expected.name ||
      row.tbl_name !== expected.table ||
      normalizeSqlStructure(row.sql) !== normalizeSqlStructure(expected.sql)
    ) {
      throw new SessionProofLedgerV12SchemaError(
        `Session-proof-ledger-v12 object does not match the manifest: ${JSON.stringify(expected.name)}`,
      );
    }
  }

  const missing = SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS
    .filter((object) => !seen.has(object.name.toLowerCase()))
    .map((object) => object.name);
  if (missing.length > 0) {
    throw new SessionProofLedgerV12SchemaError(
      `missing Session-proof-ledger-v12 objects: ${missing.join(", ")}`,
    );
  }

  const tempQuery = schemaScopeQuery("sqlite_temp_schema");
  const temp = read.queryAll<SqliteSchemaRow>(tempQuery.sql, tempQuery.bindings);
  if (temp.length > 0) {
    throw new SessionProofLedgerV12SchemaError(
      `TEMP schema shadows Session-proof-ledger-v12 ownership: ${temp.map((row) => row.name).join(", ")}`,
    );
  }
}
