import type { DatabaseSync } from "node:sqlite";

import {
  assertNoTemporaryAuthorityObjects,
  normalizeSqlStructure,
} from "./sqlite-schema-sql.ts";

type SchemaObject = {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly tableName: string;
  readonly sql: string;
};

/**
 * Exact parent singleton required by the complete schema-v12 installer. Keeping
 * these bytes beside the fragment prevents a prose/substring assertion from
 * accepting constraints that exist only in comments or use different FK timing.
 */
export const PLATFORM_AUTHORITY_STATE_SCHEMA_V12_SQL = `
  CREATE TABLE platform_authority_state (
    singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
    deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch > 0),
    active_binding_id TEXT,
    active_binding_digest TEXT
      CHECK (active_binding_digest IS NULL OR (
        length(CAST(active_binding_digest AS BLOB)) = 71
        AND instr(active_binding_digest, char(0)) = 0
        AND substr(active_binding_digest, 1, 7) = 'sha256:'
        AND substr(active_binding_digest, 8) NOT GLOB '*[^0-9a-f]*'
      )),
    active_binding_publication_epoch INTEGER
      CHECK (active_binding_publication_epoch IS NULL
        OR active_binding_publication_epoch > 0),
    next_binding_publication_epoch INTEGER NOT NULL DEFAULT 1
      CHECK (next_binding_publication_epoch > 0),
    updated_at_ms INTEGER NOT NULL,
    CHECK (
      (active_binding_id IS NULL AND active_binding_digest IS NULL
        AND active_binding_publication_epoch IS NULL)
      OR
      (active_binding_id IS NOT NULL AND active_binding_digest IS NOT NULL
        AND active_binding_publication_epoch IS NOT NULL)
    ),
    CHECK (next_binding_publication_epoch > COALESCE(active_binding_publication_epoch, 0)),
    FOREIGN KEY (active_binding_id, active_binding_digest, active_binding_publication_epoch)
      REFERENCES fleet_deployment_bindings(binding_id, binding_digest, publication_epoch)
  ) STRICT
`;

const RESTORE_OPERATION_TABLE_SQL = `
  CREATE TABLE local_workspace_restore_operations (
    restore_operation_id TEXT PRIMARY KEY
      CHECK (
        length(CAST(restore_operation_id AS BLOB)) = 36
        AND instr(restore_operation_id, char(0)) = 0
        AND substr(restore_operation_id, 9, 1) = '-'
        AND substr(restore_operation_id, 14, 1) = '-'
        AND substr(restore_operation_id, 19, 1) = '-'
        AND substr(restore_operation_id, 24, 1) = '-'
        AND length(CAST(replace(restore_operation_id, '-', '') AS BLOB)) = 32
        AND replace(restore_operation_id, '-', '') NOT GLOB '*[^0-9a-f]*'
      ),
    service_principal_id TEXT NOT NULL
      CHECK (length(CAST(service_principal_id AS BLOB)) BETWEEN 1 AND 1024
        AND instr(service_principal_id, char(0)) = 0),
    trace_id TEXT NOT NULL
      CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024
        AND instr(trace_id, char(0)) = 0),
    reason TEXT NOT NULL
      CHECK (length(CAST(reason AS BLOB)) BETWEEN 1 AND 1024
        AND instr(reason, char(0)) = 0),
    canonical_backup_root TEXT NOT NULL
      CHECK (length(CAST(canonical_backup_root AS BLOB)) BETWEEN 1 AND 4096
        AND instr(canonical_backup_root, char(0)) = 0),
    canonical_target_root TEXT NOT NULL
      CHECK (length(CAST(canonical_target_root AS BLOB)) BETWEEN 1 AND 4096
        AND instr(canonical_target_root, char(0)) = 0),
    canonical_fleet_spec_path TEXT NOT NULL
      CHECK (length(CAST(canonical_fleet_spec_path AS BLOB)) BETWEEN 1 AND 4096
        AND instr(canonical_fleet_spec_path, char(0)) = 0),
    limits_digest TEXT NOT NULL
      CHECK (length(CAST(limits_digest AS BLOB)) = 71
        AND instr(limits_digest, char(0)) = 0
        AND substr(limits_digest, 1, 7) = 'sha256:'
        AND substr(limits_digest, 8) NOT GLOB '*[^0-9a-f]*'),
    immutable_input_digest TEXT NOT NULL
      CHECK (length(CAST(immutable_input_digest AS BLOB)) = 71
        AND instr(immutable_input_digest, char(0)) = 0
        AND substr(immutable_input_digest, 1, 7) = 'sha256:'
        AND substr(immutable_input_digest, 8) NOT GLOB '*[^0-9a-f]*'),
    expected_deployment_epoch INTEGER NOT NULL
      CHECK (expected_deployment_epoch > 0
        AND expected_deployment_epoch < 9223372036854775807),
    claimed_deployment_epoch INTEGER NOT NULL
      CHECK (claimed_deployment_epoch = expected_deployment_epoch + 1),
    created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
    UNIQUE (expected_deployment_epoch)
  ) STRICT
`;

const DEPLOYMENT_BINDING_TABLE_SQL = `
  CREATE TABLE fleet_deployment_bindings (
    binding_id TEXT PRIMARY KEY
      CHECK (length(CAST(binding_id AS BLOB)) = 68
        AND instr(binding_id, char(0)) = 0
        AND substr(binding_id, 1, 4) = 'bdg_'
        AND substr(binding_id, 5) NOT GLOB '*[^0-9a-f]*'),
    scope_id TEXT NOT NULL
      CHECK (length(CAST(scope_id AS BLOB)) = 32
        AND instr(scope_id, char(0)) = 0
        AND scope_id NOT GLOB '*[^0-9a-f]*'),
    fleet_owner TEXT NOT NULL
      CHECK (length(CAST(fleet_owner AS BLOB)) = 32
        AND instr(fleet_owner, char(0)) = 0
        AND fleet_owner NOT GLOB '*[^0-9a-f]*'),
    document_version INTEGER NOT NULL CHECK (document_version = 3),
    canonical_payload_bytes BLOB NOT NULL
      CHECK (length(canonical_payload_bytes) BETWEEN 1 AND 8388608),
    binding_digest TEXT NOT NULL
      CHECK (length(CAST(binding_digest AS BLOB)) = 71
        AND instr(binding_digest, char(0)) = 0
        AND substr(binding_digest, 1, 7) = 'sha256:'
        AND substr(binding_digest, 8) NOT GLOB '*[^0-9a-f]*'),
    canonical_envelope_bytes BLOB NOT NULL
      CHECK (length(canonical_envelope_bytes) BETWEEN 1 AND 12582912),
    configured_image_reference TEXT NOT NULL
      CHECK (length(CAST(configured_image_reference AS BLOB)) BETWEEN 1 AND 1024
        AND instr(configured_image_reference, char(0)) = 0),
    full_image_identity TEXT NOT NULL
      CHECK (length(CAST(full_image_identity AS BLOB)) = 71
        AND instr(full_image_identity, char(0)) = 0
        AND substr(full_image_identity, 1, 7) = 'sha256:'
        AND substr(full_image_identity, 8) NOT GLOB '*[^0-9a-f]*'),
    immutable_product_set_digest TEXT NOT NULL
      CHECK (length(CAST(immutable_product_set_digest AS BLOB)) = 71
        AND instr(immutable_product_set_digest, char(0)) = 0
        AND substr(immutable_product_set_digest, 1, 7) = 'sha256:'
        AND substr(immutable_product_set_digest, 8) NOT GLOB '*[^0-9a-f]*'),
    created_by_service_principal_id TEXT NOT NULL
      CHECK (length(CAST(created_by_service_principal_id AS BLOB)) BETWEEN 1 AND 1024
        AND instr(created_by_service_principal_id, char(0)) = 0),
    created_trace_id TEXT NOT NULL
      CHECK (length(CAST(created_trace_id AS BLOB)) BETWEEN 1 AND 1024
        AND instr(created_trace_id, char(0)) = 0),
    created_reason TEXT NOT NULL
      CHECK (length(CAST(created_reason AS BLOB)) BETWEEN 1 AND 1024
        AND instr(created_reason, char(0)) = 0),
    created_deployment_epoch INTEGER NOT NULL CHECK (created_deployment_epoch > 0),
    publication_epoch INTEGER NOT NULL UNIQUE CHECK (publication_epoch > 0),
    created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
    UNIQUE (binding_id, binding_digest),
    UNIQUE (binding_id, binding_digest, publication_epoch),
    CHECK (scope_id = fleet_owner),
    CHECK (substr(binding_id, 5) = substr(binding_digest, 8))
  ) STRICT
`;

const TRIGGER_SQL = Object.freeze({
  platform_deployment_epoch_offline_restore_only: `
    CREATE TRIGGER platform_deployment_epoch_offline_restore_only
    BEFORE UPDATE OF deployment_epoch ON platform_authority_state
    WHEN NEW.deployment_epoch IS NOT OLD.deployment_epoch
     AND NOT (
           OLD.deployment_epoch < 9223372036854775807
           AND NEW.deployment_epoch = OLD.deployment_epoch + 1
           AND EXISTS (
             SELECT 1 FROM local_workspace_restore_operations r
             WHERE r.expected_deployment_epoch = OLD.deployment_epoch
               AND r.claimed_deployment_epoch = NEW.deployment_epoch
           )
         )
    BEGIN
      SELECT RAISE(ABORT, 'deployment epoch change lacks offline restore authority');
    END
  `,
  platform_authority_state_retained: `
    CREATE TRIGGER platform_authority_state_retained
    BEFORE DELETE ON platform_authority_state
    BEGIN
      SELECT RAISE(ABORT, 'platform authority singleton is retained');
    END
  `,
  local_workspace_restore_operation_epoch_cas: `
    CREATE TRIGGER local_workspace_restore_operation_epoch_cas
    AFTER INSERT ON local_workspace_restore_operations
    BEGIN
      UPDATE platform_authority_state
      SET deployment_epoch = NEW.claimed_deployment_epoch,
          updated_at_ms = NEW.created_at_ms
      WHERE singleton = 1
        AND deployment_epoch = NEW.expected_deployment_epoch;
      SELECT CASE WHEN changes() <> 1
        THEN RAISE(ABORT, 'offline restore deployment epoch CAS lost') END;
    END
  `,
  local_workspace_restore_operation_immutable: `
    CREATE TRIGGER local_workspace_restore_operation_immutable
    BEFORE UPDATE ON local_workspace_restore_operations
    BEGIN
      SELECT RAISE(ABORT, 'offline restore operation is immutable');
    END
  `,
  local_workspace_restore_operation_retained: `
    CREATE TRIGGER local_workspace_restore_operation_retained
    BEFORE DELETE ON local_workspace_restore_operations
    BEGIN
      SELECT RAISE(ABORT, 'offline restore operation is retained');
    END
  `,
  fleet_deployment_bindings_immutable: `
    CREATE TRIGGER fleet_deployment_bindings_immutable
    BEFORE UPDATE ON fleet_deployment_bindings
    BEGIN
      SELECT RAISE(ABORT, 'deployment binding is immutable');
    END
  `,
  fleet_deployment_bindings_retained: `
    CREATE TRIGGER fleet_deployment_bindings_retained
    BEFORE DELETE ON fleet_deployment_bindings
    BEGIN
      SELECT RAISE(ABORT, 'deployment binding is retained');
    END
  `,
  fleet_deployment_binding_publication_epoch_exact: `
    CREATE TRIGGER fleet_deployment_binding_publication_epoch_exact
    BEFORE INSERT ON fleet_deployment_bindings
    WHEN NEW.publication_epoch <> (
           SELECT next_binding_publication_epoch FROM platform_authority_state
         )
      OR NEW.publication_epoch >= 9223372036854775807
    BEGIN
      SELECT RAISE(ABORT, 'deployment binding publication epoch mismatch');
    END
  `,
  platform_active_binding_publication_monotonic: `
    CREATE TRIGGER platform_active_binding_publication_monotonic
    BEFORE UPDATE OF active_binding_id, active_binding_digest,
                     active_binding_publication_epoch, next_binding_publication_epoch
    ON platform_authority_state
    WHEN NOT (
           NEW.active_binding_id IS OLD.active_binding_id
           AND NEW.active_binding_digest IS OLD.active_binding_digest
           AND NEW.active_binding_publication_epoch IS OLD.active_binding_publication_epoch
           AND NEW.next_binding_publication_epoch = OLD.next_binding_publication_epoch
         )
     AND NOT (
           NEW.active_binding_id IS NOT NULL
           AND NEW.active_binding_digest IS NOT NULL
           AND NEW.active_binding_publication_epoch = OLD.next_binding_publication_epoch
           AND NEW.next_binding_publication_epoch = OLD.next_binding_publication_epoch + 1
           AND (OLD.active_binding_publication_epoch IS NULL
                OR NEW.active_binding_publication_epoch > OLD.active_binding_publication_epoch)
           AND EXISTS (
             SELECT 1 FROM fleet_deployment_bindings b
             WHERE b.binding_id = NEW.active_binding_id
               AND b.binding_digest = NEW.active_binding_digest
               AND b.publication_epoch = NEW.active_binding_publication_epoch
           )
         )
    BEGIN
      SELECT RAISE(ABORT, 'illegal deployment binding publication');
    END
  `,
  fleet_deployment_binding_publish: `
    CREATE TRIGGER fleet_deployment_binding_publish
    AFTER INSERT ON fleet_deployment_bindings
    BEGIN
      UPDATE platform_authority_state
      SET active_binding_id = NEW.binding_id,
          active_binding_digest = NEW.binding_digest,
          active_binding_publication_epoch = NEW.publication_epoch,
          next_binding_publication_epoch = NEW.publication_epoch + 1
      WHERE next_binding_publication_epoch = NEW.publication_epoch;
      SELECT CASE WHEN changes() <> 1
        THEN RAISE(ABORT, 'deployment binding publication CAS lost') END;
    END
  `,
} as const);

const SCHEMA_OBJECTS: readonly SchemaObject[] = Object.freeze([
  {
    type: "table",
    name: "local_workspace_restore_operations",
    tableName: "local_workspace_restore_operations",
    sql: RESTORE_OPERATION_TABLE_SQL,
  },
  {
    type: "table",
    name: "fleet_deployment_bindings",
    tableName: "fleet_deployment_bindings",
    sql: DEPLOYMENT_BINDING_TABLE_SQL,
  },
  ...Object.entries(TRIGGER_SQL).map(([name, sql]) => Object.freeze({
    type: "trigger" as const,
    name,
    tableName: name.startsWith("local_workspace_restore_operation_")
      ? "local_workspace_restore_operations"
      : name.startsWith("fleet_deployment_binding") || name.startsWith("fleet_deployment_bindings")
        ? "fleet_deployment_bindings"
        : "platform_authority_state",
    sql,
  })),
]);

export const DEPLOYMENT_BINDING_AUTHORITY_SCHEMA_V12_OBJECT_NAMES = Object.freeze(
  SCHEMA_OBJECTS.map((object) => object.name),
);

const PROTECTED_TEMP_TABLE_NAMES = Object.freeze([
  "platform_authority_state",
  "local_workspace_restore_operations",
  "fleet_deployment_bindings",
]);

type SqlRow = Record<string, null | number | bigint | string | Uint8Array>;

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
    throw new Error("schema-v12 deployment-binding authority requires PRAGMA foreign_keys = 1");
  }
  if (pragmaInteger(database, "recursive_triggers") !== 1) {
    throw new Error("schema-v12 deployment-binding authority requires PRAGMA recursive_triggers = 1");
  }
  if (pragmaInteger(database, "ignore_check_constraints") !== 0) {
    throw new Error("schema-v12 deployment-binding authority requires PRAGMA ignore_check_constraints = 0");
  }
  if (requireWriter && pragmaInteger(database, "query_only") !== 0) {
    throw new Error("schema-v12 deployment-binding authority installer requires a writer connection");
  }
}

function assertPlatformAuthorityStateV12Shape(database: DatabaseSync): void {
  const columns = database.prepare("PRAGMA table_info(platform_authority_state)").all() as Array<{
    readonly name: string;
    readonly type: string;
    readonly notnull: number;
    readonly dflt_value: string | null;
    readonly pk: number;
  }>;
  const requiredColumns = new Map<string, readonly [string, number, number]>([
    ["singleton", ["INTEGER", 0, 1]],
    ["deployment_epoch", ["INTEGER", 1, 0]],
    ["active_binding_id", ["TEXT", 0, 0]],
    ["active_binding_digest", ["TEXT", 0, 0]],
    ["active_binding_publication_epoch", ["INTEGER", 0, 0]],
    ["next_binding_publication_epoch", ["INTEGER", 1, 0]],
    ["updated_at_ms", ["INTEGER", 1, 0]],
  ]);
  for (const [name, expected] of requiredColumns) {
    const column = columns.find((candidate) => candidate.name === name);
    if (
      column === undefined ||
      column.type.toUpperCase() !== expected[0] ||
      column.notnull !== expected[1] ||
      column.pk !== expected[2]
    ) {
      throw new Error(`platform_authority_state has an incompatible schema-v12 column: ${name}`);
    }
    if (name === "next_binding_publication_epoch" && column.dflt_value !== "1") {
      throw new Error("platform_authority_state next binding publication epoch must default to 1");
    }
  }

  const tableList = database.prepare("PRAGMA table_list").all() as Array<{
    readonly name: string;
    readonly strict: number;
  }>;
  if (!tableList.some((table) => table.name === "platform_authority_state" && table.strict === 1)) {
    throw new Error("platform_authority_state must be a STRICT table");
  }

  const schema = database.prepare(
    "SELECT sql FROM sqlite_schema WHERE type = 'table' AND name = 'platform_authority_state'",
  ).get() as { readonly sql?: unknown } | undefined;
  if (
    typeof schema?.sql !== "string" ||
    normalizeSqlStructure(schema.sql) !==
      normalizeSqlStructure(PLATFORM_AUTHORITY_STATE_SCHEMA_V12_SQL)
  ) {
    throw new Error("platform_authority_state does not match the exact schema-v12 singleton definition");
  }

  const foreignKeys = database.prepare("PRAGMA foreign_key_list(platform_authority_state)").all() as Array<{
    readonly id: number;
    readonly seq: number;
    readonly table: string;
    readonly from: string;
    readonly to: string;
    readonly on_update: string;
    readonly on_delete: string;
  }>;
  const bindingGroups = new Map<number, typeof foreignKeys>();
  for (const key of foreignKeys) {
    if (key.table !== "fleet_deployment_bindings") continue;
    const group = bindingGroups.get(key.id) ?? [];
    group.push(key);
    bindingGroups.set(key.id, group);
  }
  const hasExactBindingForeignKey = [...bindingGroups.values()].some((keys) => {
    if (keys.length !== 3 || keys.some((key) => key.on_update !== "NO ACTION" || key.on_delete !== "NO ACTION")) {
      return false;
    }
    const mappings = new Set(keys.map((key) => `${key.from}:${key.to}`));
    return mappings.size === 3 &&
      mappings.has("active_binding_id:binding_id") &&
      mappings.has("active_binding_digest:binding_digest") &&
      mappings.has("active_binding_publication_epoch:publication_epoch");
  });
  if (!hasExactBindingForeignKey) {
    throw new Error("platform_authority_state lacks the exact active deployment-binding triple foreign key");
  }
}

function assertSchemaObjects(database: DatabaseSync): void {
  const rows = database.prepare(
    `SELECT type, name, tbl_name, sql
     FROM sqlite_schema
     WHERE name IN (${SCHEMA_OBJECTS.map(() => "?").join(", ")})
     ORDER BY name`,
  ).all(...SCHEMA_OBJECTS.map((object) => object.name)) as Array<{
    readonly type: string;
    readonly name: string;
    readonly tbl_name: string;
    readonly sql: string | null;
  }>;
  if (rows.length !== SCHEMA_OBJECTS.length) {
    throw new Error("schema-v12 deployment-binding authority objects are missing");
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
      throw new Error(`schema-v12 deployment-binding authority object mismatch: ${expected.name}`);
    }
  }

  const unexpectedOwnedObjects = database.prepare(
    `SELECT type, name FROM sqlite_schema
     WHERE tbl_name COLLATE NOCASE IN (
       'platform_authority_state',
       'local_workspace_restore_operations',
       'fleet_deployment_bindings'
     )
       AND type IN ('index', 'trigger') AND sql IS NOT NULL
     ORDER BY type, name`,
  ).all() as Array<{ readonly type: string; readonly name: string }>;
  const expectedChildObjects = SCHEMA_OBJECTS
    .filter((object) => object.type === "trigger")
    .map((object) => `trigger:${object.name}`)
    .sort();
  const actualChildObjects = unexpectedOwnedObjects.map((object) => `${object.type}:${object.name}`).sort();
  if (
    actualChildObjects.length !== expectedChildObjects.length ||
    actualChildObjects.some((object, index) => object !== expectedChildObjects[index])
  ) {
    throw new Error("schema-v12 deployment-binding authority has unexpected owned auxiliary objects");
  }
}

/**
 * Installs only the isolated schema-v12 binding/restore fragment. The caller owns
 * creation of the complete platform_authority_state v12 table and the route-
 * authority migration/version decision.
 */
export function installDeploymentBindingAuthoritySchemaV12(database: DatabaseSync): void {
  assertAuthorityConnection(database, true);
  assertNoTemporaryAuthorityObjects(
    database,
    PROTECTED_TEMP_TABLE_NAMES,
    "schema-v12 deployment-binding authority",
  );
  assertPlatformAuthorityStateV12Shape(database);
  database.exec("SAVEPOINT install_deployment_binding_authority_schema_v12");
  try {
    database.exec(`${RESTORE_OPERATION_TABLE_SQL}; ${DEPLOYMENT_BINDING_TABLE_SQL};`);
    for (const sql of Object.values(TRIGGER_SQL)) database.exec(`${sql};`);
    assertDeploymentBindingAuthoritySchemaV12(database);
    database.exec("RELEASE install_deployment_binding_authority_schema_v12");
  } catch (error) {
    try {
      database.exec("ROLLBACK TO install_deployment_binding_authority_schema_v12");
      database.exec("RELEASE install_deployment_binding_authority_schema_v12");
    } catch {
      // Preserve the installation failure; the caller must discard a connection
      // whose surrounding transaction was independently terminated.
    }
    throw error;
  }
}

/** Fails closed on a wrong connection contract or any altered owned schema object. */
export function assertDeploymentBindingAuthoritySchemaV12(database: DatabaseSync): void {
  assertAuthorityConnection(database, false);
  assertNoTemporaryAuthorityObjects(
    database,
    PROTECTED_TEMP_TABLE_NAMES,
    "schema-v12 deployment-binding authority",
  );
  assertPlatformAuthorityStateV12Shape(database);
  assertSchemaObjects(database);
  const violations = database.prepare("PRAGMA foreign_key_check").all();
  if (violations.length !== 0) {
    throw new Error("schema-v12 deployment-binding authority has foreign key violations");
  }
}
