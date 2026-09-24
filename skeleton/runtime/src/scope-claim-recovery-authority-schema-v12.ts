import type { AuthoritySchemaSqlV12 } from "./scope-command-authority-schema-v12.ts";

import { assertRotateAuthoritySchemaV12 } from "./rotate-authority-schema-v12.ts";
import { SCOPE_CLAIM_RECOVERY_SCOPE_COMMAND_AUXILIARY_OBJECTS } from "./scope-command-rotate-composition-schema-v12.ts";
import {
  normalizeSqlStructure,
} from "./sqlite-schema-sql.ts";

type SqlRow = Record<string, null | number | bigint | string | Uint8Array>;

type SchemaObject = Readonly<{
  type: "table" | "trigger";
  name: string;
  tableName: string;
  sql: string;
}>;

type RequiredColumn = readonly [
  name: string,
  type: "TEXT" | "INTEGER" | "BLOB",
  notNull: 0 | 1,
];

const UUID_CHECK = (column: string): string => `
  length(CAST(${column} AS BLOB)) = 36
  AND instr(${column}, char(0)) = 0
  AND substr(${column}, 9, 1) = '-'
  AND substr(${column}, 14, 1) = '-'
  AND substr(${column}, 19, 1) = '-'
  AND substr(${column}, 24, 1) = '-'
  AND length(CAST(replace(${column}, '-', '') AS BLOB)) = 32
  AND replace(${column}, '-', '') NOT GLOB '*[^0-9a-f]*'
`;

const HEX_DIGEST_CHECK = (column: string): string => `
  length(CAST(${column} AS BLOB)) = 64
  AND instr(${column}, char(0)) = 0
  AND ${column} NOT GLOB '*[^0-9a-f]*'
`;

const BOUNDED_TEXT_CHECK = (column: string): string => `
  length(CAST(${column} AS BLOB)) BETWEEN 1 AND 1024
  AND instr(${column}, char(0)) = 0
`;

const SCOPE_CLAIM_RECOVERY_TABLE_SQL = `
  CREATE TABLE fleet_scope_claim_recovery (
    recovery_operation_id TEXT PRIMARY KEY
      CHECK (${UUID_CHECK("recovery_operation_id")}),
    scope_claim_id TEXT NOT NULL CHECK (${UUID_CHECK("scope_claim_id")}),
    expected_claim_epoch INTEGER NOT NULL CHECK (expected_claim_epoch > 0),
    expected_kind TEXT NOT NULL CHECK (expected_kind IN ('UP', 'DOWN')),
    expected_claim_shape TEXT NOT NULL CHECK (expected_claim_shape IN (
      'UP_FROM_IDLE', 'UP_ACTIVE_ENSURE',
      'DOWN_ACTIVE_DRAIN', 'DOWN_ACTIVE_WAIT'
    )),
    expected_command_id TEXT NOT NULL CHECK (${UUID_CHECK("expected_command_id")}),
    expected_request_digest TEXT NOT NULL
      CHECK (${HEX_DIGEST_CHECK("expected_request_digest")}),
    expected_accepted_scope_state TEXT NOT NULL
      CHECK (expected_accepted_scope_state IN ('IDLE', 'ACTIVE')),
    expected_accepted_scope_epoch INTEGER NOT NULL
      CHECK (expected_accepted_scope_epoch >= 0),
    expected_accepted_batch_id TEXT CHECK (
      expected_accepted_batch_id IS NULL
      OR (${UUID_CHECK("expected_accepted_batch_id")})
    ),
    expected_no_lifecycle_child_mode TEXT CHECK (
      expected_no_lifecycle_child_mode IS NULL
      OR expected_no_lifecycle_child_mode IN ('ACTIVE_ENSURE', 'WAITING_FOR_MUTATIONS')
    ),
    expected_owner_epoch INTEGER NOT NULL CHECK (expected_owner_epoch > 0),
    expected_owner_deployment_epoch INTEGER NOT NULL
      CHECK (expected_owner_deployment_epoch > 0),
    expected_lease_owner_id TEXT NOT NULL
      CHECK (${BOUNDED_TEXT_CHECK("expected_lease_owner_id")}),
    expected_lease_verifier BLOB NOT NULL
      CHECK (typeof(expected_lease_verifier) = 'blob'
        AND length(expected_lease_verifier) = 32),
    expected_lease_deadline_at_ms INTEGER NOT NULL
      CHECK (expected_lease_deadline_at_ms >= 0),
    action TEXT NOT NULL CHECK (action IN ('RESUME', 'RELEASE_EXPIRED_NO_EFFECT')),
    service_principal_id TEXT NOT NULL
      CHECK (${BOUNDED_TEXT_CHECK("service_principal_id")}),
    trace_id TEXT NOT NULL CHECK (${BOUNDED_TEXT_CHECK("trace_id")}),
    reason TEXT NOT NULL CHECK (${BOUNDED_TEXT_CHECK("reason")}),
    claimed_owner_epoch INTEGER CHECK (claimed_owner_epoch IS NULL OR claimed_owner_epoch > 0),
    claimed_owner_deployment_epoch INTEGER CHECK (
      claimed_owner_deployment_epoch IS NULL OR claimed_owner_deployment_epoch > 0
    ),
    claimed_lease_owner_id TEXT CHECK (
      claimed_lease_owner_id IS NULL OR (${BOUNDED_TEXT_CHECK("claimed_lease_owner_id")})
    ),
    claimed_lease_verifier BLOB CHECK (
      claimed_lease_verifier IS NULL
      OR (typeof(claimed_lease_verifier) = 'blob'
        AND length(claimed_lease_verifier) = 32)
    ),
    claimed_lease_deadline_at_ms INTEGER CHECK (
      claimed_lease_deadline_at_ms IS NULL OR claimed_lease_deadline_at_ms >= 0
    ),
    immutable_input_digest TEXT NOT NULL
      CHECK (${HEX_DIGEST_CHECK("immutable_input_digest")}),
    state TEXT NOT NULL CHECK (state IN ('CLAIMED', 'COMPLETED', 'SUPERSEDED')),
    outcome TEXT CHECK (outcome IS NULL OR outcome IN ('RESUMED', 'RELEASED_NO_EFFECT')),
    created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
    completed_at_ms INTEGER CHECK (
      completed_at_ms IS NULL OR completed_at_ms >= created_at_ms
    ),
    UNIQUE (scope_claim_id, expected_owner_epoch),
    CHECK (
      (action = 'RESUME'
        AND (
          (expected_kind = 'UP' AND expected_claim_shape = 'UP_FROM_IDLE'
            AND expected_no_lifecycle_child_mode IS NULL)
          OR (expected_kind = 'UP' AND expected_claim_shape = 'UP_ACTIVE_ENSURE'
            AND expected_no_lifecycle_child_mode = 'ACTIVE_ENSURE')
          OR (expected_kind = 'DOWN' AND expected_claim_shape = 'DOWN_ACTIVE_DRAIN'
            AND expected_no_lifecycle_child_mode IS NULL)
          OR (expected_kind = 'DOWN' AND expected_claim_shape = 'DOWN_ACTIVE_WAIT'
            AND expected_no_lifecycle_child_mode = 'WAITING_FOR_MUTATIONS')
        )
        AND expected_owner_epoch < 9223372036854775807
        AND claimed_owner_epoch IS NOT NULL
        AND claimed_owner_epoch = expected_owner_epoch + 1
        AND claimed_owner_deployment_epoch IS NOT NULL
        AND claimed_lease_owner_id IS NOT NULL
        AND claimed_lease_verifier IS NOT NULL
        AND claimed_lease_deadline_at_ms IS NOT NULL
        AND (
          (state = 'CLAIMED' AND outcome IS NULL AND completed_at_ms IS NULL)
          OR (state = 'COMPLETED' AND outcome = 'RESUMED'
            AND completed_at_ms IS NOT NULL)
          OR (state = 'SUPERSEDED' AND outcome IS NULL
            AND completed_at_ms IS NOT NULL)
        ))
      OR
      (action = 'RELEASE_EXPIRED_NO_EFFECT'
        AND (
          (expected_kind = 'UP' AND expected_claim_shape = 'UP_ACTIVE_ENSURE'
            AND expected_no_lifecycle_child_mode = 'ACTIVE_ENSURE')
          OR (expected_kind = 'DOWN' AND expected_claim_shape = 'DOWN_ACTIVE_WAIT'
            AND expected_no_lifecycle_child_mode = 'WAITING_FOR_MUTATIONS')
        )
        AND state = 'COMPLETED' AND outcome = 'RELEASED_NO_EFFECT'
        AND claimed_owner_epoch IS NULL
        AND claimed_owner_deployment_epoch IS NULL
        AND claimed_lease_owner_id IS NULL
        AND claimed_lease_verifier IS NULL
        AND claimed_lease_deadline_at_ms IS NULL
        AND completed_at_ms IS NOT NULL)
    ),
    FOREIGN KEY (
      scope_claim_id, expected_claim_epoch, expected_kind, expected_command_id,
      expected_request_digest, expected_claim_shape
    ) REFERENCES fleet_scope_command_claim (
      claim_id, claim_epoch, kind, command_id,
      immutable_request_digest, claim_shape
    )
  ) STRICT
`;

const TABLE_TRIGGER_SQL = Object.freeze({
  fleet_scope_claim_recovery_snapshot_exact: `
    CREATE TRIGGER fleet_scope_claim_recovery_snapshot_exact
    BEFORE INSERT ON fleet_scope_claim_recovery
    WHEN NOT EXISTS (
      SELECT 1 FROM fleet_scope_command_claim c
      WHERE c.claim_id = NEW.scope_claim_id
        AND c.claim_epoch = NEW.expected_claim_epoch
        AND c.kind = NEW.expected_kind
        AND c.claim_shape = NEW.expected_claim_shape
        AND c.command_id = NEW.expected_command_id
        AND c.immutable_request_digest = NEW.expected_request_digest
        AND c.accepted_scope_state = NEW.expected_accepted_scope_state
        AND c.accepted_scope_epoch = NEW.expected_accepted_scope_epoch
        AND c.accepted_batch_id IS NEW.expected_accepted_batch_id
        AND c.no_lifecycle_child_mode IS NEW.expected_no_lifecycle_child_mode
        AND c.owner_epoch = NEW.expected_owner_epoch
        AND c.owner_deployment_epoch = NEW.expected_owner_deployment_epoch
        AND c.lease_owner_id = NEW.expected_lease_owner_id
        AND c.lease_verifier = NEW.expected_lease_verifier
        AND c.lease_deadline_at_ms = NEW.expected_lease_deadline_at_ms
        AND c.state = 'RUNNING'
    )
    BEGIN
      SELECT RAISE(ABORT, 'scope claim recovery snapshot mismatch');
    END
  `,
  fleet_scope_claim_recovery_initial_state: `
    CREATE TRIGGER fleet_scope_claim_recovery_initial_state
    BEFORE INSERT ON fleet_scope_claim_recovery
    BEGIN
      SELECT CASE WHEN EXISTS (
        SELECT 1 FROM fleet_scope_claim_recovery r
        WHERE r.rowid IS NEW.rowid
          OR r.recovery_operation_id IS NEW.recovery_operation_id
          OR (r.scope_claim_id IS NEW.scope_claim_id
            AND r.expected_owner_epoch IS NEW.expected_owner_epoch)
      ) THEN RAISE(ABORT, 'scope claim recovery replacement is forbidden') END;
      SELECT CASE WHEN (NEW.action = 'RESUME' AND NEW.state <> 'CLAIMED')
        OR (NEW.action = 'RELEASE_EXPIRED_NO_EFFECT' AND NEW.state <> 'COMPLETED')
        THEN RAISE(ABORT, 'illegal scope claim recovery initial state') END;
    END
  `,
  fleet_scope_claim_recovery_resume_cas: `
    CREATE TRIGGER fleet_scope_claim_recovery_resume_cas
    AFTER INSERT ON fleet_scope_claim_recovery
    WHEN NEW.action = 'RESUME'
    BEGIN
      SELECT CASE WHEN NEW.rowid <= 0
        THEN RAISE(ABORT, 'scope claim recovery private rowid must be positive') END;
      UPDATE fleet_scope_command_claim
      SET owner_epoch = NEW.claimed_owner_epoch,
          owner_deployment_epoch = NEW.claimed_owner_deployment_epoch,
          lease_owner_id = NEW.claimed_lease_owner_id,
          lease_verifier = NEW.claimed_lease_verifier,
          lease_deadline_at_ms = NEW.claimed_lease_deadline_at_ms
      WHERE claim_id = NEW.scope_claim_id
        AND claim_epoch = NEW.expected_claim_epoch
        AND kind = NEW.expected_kind
        AND claim_shape = NEW.expected_claim_shape
        AND command_id = NEW.expected_command_id
        AND immutable_request_digest = NEW.expected_request_digest
        AND owner_epoch = NEW.expected_owner_epoch
        AND owner_deployment_epoch = NEW.expected_owner_deployment_epoch
        AND lease_owner_id = NEW.expected_lease_owner_id
        AND lease_verifier = NEW.expected_lease_verifier
        AND lease_deadline_at_ms = NEW.expected_lease_deadline_at_ms
        AND state = 'RUNNING'
        AND NEW.claimed_owner_deployment_epoch = (
          SELECT deployment_epoch FROM platform_authority_state WHERE singleton=1
        )
        AND NEW.claimed_lease_deadline_at_ms >
          CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
        AND (
          NEW.expected_lease_deadline_at_ms <=
            CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
          OR NEW.expected_owner_deployment_epoch <>
            (SELECT deployment_epoch FROM platform_authority_state WHERE singleton=1)
        );
      SELECT CASE WHEN changes() <> 1
        THEN RAISE(ABORT, 'scope claim recovery resume CAS lost') END;
    END
  `,
  fleet_scope_claim_recovery_release_cas: `
    CREATE TRIGGER fleet_scope_claim_recovery_release_cas
    AFTER INSERT ON fleet_scope_claim_recovery
    WHEN NEW.action = 'RELEASE_EXPIRED_NO_EFFECT'
    BEGIN
      SELECT CASE WHEN NEW.rowid <= 0
        THEN RAISE(ABORT, 'scope claim recovery private rowid must be positive') END;
      UPDATE fleet_scope_command_claim
      SET state = 'RELEASED',
          release_reason = 'EXPIRED_NO_EFFECT',
          released_at_ms = NEW.completed_at_ms
      WHERE claim_id = NEW.scope_claim_id
        AND claim_epoch = NEW.expected_claim_epoch
        AND kind = NEW.expected_kind
        AND claim_shape = NEW.expected_claim_shape
        AND command_id = NEW.expected_command_id
        AND immutable_request_digest = NEW.expected_request_digest
        AND accepted_scope_state = NEW.expected_accepted_scope_state
        AND accepted_scope_epoch = NEW.expected_accepted_scope_epoch
        AND accepted_batch_id IS NEW.expected_accepted_batch_id
        AND no_lifecycle_child_mode = NEW.expected_no_lifecycle_child_mode
        AND owner_epoch = NEW.expected_owner_epoch
        AND owner_deployment_epoch = NEW.expected_owner_deployment_epoch
        AND lease_owner_id = NEW.expected_lease_owner_id
        AND lease_verifier = NEW.expected_lease_verifier
        AND lease_deadline_at_ms = NEW.expected_lease_deadline_at_ms
        AND state = 'RUNNING'
        AND (
          NEW.expected_lease_deadline_at_ms <=
            CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
          OR NEW.expected_owner_deployment_epoch <>
            (SELECT deployment_epoch FROM platform_authority_state WHERE singleton=1)
        )
        AND EXISTS (
          SELECT 1 FROM route_scopes s
          WHERE s.scope_id = fleet_scope_command_claim.scope_id
            AND s.state = NEW.expected_accepted_scope_state
            AND s.epoch = NEW.expected_accepted_scope_epoch
            AND s.current_batch_id IS NEW.expected_accepted_batch_id
        )
        AND NOT EXISTS (
          SELECT 1 FROM fleet_scope_lifecycle_child_ref l
          WHERE l.scope_claim_id = NEW.scope_claim_id
            AND l.scope_claim_epoch = NEW.expected_claim_epoch
        )
        AND NOT EXISTS (
          SELECT 1 FROM mutations a
          WHERE a.kind = 'ADMIN'
            AND a.scope_claim_id = NEW.scope_claim_id
            AND a.scope_claim_epoch = NEW.expected_claim_epoch
        );
      SELECT CASE WHEN changes() <> 1
        THEN RAISE(ABORT, 'scope claim no-effect release CAS lost') END;
    END
  `,
  fleet_scope_claim_recovery_transition: `
    CREATE TRIGGER fleet_scope_claim_recovery_transition
    BEFORE UPDATE ON fleet_scope_claim_recovery
    WHEN NEW.rowid IS NOT OLD.rowid
      OR NEW.recovery_operation_id IS NOT OLD.recovery_operation_id
      OR NEW.scope_claim_id IS NOT OLD.scope_claim_id
      OR NEW.expected_claim_epoch IS NOT OLD.expected_claim_epoch
      OR NEW.expected_kind IS NOT OLD.expected_kind
      OR NEW.expected_claim_shape IS NOT OLD.expected_claim_shape
      OR NEW.expected_command_id IS NOT OLD.expected_command_id
      OR NEW.expected_request_digest IS NOT OLD.expected_request_digest
      OR NEW.expected_accepted_scope_state IS NOT OLD.expected_accepted_scope_state
      OR NEW.expected_accepted_scope_epoch IS NOT OLD.expected_accepted_scope_epoch
      OR NEW.expected_accepted_batch_id IS NOT OLD.expected_accepted_batch_id
      OR NEW.expected_no_lifecycle_child_mode IS NOT OLD.expected_no_lifecycle_child_mode
      OR NEW.expected_owner_epoch IS NOT OLD.expected_owner_epoch
      OR NEW.expected_owner_deployment_epoch IS NOT OLD.expected_owner_deployment_epoch
      OR NEW.expected_lease_owner_id IS NOT OLD.expected_lease_owner_id
      OR NEW.expected_lease_verifier IS NOT OLD.expected_lease_verifier
      OR NEW.expected_lease_deadline_at_ms IS NOT OLD.expected_lease_deadline_at_ms
      OR NEW.action IS NOT OLD.action
      OR NEW.service_principal_id IS NOT OLD.service_principal_id
      OR NEW.trace_id IS NOT OLD.trace_id
      OR NEW.reason IS NOT OLD.reason
      OR NEW.claimed_owner_epoch IS NOT OLD.claimed_owner_epoch
      OR NEW.claimed_owner_deployment_epoch IS NOT OLD.claimed_owner_deployment_epoch
      OR NEW.claimed_lease_owner_id IS NOT OLD.claimed_lease_owner_id
      OR NEW.claimed_lease_verifier IS NOT OLD.claimed_lease_verifier
      OR NEW.claimed_lease_deadline_at_ms IS NOT OLD.claimed_lease_deadline_at_ms
      OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
      OR NEW.created_at_ms IS NOT OLD.created_at_ms
      OR NOT (
        OLD.action IS 'RESUME'
        AND OLD.state IS 'CLAIMED'
        AND OLD.outcome IS NULL
        AND OLD.completed_at_ms IS NULL
        AND (
          (NEW.state IS 'COMPLETED' AND NEW.outcome IS 'RESUMED'
            AND NEW.completed_at_ms IS NOT NULL)
          OR (NEW.state IS 'SUPERSEDED' AND NEW.outcome IS NULL
            AND NEW.completed_at_ms IS NOT NULL)
        )
      )
    BEGIN
      SELECT RAISE(ABORT, 'illegal scope claim recovery transition');
    END
  `,
  fleet_scope_claim_recovery_retained: `
    CREATE TRIGGER fleet_scope_claim_recovery_retained
    BEFORE DELETE ON fleet_scope_claim_recovery
    BEGIN
      SELECT RAISE(ABORT, 'scope claim recovery is retained');
    END
  `,
} as const);

const SCHEMA_OBJECTS: readonly SchemaObject[] = Object.freeze([
  Object.freeze({
    type: "table" as const,
    name: "fleet_scope_claim_recovery",
    tableName: "fleet_scope_claim_recovery",
    sql: SCOPE_CLAIM_RECOVERY_TABLE_SQL,
  }),
  ...Object.entries(TABLE_TRIGGER_SQL).map(([name, sql]) => Object.freeze({
    type: "trigger" as const,
    name,
    tableName: "fleet_scope_claim_recovery",
    sql,
  })),
  ...SCOPE_CLAIM_RECOVERY_SCOPE_COMMAND_AUXILIARY_OBJECTS,
]);

export const SCOPE_CLAIM_RECOVERY_AUTHORITY_SCHEMA_V12_OBJECT_NAMES = Object.freeze(
  SCHEMA_OBJECTS.map((object) => object.name),
);

const PROTECTED_TEMP_TABLE_NAMES = Object.freeze([
  "platform_authority_state",
  "route_scopes",
  "mutations",
  "fleet_scope_command_claim",
  "fleet_scope_lifecycle_child_ref",
  "fleet_scope_claim_recovery",
  "fleet_rotate_recovery",
]);

function assertNoTemporaryAuthorityObjects(
  database: AuthoritySchemaSqlV12,
  protectedTableNames: readonly string[],
  authorityName: string,
): void {
  if (protectedTableNames.length === 0) throw new Error(authorityName + " has no protected names");
  // The complete authority composition permits neither an auxiliary database nor any TEMP object.
  const databases = database.prepare("PRAGMA database_list").all();
  if (databases.some((row) => row.name !== "main" && row.name !== "temp") ||
      databases.filter((row) => row.name === "main").length !== 1) {
    throw new Error(authorityName + " rejects attached databases");
  }
  if (database.prepare("SELECT 1 FROM sqlite_temp_schema LIMIT 1").get() !== undefined) {
    throw new Error(authorityName + " rejects TEMP objects");
  }
}

function pragmaInteger(database: AuthoritySchemaSqlV12, pragma: string): number {
  const row = database.prepare(`PRAGMA ${pragma}`).get() as SqlRow | undefined;
  const value = row?.[pragma];
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw new Error(`SQLite did not return an integer for PRAGMA ${pragma}`);
  }
  return value;
}

function assertAuthorityConnection(database: AuthoritySchemaSqlV12, requireWriter: boolean): void {
  if (pragmaInteger(database, "foreign_keys") !== 1) {
    throw new Error("schema-v12 scope-claim recovery requires PRAGMA foreign_keys = 1");
  }
  if (pragmaInteger(database, "recursive_triggers") !== 1) {
    throw new Error("schema-v12 scope-claim recovery requires PRAGMA recursive_triggers = 1");
  }
  if (pragmaInteger(database, "ignore_check_constraints") !== 0) {
    throw new Error("schema-v12 scope-claim recovery requires PRAGMA ignore_check_constraints = 0");
  }
  if (pragmaInteger(database, "defer_foreign_keys") !== 0) {
    throw new Error("schema-v12 authority requires PRAGMA defer_foreign_keys = 0");
  }
  if (pragmaInteger(database, "trusted_schema") !== 0) {
    throw new Error("schema-v12 authority requires PRAGMA trusted_schema = 0");
  }
  if (requireWriter && pragmaInteger(database, "query_only") !== 0) {
    throw new Error("schema-v12 scope-claim recovery installer requires a writer connection");
  }
}

function assertRequiredColumns(
  database: AuthoritySchemaSqlV12,
  tableName: string,
  required: readonly RequiredColumn[],
): void {
  const columns = database.prepare(
    `PRAGMA main.table_info(${JSON.stringify(tableName)})`,
  ).all() as Array<{
    readonly name: string;
    readonly type: string;
    readonly notnull: number;
  }>;
  for (const [name, type, notNull] of required) {
    const column = columns.find((candidate) => candidate.name === name);
    if (column === undefined || column.type.toUpperCase() !== type || column.notnull !== notNull) {
      throw new Error(`schema-v12 scope-claim recovery parent ${tableName}.${name} is incompatible`);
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
    throw new Error(`schema-v12 scope-claim recovery parent ${tableName} must be STRICT`);
  }
}

function assertParentContracts(database: AuthoritySchemaSqlV12): void {
  assertRequiredColumns(database, "route_scopes", [
    ["scope_id", "TEXT", 1],
    ["epoch", "INTEGER", 1],
    ["state", "TEXT", 1],
    ["current_batch_id", "TEXT", 0],
  ]);
  assertRequiredColumns(database, "mutations", [
    ["kind", "TEXT", 1],
    ["scope_claim_id", "TEXT", 0],
    ["scope_claim_epoch", "INTEGER", 0],
  ]);
}

function assertExactRecoveryForeignKey(database: AuthoritySchemaSqlV12): void {
  const expected = [
    ["scope_claim_id", "claim_id"],
    ["expected_claim_epoch", "claim_epoch"],
    ["expected_kind", "kind"],
    ["expected_command_id", "command_id"],
    ["expected_request_digest", "immutable_request_digest"],
    ["expected_claim_shape", "claim_shape"],
  ] as const;
  const rows = database.prepare(
    'PRAGMA main.foreign_key_list("fleet_scope_claim_recovery")',
  ).all() as Array<{
    readonly id: number;
    readonly seq: number;
    readonly table: string;
    readonly from: string;
    readonly to: string;
    readonly on_update: string;
    readonly on_delete: string;
  }>;
  const groups = new Map<number, typeof rows>();
  for (const row of rows) {
    if (row.table !== "fleet_scope_command_claim") continue;
    const group = groups.get(row.id) ?? [];
    group.push(row);
    groups.set(row.id, group);
  }
  const found = [...groups.values()].some((group) => {
    group.sort((left, right) => left.seq - right.seq);
    return group.length === expected.length && group.every((row, offset) => {
      const mapping = expected[offset];
      return mapping !== undefined && row.from === mapping[0] && row.to === mapping[1] &&
        row.on_update === "NO ACTION" && row.on_delete === "NO ACTION";
    });
  });
  if (!found) {
    throw new Error("schema-v12 scope-claim recovery lacks its exact claim foreign key");
  }
}

function assertSchemaObjects(database: AuthoritySchemaSqlV12): void {
  const tableCount = SCHEMA_OBJECTS.filter((object) => object.type === "table").length;
  const triggerCount = SCHEMA_OBJECTS.filter((object) => object.type === "trigger").length;
  if (SCHEMA_OBJECTS.length !== 9 || tableCount !== 1 || triggerCount !== 8) {
    throw new Error("schema-v12 scope-claim recovery object taxonomy is not 1+8");
  }
  const names = SCHEMA_OBJECTS.map((object) => object.name);
  if (new Set(names).size !== names.length) {
    throw new Error("schema-v12 scope-claim recovery object names are not unique");
  }
  const rows = database.prepare(
    `SELECT type, name, tbl_name, sql
     FROM sqlite_schema
     WHERE name IN (${names.map(() => "?").join(", ")})
     ORDER BY name`,
  ).all(...names) as Array<{
    readonly type: string;
    readonly name: string;
    readonly tbl_name: string;
    readonly sql: string | null;
  }>;
  if (rows.length !== SCHEMA_OBJECTS.length) {
    throw new Error("schema-v12 scope-claim recovery objects are missing");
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
      throw new Error(`schema-v12 scope-claim recovery object mismatch: ${expected.name}`);
    }
  }

  const auxiliary = database.prepare(
    `SELECT type, name, tbl_name
     FROM sqlite_schema
     WHERE sql IS NOT NULL
       AND type IN ('index', 'trigger')
       AND tbl_name COLLATE NOCASE = 'fleet_scope_claim_recovery'
     ORDER BY type, name`,
  ).all() as Array<{
    readonly type: string;
    readonly name: string;
    readonly tbl_name: string;
  }>;
  const expectedAuxiliary = SCHEMA_OBJECTS
    .filter((object) => object.type === "trigger" &&
      object.tableName === "fleet_scope_claim_recovery")
    .map((object) => `${object.type}:${object.name}:${object.tableName}`)
    .sort();
  const actualAuxiliary = auxiliary
    .map((object) => `${object.type}:${object.name}:${object.tbl_name}`)
    .sort();
  if (
    actualAuxiliary.length !== expectedAuxiliary.length ||
    actualAuxiliary.some((object, index) => object !== expectedAuxiliary[index])
  ) {
    throw new Error("schema-v12 scope-claim recovery has unexpected owned auxiliary objects");
  }
}

/**
 * Installs only the schema-v12 scope-claim recovery structural authority after
 * the exact rotate fragment already exists. This intermediate slice publishes
 * no migration marker and exposes no controller or recovery command.
 */
export function installScopeClaimRecoveryAuthoritySchemaV12(database: AuthoritySchemaSqlV12): void {
  assertAuthorityConnection(database, true);
  assertNoTemporaryAuthorityObjects(
    database,
    PROTECTED_TEMP_TABLE_NAMES,
    "schema-v12 scope-claim recovery",
  );
  assertRotateAuthoritySchemaV12(database, "rotate");
  assertParentContracts(database);

  database.exec("SAVEPOINT install_scope_claim_recovery_authority_schema_v12");
  try {
    database.exec(`${SCOPE_CLAIM_RECOVERY_TABLE_SQL};`);
    for (const sql of Object.values(TABLE_TRIGGER_SQL)) database.exec(`${sql};`);
    for (const object of SCOPE_CLAIM_RECOVERY_SCOPE_COMMAND_AUXILIARY_OBJECTS) {
      database.exec(`${object.sql};`);
    }
    assertScopeClaimRecoveryAuthoritySchemaV12(database);
    database.exec("RELEASE install_scope_claim_recovery_authority_schema_v12");
  } catch (error) {
    try {
      database.exec("ROLLBACK TO install_scope_claim_recovery_authority_schema_v12");
      database.exec("RELEASE install_scope_claim_recovery_authority_schema_v12");
    } catch {
      // Preserve the first failure. The caller owns an independently ended
      // surrounding transaction or a connection whose savepoint was lost.
    }
    throw error;
  }
}

/** Fails closed on parent drift, TEMP/auxiliary drift, or any changed owned object. */
export function assertScopeClaimRecoveryAuthoritySchemaV12(
  database: AuthoritySchemaSqlV12,
  composition: "full" | "session" = "full",
): void {
  assertAuthorityConnection(database, false);
  assertNoTemporaryAuthorityObjects(
    database,
    PROTECTED_TEMP_TABLE_NAMES,
    "schema-v12 scope-claim recovery",
  );
  assertParentContracts(database);
  assertRotateAuthoritySchemaV12(database, composition);
  assertSchemaObjects(database);
  assertExactRecoveryForeignKey(database);
  const violations = database.prepare("PRAGMA foreign_key_check").all();
  if (violations.length !== 0) {
    throw new Error("schema-v12 scope-claim recovery has foreign key violations");
  }
}
