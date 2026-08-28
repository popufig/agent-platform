// Historical markerless predecessor only. Decisions #43–#44 supersede this module's turn_id primary key,
// DRAINING mutation phase, and mutations_phase_monotonic trigger. It supplies zero evidence for the final
// fresh-v12 mutation root/link composition and must be replaced without a compatibility path.
import type { DatabaseSync } from "node:sqlite";

import { assertScopeClaimRecoveryAuthoritySchemaV12 } from "./scope-claim-recovery-authority-schema-v12.ts";
import {
  assertNoTemporaryAuthorityObjects,
  compactSqlStructure,
  normalizeSqlStructure,
} from "./sqlite-schema-sql.ts";

type SqlRow = Record<string, null | number | bigint | string | Uint8Array>;

type RequiredColumn = readonly [
  name: string,
  type: "TEXT" | "INTEGER" | "BLOB",
  notNull: 0 | 1,
  primaryKey?: 0 | 1,
];

type SchemaObject = Readonly<{
  type: "trigger";
  name: string;
  tableName: "mutations";
  sql: string;
}>;

const SQLITE_NOW_MS = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";

const MUTATIONS_AUTHORITY_MATRIX_CHECK_SQL = `
  CHECK (
    (
      kind = 'TURN'
      AND status IN (
        'RUNNING', 'COMMITTING', 'COMMITTED',
        'ABORTED_STALE', 'ABORTED_EXPIRED', 'ABORTED_CRASH', 'FAILED'
      )
      AND expected_route_id IS NULL
      AND expected_generation IS NULL
      AND expected_row_version IS NULL
      AND phase IS NULL
      AND scope_claim_id IS NULL
      AND scope_claim_epoch IS NULL
      AND scope_claim_scope_id IS NULL
      AND scope_claim_child_ordinal IS NULL
    )
    OR
    (
      kind = 'ADMIN'
      AND status IN ('RUNNING', 'COMMITTED', 'ABORTED', 'EXPIRED')
      AND (
        (expected_route_id IS NULL AND expected_generation IS NULL)
        OR (
          expected_route_id IS NOT NULL
          AND expected_generation IS NOT NULL
          AND expected_generation > 0
        )
      )
      AND expected_row_version IS NOT NULL
      AND typeof(expected_row_version) = 'integer'
      AND expected_row_version >= 0
      AND phase IN ('DRAINING', 'EXCLUSIVE')
      AND (
        (
          scope_claim_id IS NULL
          AND scope_claim_epoch IS NULL
          AND scope_claim_scope_id IS NULL
          AND scope_claim_child_ordinal IS NULL
        )
        OR
        (
          scope_claim_id IS NOT NULL
          AND scope_claim_epoch IS NOT NULL
          AND scope_claim_scope_id IS NOT NULL
          AND scope_claim_child_ordinal IS NOT NULL
          AND scope_claim_epoch > 0
          AND scope_claim_child_ordinal > 0
          AND expected_route_id IS NOT NULL
          AND expected_generation IS NOT NULL
          AND phase = 'EXCLUSIVE'
        )
      )
    )
  )
`;

const MUTATIONS_AUTHORITY_FRAGMENT_SQL = `
  kind TEXT NOT NULL CHECK (kind IN ('TURN', 'ADMIN')),
  purpose TEXT NOT NULL,
  status TEXT NOT NULL,
  expected_route_id TEXT,
  expected_generation INTEGER,
  expected_row_version INTEGER,
  phase TEXT,
  scope_claim_id TEXT,
  scope_claim_epoch INTEGER,
  scope_claim_scope_id TEXT,
  scope_claim_child_ordinal INTEGER,
  ${MUTATIONS_AUTHORITY_MATRIX_CHECK_SQL}
`;

const MUTATIONS_LIFECYCLE_CHILD_FOREIGN_KEY_SQL = `
  FOREIGN KEY (
    scope_claim_id, scope_claim_epoch,
    scope_claim_scope_id, scope_claim_child_ordinal
  ) REFERENCES fleet_scope_lifecycle_child_ref (
    scope_claim_id, scope_claim_epoch, scope_id, child_ordinal
  )
`;

const MUTATIONS_SESSION_FOREIGN_KEY_SQL = `
  FOREIGN KEY (org_id, agent_id, session_id)
  REFERENCES platform_session_execution (org_id, agent_id, session_id)
`;

const MUTATIONS_EXPECTED_ROUTE_FOREIGN_KEY_SQL = `
  FOREIGN KEY (expected_route_id)
  REFERENCES route_generations (route_id)
`;

const ONE_RUNNING_MUTATION_INDEX_SQL = `
  CREATE UNIQUE INDEX one_running_mutation_per_session
  ON mutations (org_id, agent_id, session_id)
  WHERE status = 'RUNNING'
`;

const TRIGGER_SQL = Object.freeze({
  mutations_claim_owned_parent_running: `
    CREATE TRIGGER mutations_claim_owned_parent_running
    BEFORE INSERT ON mutations
    WHEN NEW.scope_claim_id IS NOT NULL
      AND (
        NEW.kind COLLATE BINARY IS NOT 'ADMIN'
        OR NEW.phase COLLATE BINARY IS NOT 'EXCLUSIVE'
        OR NEW.status COLLATE BINARY IS NOT 'RUNNING'
        OR NOT EXISTS (
          SELECT 1
          FROM fleet_scope_lifecycle_child_ref l
          JOIN fleet_scope_command_claim c
            ON c.claim_id COLLATE BINARY = l.scope_claim_id COLLATE BINARY
           AND c.claim_epoch = l.scope_claim_epoch
           AND c.scope_id COLLATE BINARY = l.scope_id COLLATE BINARY
           AND c.kind COLLATE BINARY = l.scope_claim_kind COLLATE BINARY
           AND c.claim_shape COLLATE BINARY = l.scope_claim_shape COLLATE BINARY
          WHERE l.scope_claim_id COLLATE BINARY = NEW.scope_claim_id COLLATE BINARY
            AND l.scope_claim_epoch = NEW.scope_claim_epoch
            AND l.scope_id COLLATE BINARY = NEW.scope_claim_scope_id COLLATE BINARY
            AND l.child_ordinal = NEW.scope_claim_child_ordinal
            AND c.state COLLATE BINARY = 'RUNNING'
            AND c.owner_deployment_epoch = (
              SELECT deployment_epoch
              FROM platform_authority_state
              WHERE singleton = 1
            )
            AND c.lease_deadline_at_ms > ${SQLITE_NOW_MS}
            AND (
              (
                l.child_kind COLLATE BINARY = 'DRAIN'
                AND NEW.purpose COLLATE BINARY IN (
                  'SCOPE_DRAIN', 'ROUTE_RETIRE', 'WORKSPACE_CAPTURE'
                )
                AND EXISTS (
                  SELECT 1
                  FROM scope_drains d
                  JOIN route_generations r
                    ON r.batch_id COLLATE BINARY = d.batch_id COLLATE BINARY
                   AND r.scope_id COLLATE BINARY = d.scope_id COLLATE BINARY
                  JOIN platform_session_execution s
                    ON s.org_id COLLATE BINARY = r.org_id COLLATE BINARY
                   AND s.agent_id COLLATE BINARY = r.agent_id COLLATE BINARY
                   AND s.session_id COLLATE BINARY = r.session_id COLLATE BINARY
                  WHERE d.drain_id COLLATE BINARY = l.drain_id COLLATE BINARY
                    AND d.scope_id COLLATE BINARY = l.scope_id COLLATE BINARY
                    AND d.scope_claim_id COLLATE BINARY = l.scope_claim_id COLLATE BINARY
                    AND d.scope_claim_epoch = l.scope_claim_epoch
                    AND d.scope_claim_kind COLLATE BINARY = l.scope_claim_kind COLLATE BINARY
                    AND d.scope_claim_shape COLLATE BINARY = l.scope_claim_shape COLLATE BINARY
                    AND d.scope_claim_child_ordinal = l.child_ordinal
                    AND d.scope_claim_child_kind COLLATE BINARY = l.child_kind COLLATE BINARY
                    AND d.state COLLATE BINARY = 'DRAINING'
                    AND r.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
                    AND r.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
                    AND r.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
                    AND r.state COLLATE BINARY = 'DRAINING'
                    AND NEW.expected_route_id COLLATE BINARY = r.route_id COLLATE BINARY
                    AND NEW.expected_generation = r.generation
                    AND NEW.expected_row_version = s.row_version
                    AND s.prepared_route_id IS NULL
                    AND s.current_route_id COLLATE BINARY = r.route_id COLLATE BINARY
                    AND s.current_generation = r.generation
                )
              )
              OR
              (
                l.child_kind COLLATE BINARY = 'STARTUP_BATCH'
                AND EXISTS (
                  SELECT 1
                  FROM route_batches b
                  JOIN route_generations r
                    ON r.batch_id COLLATE BINARY = b.batch_id COLLATE BINARY
                   AND r.scope_id COLLATE BINARY = b.scope_id COLLATE BINARY
                  JOIN platform_session_execution s
                    ON s.org_id COLLATE BINARY = r.org_id COLLATE BINARY
                   AND s.agent_id COLLATE BINARY = r.agent_id COLLATE BINARY
                   AND s.session_id COLLATE BINARY = r.session_id COLLATE BINARY
                  WHERE b.batch_id COLLATE BINARY = l.batch_id COLLATE BINARY
                    AND b.scope_id COLLATE BINARY = l.scope_id COLLATE BINARY
                    AND b.scope_claim_id COLLATE BINARY = l.scope_claim_id COLLATE BINARY
                    AND b.scope_claim_epoch = l.scope_claim_epoch
                    AND b.scope_claim_kind COLLATE BINARY = l.scope_claim_kind COLLATE BINARY
                    AND b.scope_claim_shape COLLATE BINARY = l.scope_claim_shape COLLATE BINARY
                    AND b.scope_claim_child_ordinal = l.child_ordinal
                    AND b.scope_claim_child_kind COLLATE BINARY = l.child_kind COLLATE BINARY
                    AND (
                      (NEW.purpose COLLATE BINARY IN ('STARTUP', 'RESTORE')
                        AND b.state COLLATE BINARY = 'PREPARED')
                      OR (NEW.purpose COLLATE BINARY = 'CLEANUP'
                        AND b.state COLLATE BINARY = 'CLEANING')
                    )
                    AND r.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
                    AND r.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
                    AND r.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
                    AND r.state COLLATE BINARY = 'PREPARED'
                    AND NEW.expected_route_id COLLATE BINARY = r.route_id COLLATE BINARY
                    AND NEW.expected_generation = r.generation
                    AND NEW.expected_row_version = s.row_version
                    AND s.prepared_route_id COLLATE BINARY = r.route_id COLLATE BINARY
                    AND s.current_route_id IS NULL
                    AND s.current_generation IS NULL
                )
              )
            )
        )
        OR EXISTS (
          SELECT 1
          FROM mutations m
          WHERE m.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
            AND m.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
            AND m.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
            AND m.status COLLATE BINARY IN ('RUNNING', 'COMMITTING')
        )
      )
    BEGIN
      SELECT RAISE(ABORT, 'claim-owned mutation is not executable');
    END
  `,
  mutations_scope_claim_parent_immutable: `
    CREATE TRIGGER mutations_scope_claim_parent_immutable
    BEFORE UPDATE OF scope_claim_id, scope_claim_epoch,
                     scope_claim_scope_id, scope_claim_child_ordinal
    ON mutations
    WHEN NEW.scope_claim_id COLLATE BINARY IS NOT OLD.scope_claim_id COLLATE BINARY
      OR NEW.scope_claim_epoch IS NOT OLD.scope_claim_epoch
      OR NEW.scope_claim_scope_id COLLATE BINARY
         IS NOT OLD.scope_claim_scope_id COLLATE BINARY
      OR NEW.scope_claim_child_ordinal IS NOT OLD.scope_claim_child_ordinal
    BEGIN
      SELECT RAISE(ABORT, 'mutation scope claim parent is immutable');
    END
  `,
  mutations_claim_owned_retained: `
    CREATE TRIGGER mutations_claim_owned_retained
    BEFORE DELETE ON mutations
    WHEN OLD.scope_claim_id IS NOT NULL
    BEGIN
      SELECT RAISE(ABORT, 'claim-owned mutation is retained');
    END
  `,
  mutations_claim_owned_status_terminal: `
    CREATE TRIGGER mutations_claim_owned_status_terminal
    BEFORE UPDATE OF status ON mutations
    WHEN OLD.scope_claim_id IS NOT NULL
      AND OLD.status COLLATE BINARY IN ('COMMITTED', 'ABORTED', 'EXPIRED')
      AND NEW.status COLLATE BINARY IS NOT OLD.status COLLATE BINARY
    BEGIN
      SELECT RAISE(ABORT, 'claim-owned terminal mutation status is immutable');
    END
  `,
  mutations_authority_identity_immutable: `
    CREATE TRIGGER mutations_authority_identity_immutable
    BEFORE UPDATE OF turn_id, org_id, agent_id, session_id,
                     kind, purpose, expected_route_id,
                     expected_generation, expected_row_version
    ON mutations
    WHEN NEW.turn_id COLLATE BINARY IS NOT OLD.turn_id COLLATE BINARY
      OR NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
      OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
      OR NEW.session_id COLLATE BINARY IS NOT OLD.session_id COLLATE BINARY
      OR NEW.kind COLLATE BINARY IS NOT OLD.kind COLLATE BINARY
      OR NEW.purpose COLLATE BINARY IS NOT OLD.purpose COLLATE BINARY
      OR NEW.expected_route_id COLLATE BINARY
         IS NOT OLD.expected_route_id COLLATE BINARY
      OR NEW.expected_generation IS NOT OLD.expected_generation
      OR NEW.expected_row_version IS NOT OLD.expected_row_version
    BEGIN
      SELECT RAISE(ABORT, 'mutation authority identity is immutable');
    END
  `,
  mutations_phase_monotonic: `
    CREATE TRIGGER mutations_phase_monotonic
    BEFORE UPDATE OF phase ON mutations
    WHEN NOT (
      NEW.phase COLLATE BINARY IS OLD.phase COLLATE BINARY
      OR (
        OLD.kind COLLATE BINARY = 'ADMIN'
        AND NEW.kind COLLATE BINARY = 'ADMIN'
        AND OLD.phase COLLATE BINARY = 'DRAINING'
        AND NEW.phase COLLATE BINARY = 'EXCLUSIVE'
      )
    )
    BEGIN
      SELECT RAISE(ABORT, 'mutation phase transition is not monotonic');
    END
  `,
});

const SCHEMA_OBJECTS: readonly SchemaObject[] = Object.freeze(
  Object.entries(TRIGGER_SQL).map(([name, sql]) => ({
    type: "trigger" as const,
    name,
    tableName: "mutations" as const,
    sql,
  })),
);

export const MUTATION_LINK_AUTHORITY_SCHEMA_V12_OBJECT_NAMES = Object.freeze(
  SCHEMA_OBJECTS.map((object) => object.name),
);

const PROTECTED_AUTHORITY_NAMES = Object.freeze([
  "platform_authority_state",
  "platform_session_execution",
  "route_batches",
  "scope_drains",
  "route_generations",
  "mutations",
  "fleet_scope_command_claim",
  "fleet_scope_lifecycle_child_ref",
  "fleet_scope_claim_recovery",
  "fleet_rotate_recovery",
  ...MUTATION_LINK_AUTHORITY_SCHEMA_V12_OBJECT_NAMES,
]);

function pragmaInteger(database: DatabaseSync, pragma: string): number {
  const row = database.prepare(`PRAGMA ${pragma}`).get() as SqlRow | undefined;
  const value = row?.[pragma];
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw new Error(`SQLite did not return an integer for PRAGMA ${pragma}`);
  }
  return value;
}

function assertAuthorityConnection(database: DatabaseSync, requireWriter: boolean): void {
  if (pragmaInteger(database, "foreign_keys") !== 1) {
    throw new Error("schema-v12 mutation-link authority requires PRAGMA foreign_keys = 1");
  }
  if (pragmaInteger(database, "recursive_triggers") !== 1) {
    throw new Error("schema-v12 mutation-link authority requires PRAGMA recursive_triggers = 1");
  }
  if (pragmaInteger(database, "ignore_check_constraints") !== 0) {
    throw new Error("schema-v12 mutation-link authority requires PRAGMA ignore_check_constraints = 0");
  }
  if (pragmaInteger(database, "defer_foreign_keys") !== 0) {
    throw new Error("schema-v12 mutation-link authority requires PRAGMA defer_foreign_keys = 0");
  }
  if (requireWriter && pragmaInteger(database, "query_only") !== 0) {
    throw new Error("schema-v12 mutation-link authority installer requires a writer connection");
  }
}

function quoteIdentifier(value: string): string {
  return `"${value.replaceAll('"', '""')}"`;
}

function assertNoAttachedAuthorityObjects(database: DatabaseSync): void {
  const schemas = database.prepare("PRAGMA database_list").all() as Array<{
    readonly name: string;
  }>;
  const names = [...new Set(PROTECTED_AUTHORITY_NAMES)];
  const placeholders = names.map(() => "?").join(", ");
  for (const schema of schemas) {
    if (schema.name === "main" || schema.name === "temp") continue;
    const object = database.prepare(
      `SELECT 1
       FROM ${quoteIdentifier(schema.name)}.sqlite_schema
       WHERE name COLLATE NOCASE IN (${placeholders})
          OR tbl_name COLLATE NOCASE IN (${placeholders})
       LIMIT 1`,
    ).get(...names, ...names);
    if (object !== undefined) {
      throw new Error("schema-v12 mutation-link authority rejects attached-schema authority objects");
    }
  }
}

function assertNoShadowAuthorityObjects(database: DatabaseSync): void {
  assertNoTemporaryAuthorityObjects(
    database,
    PROTECTED_AUTHORITY_NAMES,
    "schema-v12 mutation-link authority",
  );
  assertNoAttachedAuthorityObjects(database);
}

function assertRequiredColumns(
  database: DatabaseSync,
  tableName: string,
  required: readonly RequiredColumn[],
): void {
  const columns = database.prepare(
    `PRAGMA main.table_info(${JSON.stringify(tableName)})`,
  ).all() as Array<{
    readonly name: string;
    readonly type: string;
    readonly notnull: number;
    readonly pk: number;
  }>;
  for (const [name, type, notNull, primaryKey] of required) {
    const column = columns.find((candidate) => candidate.name === name);
    if (
      column === undefined ||
      column.type.toUpperCase() !== type ||
      column.notnull !== notNull ||
      (primaryKey !== undefined && (column.pk > 0 ? 1 : 0) !== primaryKey)
    ) {
      throw new Error(`schema-v12 mutation-link parent ${tableName}.${name} is incompatible`);
    }
  }
  const tables = database.prepare("PRAGMA table_list").all() as Array<{
    readonly schema: string;
    readonly name: string;
    readonly strict: number;
  }>;
  if (!tables.some((table) =>
    table.schema === "main" && table.name === tableName && table.strict === 1
  )) {
    throw new Error(`schema-v12 mutation-link parent ${tableName} must be STRICT`);
  }
}

function hasOnlyBinaryUniqueColumns(
  database: DatabaseSync,
  tableName: string,
  columns: readonly string[],
): boolean {
  const indexes = database.prepare(
    `PRAGMA main.index_list(${JSON.stringify(tableName)})`,
  ).all() as Array<{
    readonly name: string;
    readonly unique: number;
    readonly partial: number;
  }>;
  const exactKeys = indexes.flatMap((index) => {
    if (index.unique !== 1 || index.partial !== 0) return [];
    const actual = database.prepare(
      `PRAGMA main.index_xinfo(${JSON.stringify(index.name)})`,
    ).all() as Array<{
      readonly seqno: number;
      readonly name: string | null;
      readonly coll: string | null;
      readonly key: number;
    }>;
    const keyColumns = actual.filter((column) => column.key === 1)
      .sort((left, right) => left.seqno - right.seqno);
    const keyNames = keyColumns.map((column) => column.name);
    if (
      keyColumns.length !== columns.length ||
      new Set(keyNames).size !== columns.length ||
      columns.some((column) => !keyNames.includes(column))
    ) {
      return [];
    }
    return [keyColumns];
  });
  return exactKeys.length > 0 && exactKeys.every((key) =>
    key.every((column) => column.coll?.toUpperCase() === "BINARY")
  );
}

function assertUniqueColumns(
  database: DatabaseSync,
  tableName: string,
  columns: readonly string[],
): void {
  if (!hasOnlyBinaryUniqueColumns(database, tableName, columns)) {
    throw new Error(
      `schema-v12 mutation-link parent ${tableName} lacks an exclusively BINARY unique ` +
        `(${columns.join(", ")})`,
    );
  }
}

function foreignKeyGroups(database: DatabaseSync, tableName: string): Array<Array<{
  readonly id: number;
  readonly seq: number;
  readonly table: string;
  readonly from: string;
  readonly to: string;
  readonly on_update: string;
  readonly on_delete: string;
}>> {
  const rows = database.prepare(
    `PRAGMA main.foreign_key_list(${JSON.stringify(tableName)})`,
  ).all() as Array<{
    readonly id: number;
    readonly seq: number;
    readonly table: string;
    readonly from: string;
    readonly to: string;
    readonly on_update: string;
    readonly on_delete: string;
  }>;
  const grouped = new Map<number, typeof rows>();
  for (const row of rows) {
    const group = grouped.get(row.id) ?? [];
    group.push(row);
    grouped.set(row.id, group);
  }
  return [...grouped.values()].map((group) =>
    group.sort((left, right) => left.seq - right.seq)
  );
}

function exactForeignKeyGroup(
  group: ReturnType<typeof foreignKeyGroups>[number],
  parentTable: string,
  mappings: readonly (readonly [from: string, to: string])[],
): boolean {
  return group.length === mappings.length && group.every((row, offset) => {
    const expected = mappings[offset];
    return expected !== undefined && row.table === parentTable &&
      row.from === expected[0] && row.to === expected[1] &&
      row.on_update === "NO ACTION" && row.on_delete === "NO ACTION";
  });
}

function assertMutationForeignKeys(database: DatabaseSync, tableSql: string): void {
  const groups = foreignKeyGroups(database, "mutations");
  const lifecycleMappings = [
    ["scope_claim_id", "scope_claim_id"],
    ["scope_claim_epoch", "scope_claim_epoch"],
    ["scope_claim_scope_id", "scope_id"],
    ["scope_claim_child_ordinal", "child_ordinal"],
  ] as const;
  const claimColumns = new Set<string>(lifecycleMappings.map(([column]) => column));
  const claimGroups = groups.filter((group) =>
    group.some((row) => claimColumns.has(row.from))
  );
  if (
    claimGroups.length !== 1 ||
    !exactForeignKeyGroup(
      claimGroups[0]!,
      "fleet_scope_lifecycle_child_ref",
      lifecycleMappings,
    )
  ) {
    throw new Error("schema-v12 mutations lacks its exact lifecycle-child foreign key");
  }

  const sessionMappings = [
    ["org_id", "org_id"],
    ["agent_id", "agent_id"],
    ["session_id", "session_id"],
  ] as const;
  const sessionMatches = groups.filter((group) =>
    exactForeignKeyGroup(group, "platform_session_execution", sessionMappings)
  );
  if (sessionMatches.length !== 1) {
    throw new Error("schema-v12 mutations lacks its exact Session foreign key");
  }

  const expectedRouteMappings = [["expected_route_id", "route_id"]] as const;
  const expectedRouteMatches = groups.filter((group) =>
    exactForeignKeyGroup(group, "route_generations", expectedRouteMappings)
  );
  if (expectedRouteMatches.length !== 1) {
    throw new Error("schema-v12 mutations lacks its exact expected-route foreign key");
  }

  const structure = compactSqlStructure(tableSql);
  const immediateLifecycleForeignKey =
    structure.includes(compactSqlStructure(`${MUTATIONS_LIFECYCLE_CHILD_FOREIGN_KEY_SQL},`)) ||
    structure.includes(compactSqlStructure(`${MUTATIONS_LIFECYCLE_CHILD_FOREIGN_KEY_SQL})`));
  if (!immediateLifecycleForeignKey) {
    throw new Error("schema-v12 mutations lifecycle-child foreign key must be immediate");
  }
  const immediateSessionForeignKey =
    structure.includes(compactSqlStructure(`${MUTATIONS_SESSION_FOREIGN_KEY_SQL},`)) ||
    structure.includes(compactSqlStructure(`${MUTATIONS_SESSION_FOREIGN_KEY_SQL})`));
  if (!immediateSessionForeignKey) {
    throw new Error("schema-v12 mutations Session foreign key must be immediate");
  }
  const immediateExpectedRouteForeignKey =
    structure.includes(compactSqlStructure(`${MUTATIONS_EXPECTED_ROUTE_FOREIGN_KEY_SQL},`)) ||
    structure.includes(compactSqlStructure(`${MUTATIONS_EXPECTED_ROUTE_FOREIGN_KEY_SQL})`));
  if (!immediateExpectedRouteForeignKey) {
    throw new Error("schema-v12 mutations expected-route foreign key must be immediate");
  }
}

function assertOneRunningMutationIndex(database: DatabaseSync): void {
  const indexes = database.prepare(
    'PRAGMA main.index_list("mutations")',
  ).all() as Array<{
    readonly name: string;
    readonly unique: number;
    readonly partial: number;
  }>;
  const index = indexes.find((candidate) =>
    candidate.name === "one_running_mutation_per_session"
  );
  if (index === undefined || index.unique !== 1 || index.partial !== 1) {
    throw new Error("schema-v12 mutations lacks its one-RUNNING-per-Session index");
  }
  const columns = database.prepare(
    'PRAGMA main.index_xinfo("one_running_mutation_per_session")',
  ).all() as Array<{
    readonly seqno: number;
    readonly name: string | null;
    readonly coll: string | null;
    readonly key: number;
  }>;
  const keys = columns.filter((column) => column.key === 1)
    .sort((left, right) => left.seqno - right.seqno);
  const expected = ["org_id", "agent_id", "session_id"];
  if (
    keys.length !== expected.length ||
    keys.some((column, offset) =>
      column.name !== expected[offset] || column.coll?.toUpperCase() !== "BINARY"
    )
  ) {
    throw new Error("schema-v12 mutations one-RUNNING index columns are incompatible");
  }
  const row = database.prepare(
    `SELECT type, tbl_name, sql
     FROM main.sqlite_schema
     WHERE name = 'one_running_mutation_per_session'`,
  ).get() as {
    readonly type?: unknown;
    readonly tbl_name?: unknown;
    readonly sql?: unknown;
  } | undefined;
  if (
    row?.type !== "index" ||
    row.tbl_name !== "mutations" ||
    typeof row.sql !== "string" ||
    compactSqlStructure(row.sql) !== compactSqlStructure(ONE_RUNNING_MUTATION_INDEX_SQL)
  ) {
    throw new Error("schema-v12 mutations one-RUNNING index SQL is incompatible");
  }
}

function assertParentContracts(database: DatabaseSync): void {
  assertRequiredColumns(database, "platform_authority_state", [
    ["singleton", "INTEGER", 0, 1],
    ["deployment_epoch", "INTEGER", 1],
  ]);
  assertRequiredColumns(database, "platform_session_execution", [
    ["org_id", "TEXT", 1],
    ["agent_id", "TEXT", 1],
    ["session_id", "TEXT", 1],
    ["prepared_route_id", "TEXT", 0],
    ["current_route_id", "TEXT", 0],
    ["current_generation", "INTEGER", 0],
    ["row_version", "INTEGER", 1],
  ]);
  assertUniqueColumns(database, "platform_session_execution", [
    "org_id", "agent_id", "session_id",
  ]);
  assertRequiredColumns(database, "route_generations", [
    ["route_id", "TEXT", 1, 1],
    ["org_id", "TEXT", 1],
    ["agent_id", "TEXT", 1],
    ["session_id", "TEXT", 1],
    ["scope_id", "TEXT", 1],
    ["batch_id", "TEXT", 1],
    ["generation", "INTEGER", 1],
    ["config_revision", "TEXT", 1],
    ["state", "TEXT", 1],
  ]);
  assertUniqueColumns(database, "route_generations", ["route_id"]);
  assertRequiredColumns(database, "route_batches", [
    ["batch_id", "TEXT", 1, 1],
    ["scope_id", "TEXT", 1],
    ["scope_claim_id", "TEXT", 1],
    ["scope_claim_epoch", "INTEGER", 1],
    ["scope_claim_kind", "TEXT", 1],
    ["scope_claim_shape", "TEXT", 1],
    ["scope_claim_child_ordinal", "INTEGER", 1],
    ["scope_claim_child_kind", "TEXT", 1],
    ["state", "TEXT", 1],
  ]);
  assertRequiredColumns(database, "scope_drains", [
    ["drain_id", "TEXT", 1, 1],
    ["scope_id", "TEXT", 1],
    ["batch_id", "TEXT", 1],
    ["scope_claim_id", "TEXT", 1],
    ["scope_claim_epoch", "INTEGER", 1],
    ["scope_claim_kind", "TEXT", 1],
    ["scope_claim_shape", "TEXT", 1],
    ["scope_claim_child_ordinal", "INTEGER", 1],
    ["scope_claim_child_kind", "TEXT", 1],
    ["state", "TEXT", 1],
  ]);
  assertRequiredColumns(database, "fleet_scope_command_claim", [
    ["claim_id", "TEXT", 1],
    ["claim_epoch", "INTEGER", 1],
    ["scope_id", "TEXT", 1],
    ["kind", "TEXT", 1],
    ["claim_shape", "TEXT", 1],
    ["owner_deployment_epoch", "INTEGER", 1],
    ["lease_deadline_at_ms", "INTEGER", 1],
    ["state", "TEXT", 1],
  ]);
  assertRequiredColumns(database, "fleet_scope_lifecycle_child_ref", [
    ["scope_claim_id", "TEXT", 1],
    ["scope_claim_epoch", "INTEGER", 1],
    ["scope_id", "TEXT", 1],
    ["scope_claim_kind", "TEXT", 1],
    ["scope_claim_shape", "TEXT", 1],
    ["child_ordinal", "INTEGER", 1],
    ["child_kind", "TEXT", 1],
    ["batch_id", "TEXT", 0],
    ["drain_id", "TEXT", 0],
  ]);
  assertUniqueColumns(database, "fleet_scope_lifecycle_child_ref", [
    "scope_claim_id", "scope_claim_epoch", "scope_id", "child_ordinal",
  ]);
  assertRequiredColumns(database, "mutations", [
    ["turn_id", "TEXT", 1, 1],
    ["org_id", "TEXT", 1],
    ["agent_id", "TEXT", 1],
    ["session_id", "TEXT", 1],
    ["kind", "TEXT", 1],
    ["purpose", "TEXT", 1],
    ["status", "TEXT", 1],
    ["expected_route_id", "TEXT", 0],
    ["expected_generation", "INTEGER", 0],
    ["expected_row_version", "INTEGER", 0],
    ["phase", "TEXT", 0],
    ["scope_claim_id", "TEXT", 0],
    ["scope_claim_epoch", "INTEGER", 0],
    ["scope_claim_scope_id", "TEXT", 0],
    ["scope_claim_child_ordinal", "INTEGER", 0],
  ]);

  const row = database.prepare(
    "SELECT sql FROM main.sqlite_schema WHERE type = 'table' AND name = 'mutations'",
  ).get() as { readonly sql?: unknown } | undefined;
  if (typeof row?.sql !== "string") {
    throw new Error("schema-v12 mutations table SQL is unavailable");
  }
  const structure = compactSqlStructure(row.sql);
  if (!structure.includes(compactSqlStructure(MUTATIONS_AUTHORITY_FRAGMENT_SQL))) {
    throw new Error("schema-v12 mutations authority fragment is incompatible");
  }
  assertMutationForeignKeys(database, row.sql);
  assertOneRunningMutationIndex(database);
}

function assertSchemaObjects(database: DatabaseSync): void {
  if (SCHEMA_OBJECTS.length !== 6 || SCHEMA_OBJECTS.some((object) => object.type !== "trigger")) {
    throw new Error("schema-v12 mutation-link object taxonomy is not six triggers");
  }
  const names = SCHEMA_OBJECTS.map((object) => object.name);
  if (new Set(names).size !== names.length) {
    throw new Error("schema-v12 mutation-link object names are not unique");
  }
  const rows = database.prepare(
    `SELECT type, name, tbl_name, sql
     FROM main.sqlite_schema
     WHERE name COLLATE NOCASE IN (${names.map(() => "?").join(", ")})
     ORDER BY name`,
  ).all(...names) as Array<{
    readonly type: string;
    readonly name: string;
    readonly tbl_name: string;
    readonly sql: string | null;
  }>;
  if (rows.length !== SCHEMA_OBJECTS.length) {
    throw new Error("schema-v12 mutation-link triggers are missing");
  }
  const actual = new Map(rows.map((row) => [row.name, row]));
  for (const expected of SCHEMA_OBJECTS) {
    const row = actual.get(expected.name);
    if (
      row === undefined ||
      row.type !== expected.type ||
      row.tbl_name !== expected.tableName ||
      typeof row.sql !== "string" ||
      normalizeSqlStructure(row.sql) !== normalizeSqlStructure(expected.sql)
    ) {
      throw new Error(`schema-v12 mutation-link object mismatch: ${expected.name}`);
    }
  }

  const ownedPrefixes = [
    "mutations_claim_owned_",
    "mutations_scope_claim_",
    "mutations_authority_",
    "mutations_phase_",
  ];
  const auxiliary = database.prepare(
    `SELECT type, name, tbl_name
     FROM main.sqlite_schema
     WHERE sql IS NOT NULL
       AND type IN ('index', 'trigger')`,
  ).all() as Array<{
    readonly type: string;
    readonly name: string;
    readonly tbl_name: string;
  }>;
  const actualOwned = auxiliary
    .filter((object) => {
      const name = object.name.toLowerCase();
      return ownedPrefixes.some((prefix) => name.startsWith(prefix));
    })
    .map((object) => `${object.type}:${object.name}:${object.tbl_name}`)
    .sort();
  const expectedOwned = SCHEMA_OBJECTS
    .map((object) => `${object.type}:${object.name}:${object.tableName}`)
    .sort();
  if (
    actualOwned.length !== expectedOwned.length ||
    actualOwned.some((object, index) => object !== expectedOwned[index])
  ) {
    throw new Error("schema-v12 mutation-link has unexpected owned auxiliary objects");
  }
}

/**
 * Installs only the six schema-v12 mutation-link triggers after the exact
 * rotate and scope-claim-recovery composition already exists. The caller owns
 * the complete fresh-v12 mutations and Session/route tables. This slice does
 * not create or migrate those tables and never writes a schema marker.
 */
export function installMutationLinkAuthoritySchemaV12(database: DatabaseSync): void {
  assertAuthorityConnection(database, true);
  assertNoShadowAuthorityObjects(database);
  assertScopeClaimRecoveryAuthoritySchemaV12(database);
  assertParentContracts(database);

  database.exec("SAVEPOINT install_mutation_link_authority_schema_v12");
  try {
    for (const sql of Object.values(TRIGGER_SQL)) database.exec(`${sql};`);
    assertMutationLinkAuthoritySchemaV12(database);
    database.exec("RELEASE install_mutation_link_authority_schema_v12");
  } catch (error) {
    try {
      database.exec("ROLLBACK TO install_mutation_link_authority_schema_v12");
      database.exec("RELEASE install_mutation_link_authority_schema_v12");
    } catch {
      // Preserve the first failure. A separately ended surrounding
      // transaction leaves connection disposal to the caller.
    }
    throw error;
  }
}

/** Fails closed on prerequisite, caller-owned fragment, or trigger drift. */
export function assertMutationLinkAuthoritySchemaV12(database: DatabaseSync): void {
  assertAuthorityConnection(database, false);
  assertNoShadowAuthorityObjects(database);
  assertScopeClaimRecoveryAuthoritySchemaV12(database);
  assertParentContracts(database);
  assertSchemaObjects(database);
  const violations = database.prepare("PRAGMA foreign_key_check").all();
  if (violations.length !== 0) {
    throw new Error("schema-v12 mutation-link authority has foreign key violations");
  }
}
