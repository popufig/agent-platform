import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import {
  installDeploymentBindingAuthoritySchemaV12,
  PLATFORM_AUTHORITY_STATE_SCHEMA_V12_SQL,
} from "./deployment-binding-authority-schema-v12.ts";
import {
  assertRotateAuthoritySchemaV12,
  installRotateAuthoritySchemaV12,
  ROTATE_AUTHORITY_SCHEMA_V12_OBJECT_NAMES,
} from "./rotate-authority-schema-v12.ts";
import {
  assertScopeClaimRecoveryAuthoritySchemaV12,
  installScopeClaimRecoveryAuthoritySchemaV12,
  SCOPE_CLAIM_RECOVERY_AUTHORITY_SCHEMA_V12_OBJECT_NAMES,
} from "./scope-claim-recovery-authority-schema-v12.ts";
import {
  assertScopeCommandAuthoritySchemaV12,
  SCOPE_COMMAND_AUTHORITY_SCHEMA_V12_OBJECT_NAMES,
} from "./scope-command-authority-schema-v12.ts";

const HEX_0 = "0".repeat(64);
const HEX_A = "a".repeat(64);
const HEX_B = "b".repeat(64);
const HEX_C = "c".repeat(64);
const SCOPE_ID = HEX_0.slice(0, 32);
const BINDING_ID = `bdg_${HEX_A}`;
const BINDING_DIGEST = `sha256:${HEX_A}`;
const OLD_BATCH_ID = "00000000-0000-0000-0000-000000000090";
const MAX_ORDERED_DESIRED_FLEET_BYTES = 8 * 1024 * 1024;

const EXECUTOR_VERIFIER = Buffer.alloc(32, 0x11);
const CLAIM_VERIFIER = Buffer.alloc(32, 0x22);
const NEXT_EXECUTOR_VERIFIER = Buffer.alloc(32, 0x33);
const NEXT_CLAIM_VERIFIER = Buffer.alloc(32, 0x44);

const ROTATE_OWNERSHIP_COLUMNS = Object.freeze([
  "rotate_operation_id",
  "rotate_step_ordinal",
  "rotate_scope_claim_id",
  "rotate_scope_claim_epoch",
  "rotate_scope_id",
  "rotate_scope_claim_kind",
  "rotate_scope_claim_shape",
  "rotate_immutable_request_digest",
  "rotate_child_kind",
  "rotate_child_authority_id",
  "rotate_creator_executor_epoch",
  "rotate_creator_deployment_epoch",
  "rotate_immutable_child_digest",
] as const);

type SharedTable = Readonly<{
  table: string;
  idColumn: string;
  childKind: string;
  baseColumns?: string;
  ordinaryColumns?: string;
  workspace?: boolean;
}>;

const SHARED_TABLES: readonly SharedTable[] = Object.freeze([
  {
    table: "scope_drains",
    idColumn: "drain_id",
    childKind: "DRAIN",
    baseColumns: `
      scope_id TEXT NOT NULL,
      scope_claim_id TEXT NOT NULL,
      scope_claim_epoch INTEGER NOT NULL,
      scope_claim_kind TEXT NOT NULL CHECK (scope_claim_kind IN ('DOWN', 'ROTATE')),
      scope_claim_shape TEXT NOT NULL CHECK (
        scope_claim_shape IN ('DOWN_ACTIVE_DRAIN', 'DOWN_ACTIVE_WAIT', 'ROTATE_ACTIVE')
      ),
      scope_claim_child_ordinal INTEGER NOT NULL CHECK (scope_claim_child_ordinal > 0),
      scope_claim_child_kind TEXT NOT NULL CHECK (scope_claim_child_kind = 'DRAIN'),
      state TEXT NOT NULL CHECK (state IN ('DRAINING', 'RETIRED')),
      UNIQUE (
        drain_id, scope_id, scope_claim_id, scope_claim_epoch, scope_claim_kind,
        scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind
      ),
      FOREIGN KEY (
        scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
        scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind, drain_id
      ) REFERENCES fleet_scope_lifecycle_child_ref (
        scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
        scope_claim_shape, child_ordinal, child_kind, child_authority_id
      ) DEFERRABLE INITIALLY DEFERRED,
    `,
  },
  { table: "route_retirements", idColumn: "retirement_id", childKind: "RETIREMENT" },
  {
    table: "workspace_operations",
    idColumn: "operation_id",
    childKind: "WORKSPACE_CAPTURE",
    ordinaryColumns: "kind TEXT NOT NULL CHECK (kind IN ('CAPTURE', 'RESTORE')),",
    workspace: true,
  },
  {
    table: "route_batches",
    idColumn: "batch_id",
    childKind: "STARTUP_BATCH",
    baseColumns: `
      scope_id TEXT NOT NULL,
      scope_claim_id TEXT NOT NULL,
      scope_claim_epoch INTEGER NOT NULL,
      scope_claim_kind TEXT NOT NULL CHECK (scope_claim_kind IN ('UP', 'ROTATE')),
      scope_claim_shape TEXT NOT NULL CHECK (scope_claim_shape IN ('UP_FROM_IDLE', 'ROTATE_ACTIVE')),
      scope_claim_child_ordinal INTEGER NOT NULL CHECK (scope_claim_child_ordinal > 0),
      scope_claim_child_kind TEXT NOT NULL CHECK (scope_claim_child_kind = 'STARTUP_BATCH'),
      state TEXT NOT NULL CHECK (state IN ('PREPARED', 'CLEANING', 'ACTIVE', 'ABORTED')),
      UNIQUE (
        batch_id, scope_id, scope_claim_id, scope_claim_epoch, scope_claim_kind,
        scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind
      ),
      FOREIGN KEY (
        scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
        scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind, batch_id
      ) REFERENCES fleet_scope_lifecycle_child_ref (
        scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
        scope_claim_shape, child_ordinal, child_kind, child_authority_id
      ) DEFERRABLE INITIALLY DEFERRED,
    `,
  },
  { table: "prepared_route_startups", idColumn: "route_id", childKind: "STARTUP_ROUTE" },
  {
    table: "prepared_restore_crash_recoveries",
    idColumn: "restore_recovery_operation_id",
    childKind: "RESTORE_RECOVERY",
  },
  {
    table: "prepared_route_startup_cleanup_operations",
    idColumn: "recovery_operation_id",
    childKind: "PREPARED_CLEANUP",
  },
  {
    table: "startup_orphan_recovery",
    idColumn: "orphan_recovery_operation_id",
    childKind: "STARTUP_ORPHAN_RECOVERY",
  },
]);

function uuid(value: number): string {
  return `00000000-0000-0000-0000-${value.toString(16).padStart(12, "0")}`;
}

function ownershipColumnsSql(): string {
  return `
    rotate_operation_id TEXT,
    rotate_step_ordinal INTEGER,
    rotate_scope_claim_id TEXT,
    rotate_scope_claim_epoch INTEGER,
    rotate_scope_id TEXT,
    rotate_scope_claim_kind TEXT,
    rotate_scope_claim_shape TEXT,
    rotate_immutable_request_digest TEXT,
    rotate_child_kind TEXT,
    rotate_child_authority_id TEXT,
    rotate_creator_executor_epoch INTEGER,
    rotate_creator_deployment_epoch INTEGER,
    rotate_immutable_child_digest TEXT
  `;
}

function allNullOwnershipSql(): string {
  return ROTATE_OWNERSHIP_COLUMNS.map((column) => `${column} IS NULL`).join(" AND ");
}

function allNonNullOwnershipSql(): string {
  return ROTATE_OWNERSHIP_COLUMNS.map((column) => `${column} IS NOT NULL`).join(" AND ");
}

function ownershipCheckSql(table: SharedTable): string {
  const discriminator = table.workspace
    ? `CAST(rotate_child_authority_id AS BLOB) = CAST(operation_id AS BLOB)
       AND ((kind COLLATE BINARY = 'CAPTURE'
         AND rotate_child_kind COLLATE BINARY = 'WORKSPACE_CAPTURE')
         OR (kind COLLATE BINARY = 'RESTORE'
         AND rotate_child_kind COLLATE BINARY = 'WORKSPACE_RESTORE'))`
    : `rotate_child_kind COLLATE BINARY = '${table.childKind}'
       AND CAST(rotate_child_authority_id AS BLOB) = CAST(${table.idColumn} AS BLOB)`;
  return `CHECK (
    (${allNullOwnershipSql()})
    OR
    (${allNonNullOwnershipSql()}
      AND rotate_scope_claim_kind COLLATE BINARY = 'ROTATE'
      AND rotate_scope_claim_shape COLLATE BINARY = 'ROTATE_ACTIVE'
      AND ${discriminator})
  )`;
}

function ownershipForeignKeySql(): string {
  return `FOREIGN KEY (
    rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id,
    rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal,
    rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest,
    rotate_creator_executor_epoch, rotate_creator_deployment_epoch,
    rotate_immutable_child_digest
  ) REFERENCES fleet_rotate_child_ref (
    operation_id, scope_claim_id, scope_claim_epoch, scope_id,
    scope_claim_kind, scope_claim_shape, step_ordinal,
    child_kind, child_authority_id, immutable_request_digest,
    creator_executor_epoch, creator_deployment_epoch, immutable_child_digest
  ) DEFERRABLE INITIALLY DEFERRED`;
}

function sharedTableSql(table: SharedTable): string {
  return `
    CREATE TABLE ${table.table} (
      ${table.idColumn} TEXT PRIMARY KEY,
      ${table.ordinaryColumns ?? ""}
      ${ownershipColumnsSql()},
      ${table.baseColumns ?? ""}
      ${ownershipCheckSql(table)},
      ${ownershipForeignKeySql()}
    ) STRICT;
  `;
}

function insertBinding(database: DatabaseSync, deploymentEpoch: number): void {
  // Schema-only retained parent scaffolding. These bytes satisfy the isolated
  // SQL authority shape; they are intentionally not evidence for the v3 codec,
  // whose closed canonical payload contract has its own executable test suite.
  database.prepare(
    `INSERT INTO fleet_deployment_bindings(
       binding_id, scope_id, fleet_owner, document_version,
       canonical_payload_bytes, binding_digest, canonical_envelope_bytes,
       configured_image_reference, full_image_identity, immutable_product_set_digest,
       created_by_service_principal_id, created_trace_id, created_reason,
       created_deployment_epoch, publication_epoch, created_at_ms
     ) VALUES (?, ?, ?, 3, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
  ).run(
    BINDING_ID,
    SCOPE_ID,
    SCOPE_ID,
    Buffer.from('{"document_version":3}', "utf8"),
    BINDING_DIGEST,
    Buffer.from('{"binding":"a"}', "utf8"),
    "agent-platform:test",
    `sha256:${HEX_B}`,
    `sha256:${HEX_C}`,
    "rotate-test-principal",
    "rotate-test-trace",
    "rotate schema fixture",
    deploymentEpoch,
    100,
  );
}

type FixtureOptions = Readonly<{
  foreignKeys?: 0 | 1;
  recursiveTriggers?: 0 | 1;
  ignoreCheckConstraints?: 0 | 1;
  install?: boolean;
  deploymentEpoch?: number;
  path?: string;
  mutateSharedSql?: (table: SharedTable, sql: string) => string;
}>;

function openFixture(options: FixtureOptions = {}): DatabaseSync {
  // These shared tables are deliberately minimal isolated scaffolding. They
  // prove only the rotate-owned 13-column fragment; they are not final-v12 DDL
  // and carry no evidence for any table's non-rotate application contract.
  const database = new DatabaseSync(options.path ?? ":memory:", {
    allowExtension: false,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec(`
    PRAGMA foreign_keys = 1;
    PRAGMA recursive_triggers = 1;
    ${PLATFORM_AUTHORITY_STATE_SCHEMA_V12_SQL};
  `);
  installDeploymentBindingAuthoritySchemaV12(database);
  const deploymentEpoch = options.deploymentEpoch ?? 1;
  database.prepare(
    `INSERT INTO platform_authority_state(singleton, deployment_epoch, updated_at_ms)
     VALUES (1, ?, 10)`,
  ).run(deploymentEpoch);
  insertBinding(database, deploymentEpoch);
  database.exec(`
    CREATE TABLE route_scopes (
      scope_id TEXT PRIMARY KEY,
      epoch INTEGER NOT NULL CHECK (epoch >= 0),
      state TEXT NOT NULL CHECK (state IN ('IDLE', 'PREPARING', 'ACTIVE', 'DRAINING')),
      current_batch_id TEXT,
      next_command_claim_epoch INTEGER NOT NULL DEFAULT 1
        CHECK (next_command_claim_epoch > 0),
      updated_at_ms INTEGER NOT NULL
    ) STRICT;
    -- This fixture proves only the three columns read by scope-claim recovery.
    -- It is deliberately not evidence for the separately frozen final-v12
    -- mutations DDL or its claim-owned retention policy.
    CREATE TABLE mutations (
      mutation_id TEXT PRIMARY KEY,
      kind TEXT NOT NULL CHECK (kind IN ('TURN', 'ADMIN')),
      scope_claim_id TEXT,
      scope_claim_epoch INTEGER,
      CHECK (
        (scope_claim_id IS NULL AND scope_claim_epoch IS NULL)
        OR (scope_claim_id IS NOT NULL AND scope_claim_epoch IS NOT NULL)
      )
    ) STRICT;
  `);
  for (const table of SHARED_TABLES) {
    const sql = sharedTableSql(table);
    database.exec(options.mutateSharedSql?.(table, sql) ?? sql);
  }
  database.exec(`
    PRAGMA foreign_keys = ${options.foreignKeys ?? 1};
    PRAGMA recursive_triggers = ${options.recursiveTriggers ?? 1};
    PRAGMA ignore_check_constraints = ${options.ignoreCheckConstraints ?? 0};
  `);
  if (options.install ?? true) installRotateAuthoritySchemaV12(database);
  return database;
}

function expectFailure(action: () => unknown, pattern: RegExp): void {
  assert.throws(action, (error: unknown) => error instanceof Error && pattern.test(error.message));
}

function expectFailurePreservingRows(
  database: DatabaseSync,
  table: string,
  keyColumn: string,
  keyValue: string,
  action: () => unknown,
  pattern: RegExp,
): void {
  const query = `SELECT * FROM ${table} WHERE ${keyColumn} = ? ORDER BY rowid`;
  const before = database.prepare(query).all(keyValue).map((row) => ({ ...row }));
  assert.ok(before.length > 0, `${table}.${keyColumn} snapshot must not be empty`);
  expectFailure(action, pattern);
  assert.deepEqual(
    database.prepare(query).all(keyValue).map((row) => ({ ...row })),
    before,
    `${table}.${keyColumn} changed after rejected statement`,
  );
  assertNoForeignKeyViolations(database);
}

function replaceLast(value: string, target: string, replacement: string): string {
  const index = value.lastIndexOf(target);
  assert.notEqual(index, -1, target);
  return `${value.slice(0, index)}${replacement}${value.slice(index + target.length)}`;
}

function assertNoForeignKeyViolations(database: DatabaseSync): void {
  assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
}

type OperationSeed = Readonly<{
  operationId: string;
  claimId: string;
  scopeId: string;
  requestDigest: string;
  executorEpoch: number;
  deploymentEpoch: number;
  leaseDeadlineAtMs: number;
}>;

function operationSeed(value: number, deploymentEpoch = 1): OperationSeed {
  return Object.freeze({
    operationId: uuid(value),
    claimId: uuid(value + 10_000),
    scopeId: value === 1 ? SCOPE_ID : value.toString(16).padStart(32, "0"),
    requestDigest: (value % 10).toString().repeat(64),
    executorEpoch: 1,
    deploymentEpoch,
    leaseDeadlineAtMs: 0,
  });
}

const INSERT_OPERATION_SQL = `
  INSERT INTO fleet_rotate_operation (
    operation_id, service_principal_id, actor_assertion_id, trace_id, reason,
    scope_id, expected_scope_state, expected_scope_epoch, expected_old_batch_id,
    scope_claim_id, scope_claim_epoch, scope_claim_kind, scope_claim_shape,
    scope_claim_ref_ordinal, scope_claim_ref_kind, scope_claim_ref_authority_id,
    created_deployment_epoch, executor_deployment_epoch,
    deployment_binding_id, deployment_binding_digest,
    deployment_binding_publication_epoch, ordered_desired_fleet_bytes,
    immutable_request_digest, state, executor_epoch, executor_lease_owner_id,
    executor_lease_verifier, executor_lease_deadline_at_ms,
    recovery_eligible_cause, recovery_eligible_at_ms,
    terminal_result_bytes, terminal_result_digest, created_at_ms, completed_at_ms
  ) VALUES (
    :operation_id, 'rotate-controller', NULL, :trace_id, 'rotate schema test',
    :scope_id, 'ACTIVE', 1, :old_batch_id,
    :claim_id, 1, 'ROTATE', 'ROTATE_ACTIVE',
    1, 'SCOPE_CLAIM', :claim_id,
    :deployment_epoch, :deployment_epoch,
    :binding_id, :binding_digest, 1, :desired_bytes,
    :request_digest, 'RUNNING', :executor_epoch, 'rotate-owner',
    :executor_verifier, :lease_deadline_at_ms,
    NULL, NULL, NULL, NULL, 100, NULL
  )
`;

const INSERT_ROTATE_CLAIM_SQL = `
  INSERT INTO fleet_scope_command_claim (
    claim_id, scope_id, claim_epoch, kind, claim_shape, command_id,
    immutable_request_digest, accepted_scope_state, accepted_scope_epoch,
    accepted_batch_id, no_lifecycle_child_mode, initial_child_ordinal,
    initial_child_kind, initial_child_authority_id,
    rotate_operation_id, rotate_step_ordinal, rotate_scope_claim_id,
    rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind,
    rotate_scope_claim_shape, rotate_immutable_request_digest,
    rotate_child_kind, rotate_child_authority_id,
    rotate_creator_executor_epoch, rotate_creator_deployment_epoch,
    rotate_immutable_child_digest, created_deployment_epoch,
    owner_epoch, owner_deployment_epoch,
    close_turn_admission, close_non_lifecycle_admin_admission,
    lease_owner_id, lease_verifier, lease_deadline_at_ms,
    state, release_reason, created_at_ms, released_at_ms
  ) VALUES (
    :claim_id, :scope_id, 1, 'ROTATE', 'ROTATE_ACTIVE', :operation_id,
    :request_digest, 'ACTIVE', 1,
    :old_batch_id, NULL, NULL, NULL, NULL,
    :operation_id, 1, :claim_id, 1, :scope_id, 'ROTATE',
    'ROTATE_ACTIVE', :request_digest,
    'SCOPE_CLAIM', :claim_id,
    :executor_epoch, :deployment_epoch,
    :child_digest, :deployment_epoch,
    :executor_epoch, :deployment_epoch,
    1, 1, 'rotate-owner', :claim_verifier, :lease_deadline_at_ms,
    'RUNNING', NULL, 100, NULL
  )
`;

const INSERT_ORDINARY_CLAIM_SQL = `
  INSERT INTO fleet_scope_command_claim (
    claim_id, scope_id, claim_epoch, kind, claim_shape, command_id,
    immutable_request_digest, accepted_scope_state, accepted_scope_epoch,
    accepted_batch_id, no_lifecycle_child_mode, initial_child_ordinal,
    initial_child_kind, initial_child_authority_id,
    rotate_operation_id, rotate_step_ordinal, rotate_scope_claim_id,
    rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind,
    rotate_scope_claim_shape, rotate_immutable_request_digest,
    rotate_child_kind, rotate_child_authority_id,
    rotate_creator_executor_epoch, rotate_creator_deployment_epoch,
    rotate_immutable_child_digest, created_deployment_epoch,
    owner_epoch, owner_deployment_epoch,
    close_turn_admission, close_non_lifecycle_admin_admission,
    lease_owner_id, lease_verifier, lease_deadline_at_ms,
    state, release_reason, created_at_ms, released_at_ms
  ) VALUES (
    :claim_id, :scope_id, 1, :kind, :claim_shape, :command_id,
    :request_digest, :accepted_state, 1,
    :accepted_batch_id, NULL, 1,
    :child_kind, :child_id,
    NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL,
    1, 1, 1, 1, 1, 'ordinary-owner', :claim_verifier, 10000,
    'RUNNING', NULL, 100, NULL
  )
`;

const INSERT_CHILD_REF_SQL = `
  INSERT INTO fleet_rotate_child_ref (
    operation_id, scope_claim_id, scope_claim_epoch, scope_id,
    scope_claim_kind, scope_claim_shape, step_ordinal, child_kind,
    child_authority_id, lifecycle_ref_authority_id,
    creator_executor_epoch, creator_deployment_epoch,
    immutable_request_digest, immutable_child_digest, created_at_ms
  ) VALUES (
    :operation_id, :claim_id, 1, :scope_id,
    'ROTATE', 'ROTATE_ACTIVE', :ordinal, :child_kind,
    :child_id, :lifecycle_ref_id,
    :executor_epoch, :deployment_epoch,
    :request_digest, :child_digest, :created_at_ms
  )
`;

function operationParams(
  seed: OperationSeed,
  desiredBytes: Buffer = Buffer.from("[]", "utf8"),
): Record<string, string | number | Buffer> {
  return {
    operation_id: seed.operationId,
    trace_id: `trace-${seed.operationId}`,
    scope_id: seed.scopeId,
    old_batch_id: OLD_BATCH_ID,
    claim_id: seed.claimId,
    deployment_epoch: seed.deploymentEpoch,
    binding_id: BINDING_ID,
    binding_digest: BINDING_DIGEST,
    desired_bytes: desiredBytes,
    request_digest: seed.requestDigest,
    executor_epoch: seed.executorEpoch,
    executor_verifier: EXECUTOR_VERIFIER,
    lease_deadline_at_ms: seed.leaseDeadlineAtMs,
  };
}

function claimParams(
  seed: OperationSeed,
  claimVerifier: string | Buffer = CLAIM_VERIFIER,
): Record<string, string | number | Buffer> {
  return {
    claim_id: seed.claimId,
    scope_id: seed.scopeId,
    operation_id: seed.operationId,
    request_digest: seed.requestDigest,
    old_batch_id: OLD_BATCH_ID,
    executor_epoch: seed.executorEpoch,
    deployment_epoch: seed.deploymentEpoch,
    child_digest: HEX_B,
    claim_verifier: claimVerifier,
    lease_deadline_at_ms: seed.leaseDeadlineAtMs,
  };
}

function childRefParams(
  seed: OperationSeed,
  input: Readonly<{
    ordinal: number;
    childKind: string;
    childId: string;
    lifecycleRefId: string | null;
    childDigest: string;
    createdAtMs: number | null;
  }>,
): Record<string, string | number | null> {
  return {
    operation_id: seed.operationId,
    claim_id: seed.claimId,
    scope_id: seed.scopeId,
    ordinal: input.ordinal,
    child_kind: input.childKind,
    child_id: input.childId,
    lifecycle_ref_id: input.lifecycleRefId,
    executor_epoch: seed.executorEpoch,
    deployment_epoch: seed.deploymentEpoch,
    request_digest: seed.requestDigest,
    child_digest: input.childDigest,
    created_at_ms: input.createdAtMs,
  };
}

function insertScope(database: DatabaseSync, seed: OperationSeed): void {
  database.prepare(
    `INSERT INTO route_scopes(
       scope_id, epoch, state, current_batch_id, next_command_claim_epoch, updated_at_ms
     ) VALUES (?, 1, 'ACTIVE', ?, 2, 10)`,
  ).run(seed.scopeId, OLD_BATCH_ID);
}

function insertBaseRotateGraph(
  database: DatabaseSync,
  seed: OperationSeed,
  desiredBytes?: Buffer,
): void {
  insertScope(database, seed);
  const params = operationParams(seed, desiredBytes);
  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare(
      "INSERT INTO fleet_rotate_operation_key(operation_id, created_at_ms) VALUES (?, 100)",
    ).run(seed.operationId);
    database.prepare(INSERT_OPERATION_SQL).run(params);
    database.prepare(INSERT_ROTATE_CLAIM_SQL).run(claimParams(seed));
    database.prepare(INSERT_CHILD_REF_SQL).run(childRefParams(seed, {
      ordinal: 1,
      childKind: "SCOPE_CLAIM",
      childId: seed.claimId,
      lifecycleRefId: null,
      childDigest: HEX_B,
      createdAtMs: 100,
    }));
    database.exec("COMMIT");
  } catch (error) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw error;
  }
}

type ChildShape = Readonly<{
  table: string;
  idColumn: string;
  childKind: string;
  id: string;
  ordinal: number;
  workspaceKind?: "CAPTURE" | "RESTORE";
  lifecycle?: "DRAIN" | "STARTUP_BATCH";
}>;

function sharedChildShapes(idBase: number): readonly ChildShape[] {
  return [
    { table: "scope_drains", idColumn: "drain_id", childKind: "DRAIN", id: uuid(idBase + 3), ordinal: 3, lifecycle: "DRAIN" },
    { table: "route_retirements", idColumn: "retirement_id", childKind: "RETIREMENT", id: uuid(idBase + 4), ordinal: 4 },
    { table: "workspace_operations", idColumn: "operation_id", childKind: "WORKSPACE_CAPTURE", id: uuid(idBase + 5), ordinal: 5, workspaceKind: "CAPTURE" },
    { table: "route_batches", idColumn: "batch_id", childKind: "STARTUP_BATCH", id: uuid(idBase + 6), ordinal: 6, lifecycle: "STARTUP_BATCH" },
    { table: "prepared_route_startups", idColumn: "route_id", childKind: "STARTUP_ROUTE", id: uuid(idBase + 7), ordinal: 7 },
    { table: "workspace_operations", idColumn: "operation_id", childKind: "WORKSPACE_RESTORE", id: uuid(idBase + 8), ordinal: 8, workspaceKind: "RESTORE" },
    { table: "prepared_restore_crash_recoveries", idColumn: "restore_recovery_operation_id", childKind: "RESTORE_RECOVERY", id: uuid(idBase + 9), ordinal: 9 },
    { table: "prepared_route_startup_cleanup_operations", idColumn: "recovery_operation_id", childKind: "PREPARED_CLEANUP", id: uuid(idBase + 10), ordinal: 10 },
    { table: "startup_orphan_recovery", idColumn: "orphan_recovery_operation_id", childKind: "STARTUP_ORPHAN_RECOVERY", id: uuid(idBase + 11), ordinal: 11 },
  ];
}

function ownershipValues(seed: OperationSeed, shape: ChildShape): Record<string, string | number> {
  return {
    rotate_operation_id: seed.operationId,
    rotate_step_ordinal: shape.ordinal,
    rotate_scope_claim_id: seed.claimId,
    rotate_scope_claim_epoch: 1,
    rotate_scope_id: seed.scopeId,
    rotate_scope_claim_kind: "ROTATE",
    rotate_scope_claim_shape: "ROTATE_ACTIVE",
    rotate_immutable_request_digest: seed.requestDigest,
    rotate_child_kind: shape.childKind,
    rotate_child_authority_id: shape.id,
    rotate_creator_executor_epoch: seed.executorEpoch,
    rotate_creator_deployment_epoch: seed.deploymentEpoch,
    rotate_immutable_child_digest: HEX_C,
  };
}

type OwnershipColumn = (typeof ROTATE_OWNERSHIP_COLUMNS)[number];

type ConcreteMutation = Readonly<{
  omitOwnership?: OwnershipColumn;
  ownershipOverrides?: Partial<Record<OwnershipColumn, string | number | null>>;
  workspaceKindOverride?: string;
}>;

function insertSharedConcrete(
  database: DatabaseSync,
  seed: OperationSeed,
  shape: ChildShape,
  mutation: ConcreteMutation = {},
): void {
  const allValues = { ...ownershipValues(seed, shape), ...mutation.ownershipOverrides };
  const ownershipColumns = ROTATE_OWNERSHIP_COLUMNS.filter(
    (column) => column !== mutation.omitOwnership,
  );
  const values = Object.fromEntries(
    ownershipColumns.map((column) => [column, allValues[column]!]),
  );
  const ownershipPlaceholders = ownershipColumns.map((column) => `:${column}`).join(", ");
  if (shape.lifecycle === "DRAIN") {
    database.prepare(
      `INSERT INTO scope_drains(
         drain_id, scope_id, scope_claim_id, scope_claim_epoch,
         scope_claim_kind, scope_claim_shape, scope_claim_child_ordinal,
         scope_claim_child_kind, state, ${ownershipColumns.join(", ")}
       ) VALUES (
         :id, :scope_id, :claim_id, 1, 'ROTATE', 'ROTATE_ACTIVE', :ordinal,
         'DRAIN', 'DRAINING', ${ownershipPlaceholders}
       )`,
    ).run({ ...values, id: shape.id, scope_id: seed.scopeId, claim_id: seed.claimId, ordinal: shape.ordinal });
    return;
  }
  if (shape.lifecycle === "STARTUP_BATCH") {
    database.prepare(
      `INSERT INTO route_batches(
         batch_id, scope_id, scope_claim_id, scope_claim_epoch,
         scope_claim_kind, scope_claim_shape, scope_claim_child_ordinal,
         scope_claim_child_kind, state, ${ownershipColumns.join(", ")}
       ) VALUES (
         :id, :scope_id, :claim_id, 1, 'ROTATE', 'ROTATE_ACTIVE', :ordinal,
         'STARTUP_BATCH', 'PREPARED', ${ownershipPlaceholders}
       )`,
    ).run({ ...values, id: shape.id, scope_id: seed.scopeId, claim_id: seed.claimId, ordinal: shape.ordinal });
    return;
  }
  const extraColumns = shape.workspaceKind === undefined ? "" : ", kind";
  const extraValues = shape.workspaceKind === undefined ? "" : ", :workspace_kind";
  database.prepare(
    `INSERT INTO ${shape.table}(
       ${shape.idColumn}${extraColumns}, ${ownershipColumns.join(", ")}
     ) VALUES (:id${extraValues}, ${ownershipPlaceholders})`,
  ).run(shape.workspaceKind === undefined
    ? { ...values, id: shape.id }
    : {
      ...values,
      id: shape.id,
      workspace_kind: mutation.workspaceKindOverride ?? shape.workspaceKind,
    });
}

function insertLifecycleRef(database: DatabaseSync, seed: OperationSeed, shape: ChildShape): void {
  assert.ok(shape.lifecycle !== undefined);
  database.prepare(
    `INSERT INTO fleet_scope_lifecycle_child_ref(
       scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
       scope_claim_shape, child_ordinal, child_kind, child_authority_id,
       rotate_operation_id, batch_id, drain_id, created_at_ms
     ) VALUES (?, 1, ?, 'ROTATE', 'ROTATE_ACTIVE', ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    seed.claimId,
    seed.scopeId,
    shape.ordinal,
    shape.lifecycle,
    shape.id,
    seed.operationId,
    shape.lifecycle === "STARTUP_BATCH" ? shape.id : null,
    shape.lifecycle === "DRAIN" ? shape.id : null,
    100 + shape.ordinal,
  );
}

function insertOrdinarySharedRow(
  database: DatabaseSync,
  shape: ChildShape,
  sequence: number,
): void {
  if (shape.lifecycle === undefined) {
    if (shape.workspaceKind === undefined) {
      database.prepare(`INSERT INTO ${shape.table}(${shape.idColumn}) VALUES (?)`).run(shape.id);
    } else {
      database.prepare(
        `INSERT INTO ${shape.table}(${shape.idColumn}, kind) VALUES (?, ?)`,
      ).run(shape.id, shape.workspaceKind);
    }
    return;
  }

  const scopeId = (900_000 + sequence).toString(16).padStart(32, "0");
  const claimId = uuid(910_000 + sequence);
  const commandId = uuid(920_000 + sequence);
  const isBatch = shape.lifecycle === "STARTUP_BATCH";
  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare(
      `INSERT INTO route_scopes(
         scope_id, epoch, state, current_batch_id, next_command_claim_epoch, updated_at_ms
       ) VALUES (?, 1, ?, ?, 2, 10)`,
    ).run(scopeId, isBatch ? "IDLE" : "ACTIVE", isBatch ? null : OLD_BATCH_ID);
    database.prepare(INSERT_ORDINARY_CLAIM_SQL).run({
      claim_id: claimId,
      scope_id: scopeId,
      kind: isBatch ? "UP" : "DOWN",
      claim_shape: isBatch ? "UP_FROM_IDLE" : "DOWN_ACTIVE_DRAIN",
      command_id: commandId,
      request_digest: HEX_A,
      accepted_state: isBatch ? "IDLE" : "ACTIVE",
      accepted_batch_id: isBatch ? null : OLD_BATCH_ID,
      child_kind: shape.lifecycle,
      child_id: shape.id,
      claim_verifier: Buffer.alloc(32, 0x70 + sequence),
    });
    if (isBatch) {
      database.prepare(
        `INSERT INTO route_batches(
           batch_id, scope_id, scope_claim_id, scope_claim_epoch,
           scope_claim_kind, scope_claim_shape, scope_claim_child_ordinal,
           scope_claim_child_kind, state
         ) VALUES (?, ?, ?, 1, 'UP', 'UP_FROM_IDLE', 1, 'STARTUP_BATCH', 'PREPARED')`,
      ).run(shape.id, scopeId, claimId);
    } else {
      database.prepare(
        `INSERT INTO scope_drains(
           drain_id, scope_id, scope_claim_id, scope_claim_epoch,
           scope_claim_kind, scope_claim_shape, scope_claim_child_ordinal,
           scope_claim_child_kind, state
         ) VALUES (?, ?, ?, 1, 'DOWN', 'DOWN_ACTIVE_DRAIN', 1, 'DRAIN', 'DRAINING')`,
      ).run(shape.id, scopeId, claimId);
    }
    database.prepare(
      `INSERT INTO fleet_scope_lifecycle_child_ref(
         scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
         scope_claim_shape, child_ordinal, child_kind, child_authority_id,
         rotate_operation_id, batch_id, drain_id, created_at_ms
       ) VALUES (?, 1, ?, ?, ?, 1, ?, ?, NULL, ?, ?, 100)`,
    ).run(
      claimId,
      scopeId,
      isBatch ? "UP" : "DOWN",
      isBatch ? "UP_FROM_IDLE" : "DOWN_ACTIVE_DRAIN",
      shape.lifecycle,
      shape.id,
      isBatch ? shape.id : null,
      isBatch ? null : shape.id,
    );
    database.exec("COMMIT");
  } catch (error) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw error;
  }
}

function insertChildRef(database: DatabaseSync, seed: OperationSeed, shape: ChildShape): void {
  database.prepare(INSERT_CHILD_REF_SQL).run(childRefParams(seed, {
    ordinal: shape.ordinal,
    childKind: shape.childKind,
    childId: shape.id,
    lifecycleRefId: shape.lifecycle === undefined ? null : shape.id,
    childDigest: HEX_C,
    createdAtMs: 100 + shape.ordinal,
  }));
}

function insertChildGraph(database: DatabaseSync, seed: OperationSeed, shape: ChildShape): void {
  database.exec("BEGIN IMMEDIATE");
  try {
    insertSharedConcrete(database, seed, shape);
    if (shape.lifecycle !== undefined) insertLifecycleRef(database, seed, shape);
    insertChildRef(database, seed, shape);
    database.exec("COMMIT");
  } catch (error) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw error;
  }
}

function insertPreflight(
  database: DatabaseSync,
  seed: OperationSeed,
  id: string,
  ordinal: number,
  bindingDigest = BINDING_DIGEST,
  state: "INTENDED" | "VERIFIED" | "FAILED" = "INTENDED",
  mutation: Readonly<{
    childKind?: string;
    childAuthorityId?: string;
    creatorDeploymentEpoch?: number | null;
  }> = {},
): void {
  database.prepare(
    `INSERT INTO fleet_rotate_preflight_filesystem(
       preflight_id, rotate_operation_id, rotate_step_ordinal,
       rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id,
       rotate_scope_claim_kind, rotate_scope_claim_shape,
       rotate_immutable_request_digest, rotate_child_kind,
       rotate_child_authority_id, rotate_creator_executor_epoch,
       rotate_creator_deployment_epoch, rotate_immutable_child_digest,
       deployment_binding_digest, canonical_roots_and_projections_json,
       immutable_input_digest, state, created_at_ms, completed_at_ms
     ) VALUES (
       ?, ?, ?, ?, 1, ?, 'ROTATE', 'ROTATE_ACTIVE', ?, ?,
       ?, ?, ?, ?, ?, '{}', ?, ?, ?, ?
     )`,
  ).run(
    id,
    seed.operationId,
    ordinal,
    seed.claimId,
    seed.scopeId,
    seed.requestDigest,
    mutation.childKind ?? "PREFLIGHT_FILESYSTEM",
    mutation.childAuthorityId ?? id,
    seed.executorEpoch,
    mutation.creatorDeploymentEpoch === undefined
      ? seed.deploymentEpoch
      : mutation.creatorDeploymentEpoch,
    HEX_C,
    bindingDigest,
    HEX_B,
    state,
    100 + ordinal,
    state === "INTENDED" ? null : 200 + ordinal,
  );
}

function insertPreflightGraph(
  database: DatabaseSync,
  seed: OperationSeed,
  id: string,
  ordinal: number,
  bindingDigest = BINDING_DIGEST,
): void {
  database.exec("BEGIN IMMEDIATE");
  try {
    insertPreflight(database, seed, id, ordinal, bindingDigest);
    insertChildRef(database, seed, {
      table: "fleet_rotate_preflight_filesystem",
      idColumn: "preflight_id",
      childKind: "PREFLIGHT_FILESYSTEM",
      id,
      ordinal,
    });
    database.exec("COMMIT");
  } catch (error) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw error;
  }
}

function terminalBytes(seed: OperationSeed, state: "SUCCEEDED" | "FAILED", pretty = false): Buffer {
  const value = {
    schema_version: 1,
    operation_id: seed.operationId,
    request_digest: seed.requestDigest,
    status: state,
    failure: state === "SUCCEEDED" ? null : { code: "TEST_FAILURE" },
    scope: { scope_id: seed.scopeId },
    routes: [],
  };
  return Buffer.from(JSON.stringify(value, null, pretty ? 2 : undefined), "utf8");
}

function terminalize(
  database: DatabaseSync,
  seed: OperationSeed,
  state: "SUCCEEDED" | "FAILED",
  bytes = terminalBytes(seed, state),
): void {
  database.prepare(
    `UPDATE fleet_rotate_operation
     SET state = ?, terminal_result_bytes = ?, terminal_result_digest = ?, completed_at_ms = 500
     WHERE operation_id = ?`,
  ).run(state, bytes, HEX_A, seed.operationId);
}

test("the one-shot fragment installs the exact 48 owned objects and query-only assertion works", () => {
  const database = openFixture();
  try {
    assert.equal(ROTATE_AUTHORITY_SCHEMA_V12_OBJECT_NAMES.length, 48);
    const rows = database.prepare(
      `SELECT type, count(*) AS count
       FROM sqlite_schema
       WHERE name IN (${ROTATE_AUTHORITY_SCHEMA_V12_OBJECT_NAMES.map(() => "?").join(", ")})
       GROUP BY type ORDER BY type`,
    ).all(...ROTATE_AUTHORITY_SCHEMA_V12_OBJECT_NAMES).map((row) => ({ ...row }));
    assert.deepEqual(rows, [
      { type: "table", count: 5 },
      { type: "trigger", count: 42 },
      { type: "view", count: 1 },
    ]);
    assertRotateAuthoritySchemaV12(database);
    assertNoForeignKeyViolations(database);

    database.exec("PRAGMA query_only = 1");
    assertRotateAuthoritySchemaV12(database);
  } finally {
    database.close();
  }
});

test("scope exactness admits the shared reverse guard only in rotate composition", () => {
  const database = openFixture();
  try {
    expectFailure(
      () => assertScopeCommandAuthoritySchemaV12(database),
      /unexpected owned auxiliary objects/,
    );
    assert.doesNotThrow(() => assertScopeCommandAuthoritySchemaV12(database, "rotate"));
  } finally {
    database.close();
  }
});

test("TEMP objects cannot shadow or attach to rotate authority tables", () => {
  for (const statement of [
    "CREATE TEMP TABLE FLEET_ROTATE_OPERATION (operation_id TEXT)",
    `CREATE TEMP TRIGGER unexpected_temp_rotate_trigger
       BEFORE UPDATE ON main.workspace_operations BEGIN SELECT 1; END`,
  ]) {
    const database = openFixture();
    try {
      database.exec(statement);
      expectFailure(
        () => assertRotateAuthoritySchemaV12(database),
        /rejects TEMP objects/,
      );
    } finally {
      database.close();
    }
  }
});

test("the installer rejects a fresh query-only connection before creating nested scope or rotate objects", () => {
  const database = openFixture({ install: false });
  const ownedNames = [
    ...ROTATE_AUTHORITY_SCHEMA_V12_OBJECT_NAMES,
    ...SCOPE_COMMAND_AUTHORITY_SCHEMA_V12_OBJECT_NAMES,
  ];
  try {
    database.exec("PRAGMA query_only = 1");
    expectFailure(
      () => installRotateAuthoritySchemaV12(database),
      /query_only|read.?only|writer connection/i,
    );
    assert.equal(
      database.prepare(
        `SELECT count(*) AS count FROM sqlite_schema
         WHERE name IN (${ownedNames.map(() => "?").join(", ")})`,
      ).get(...ownedNames)!.count,
      0,
    );
  } finally {
    database.close();
  }
});

test("the installer refuses non-authority pragmas before creating any rotate object", () => {
  for (const options of [
    {
      foreignKeys: 0 as const,
      recursiveTriggers: 1 as const,
      ignoreCheckConstraints: 0 as const,
      expected: /foreign_keys = 1/i,
    },
    {
      foreignKeys: 1 as const,
      recursiveTriggers: 0 as const,
      ignoreCheckConstraints: 0 as const,
      expected: /recursive_triggers = 1/i,
    },
    {
      foreignKeys: 1 as const,
      recursiveTriggers: 1 as const,
      ignoreCheckConstraints: 1 as const,
      expected: /ignore_check_constraints = 0/i,
    },
  ]) {
    const database = openFixture({ ...options, install: false });
    try {
      expectFailure(() => installRotateAuthoritySchemaV12(database), options.expected);
      assert.equal(
        database.prepare(
          `SELECT count(*) AS count FROM sqlite_schema
           WHERE name IN (${[
              ...ROTATE_AUTHORITY_SCHEMA_V12_OBJECT_NAMES,
              ...SCOPE_COMMAND_AUTHORITY_SCHEMA_V12_OBJECT_NAMES,
            ].map(() => "?").join(", ")})`,
        ).get(
          ...ROTATE_AUTHORITY_SCHEMA_V12_OBJECT_NAMES,
          ...SCOPE_COMMAND_AUTHORITY_SCHEMA_V12_OBJECT_NAMES,
        )!.count,
        0,
      );
    } finally {
      database.close();
    }
  }
});

test("the exact assertion rejects an installed connection with CHECK enforcement disabled", () => {
  const database = openFixture();
  try {
    database.exec("PRAGMA ignore_check_constraints = 1");
    expectFailure(
      () => assertRotateAuthoritySchemaV12(database),
      /ignore_check_constraints = 0/i,
    );
    database.exec("PRAGMA ignore_check_constraints = 0");
    assertRotateAuthoritySchemaV12(database);
  } finally {
    database.close();
  }
});

test("an attached STRICT namesake cannot bless a non-STRICT main shared parent", () => {
  const database = openFixture({ install: false });
  const target = SHARED_TABLES.find((table) => table.table === "route_retirements")!;
  try {
    database.exec(`
      DROP TABLE route_retirements;
      ${sharedTableSql(target).replace(") STRICT;", ");")}
      ATTACH DATABASE ':memory:' AS shared_parent_decoy;
      CREATE TABLE shared_parent_decoy.route_retirements (sentinel TEXT) STRICT;
    `);
    expectFailure(
      () => installRotateAuthoritySchemaV12(database),
      /parent route_retirements must be STRICT/i,
    );
    assert.equal(
      database.prepare(
        "SELECT count(*) AS count FROM sqlite_schema WHERE name = 'fleet_rotate_operation'",
      ).get()!.count,
      0,
    );
  } finally {
    database.close();
  }
});

test("each minimal shared ownership scaffold fails closed on fragment drift", () => {
  const structuralMutations = SHARED_TABLES.flatMap((target) => [
    (table: SharedTable, sql: string) => table.table === target.table
      ? sql.replace("rotate_step_ordinal INTEGER", "rotate_step_ordinal TEXT")
      : sql,
    (table: SharedTable, sql: string) => table.table === target.table
      ? sql.replace("rotate_step_ordinal INTEGER", "rotate_step_ordinal INTEGER NOT NULL")
      : sql,
    (table: SharedTable, sql: string) => {
      if (table.table !== target.table) return sql;
      const literal = target.workspace ? "WORKSPACE_CAPTURE" : target.childKind;
      return sql.replace(
        `rotate_child_kind COLLATE BINARY = '${literal}'`,
        "rotate_child_kind COLLATE BINARY = '__WRONG__'",
      );
    },
    (table: SharedTable, sql: string) => table.table === target.table
      ? replaceLast(sql, "DEFERRABLE INITIALLY DEFERRED", "")
      : sql,
    (table: SharedTable, sql: string) => table.table === target.table
      ? replaceLast(
        sql,
        "creator_executor_epoch, creator_deployment_epoch, immutable_child_digest",
        "creator_executor_epoch, creator_executor_epoch, immutable_child_digest",
      )
      : sql,
  ]);
  const decoyTarget = SHARED_TABLES.find((table) => table.table === "route_retirements")!;
  const quotedIdentifierDecoyMutations = [
    (table: SharedTable, sql: string) => table.table === decoyTarget.table
      ? sql.replace(
        ownershipCheckSql(table),
        `"${ownershipCheckSql(table)}" TEXT`,
      )
      : sql,
    (table: SharedTable, sql: string) => {
      if (table.table !== decoyTarget.table) return sql;
      const foreignKey = ownershipForeignKeySql();
      const withQuotedDecoy = sql.replace(
        ownershipCheckSql(table),
        `"${foreignKey}" TEXT,\n      ${ownershipCheckSql(table)}`,
      );
      return replaceLast(withQuotedDecoy, "DEFERRABLE INITIALLY DEFERRED", "");
    },
    (table: SharedTable, sql: string) => table.table === decoyTarget.table
      ? sql.replace(
        ownershipCheckSql(table),
        `\`${ownershipCheckSql(table)}\` TEXT`,
      )
      : sql,
    (table: SharedTable, sql: string) => {
      if (table.table !== decoyTarget.table) return sql;
      const foreignKey = ownershipForeignKeySql();
      const withQuotedDecoy = sql.replace(
        ownershipCheckSql(table),
        `[${foreignKey}] TEXT,\n      ${ownershipCheckSql(table)}`,
      );
      return replaceLast(withQuotedDecoy, "DEFERRABLE INITIALLY DEFERRED", "");
    },
  ];
  for (const mutation of [...structuralMutations, ...quotedIdentifierDecoyMutations]) {
    let changed = false;
    const database = openFixture({
      install: false,
      mutateSharedSql: (table, sql) => {
        const mutated = mutation(table, sql);
        if (mutated !== sql) changed = true;
        return mutated;
      },
    });
    try {
      assert.equal(changed, true, "shared fragment mutation must change its target DDL");
      expectFailure(
        () => installRotateAuthoritySchemaV12(database),
        /schema-v12 rotate authority parent .+(?:is incompatible|lacks its exact ownership CHECK|lacks its exact concrete-child FK|lacks its deferred concrete-child FK)/,
      );
      assert.equal(
        database.prepare(
          `SELECT count(*) AS count FROM sqlite_schema
           WHERE name LIKE 'fleet_scope_%' OR name LIKE 'fleet_rotate_%'`,
        ).get()!.count,
        0,
      );
    } finally {
      database.close();
    }
  }
});

test("single-quoted literal decoys cannot satisfy shared ownership structure", () => {
  const target = SHARED_TABLES.find((table) => table.table === "route_retirements")!;
  for (const [missingStructure, hiddenSql, expected] of [
    [
      "ownership CHECK",
      ownershipCheckSql(target),
      /schema-v12 rotate authority parent route_retirements lacks its exact ownership CHECK/,
    ],
    [
      "concrete-child FK",
      ownershipForeignKeySql(),
      /schema-v12 rotate authority parent route_retirements lacks its exact concrete-child FK/,
    ],
  ] as const) {
    const escapedLiteral = hiddenSql.replaceAll("'", "''");
    const database = openFixture({
      install: false,
      mutateSharedSql: (table, sql) => table.table === target.table
        ? sql.replace(hiddenSql, `CHECK ('${escapedLiteral}')`)
        : sql,
    });
    try {
      const storedSql = database.prepare(
        "SELECT sql FROM sqlite_schema WHERE type = 'table' AND name = ?",
      ).get(target.table)!.sql as string;
      assert.ok(
        storedSql.includes(`'${escapedLiteral}'`),
        `the red control must retain the missing ${missingStructure} text inside one SQL literal`,
      );
      assert.ok(
        storedSql.replaceAll("''", "'").includes(hiddenSql),
        `a naive quote-unescaping search must appear to find the hidden ${missingStructure}`,
      );
      expectFailure(() => installRotateAuthoritySchemaV12(database), expected);
      assert.equal(
        database.prepare(
          `SELECT count(*) AS count FROM sqlite_schema
           WHERE name LIKE 'fleet_scope_%' OR name LIKE 'fleet_rotate_%'`,
        ).get()!.count,
        0,
      );
    } finally {
      database.close();
    }
  }
});

test("an unquoted fused identifier cannot counterfeit the ownership CHECK", () => {
  const target = SHARED_TABLES.find((table) => table.table === "route_retirements")!;
  const expectedAllNull = allNullOwnershipSql();
  const fusedIdentifier = expectedAllNull.replaceAll(" ", "").toLowerCase();
  const database = openFixture({
    install: false,
    mutateSharedSql: (table, sql) => {
      if (table.table !== target.table) return sql;
      const withDecoyColumn = sql.replace(
        `${ownershipColumnsSql()},`,
        `${ownershipColumnsSql()},\n      ${fusedIdentifier} INTEGER,`,
      );
      return withDecoyColumn.replace(`(${expectedAllNull})`, `(${fusedIdentifier})`);
    },
  });
  try {
    const storedSql = database.prepare(
      "SELECT sql FROM sqlite_schema WHERE type = 'table' AND name = ?",
    ).get(target.table)!.sql as string;
    assert.ok(storedSql.includes(`${fusedIdentifier} INTEGER`));
    assert.ok(storedSql.includes(`(${fusedIdentifier})`));

    // This is the sacrificial proof that the one-token decoy weakens the
    // all-or-none CHECK: NULL OR false is accepted by SQLite.
    database.exec("PRAGMA foreign_keys = OFF");
    database.prepare(
      "INSERT INTO route_retirements(retirement_id, rotate_operation_id) VALUES (?, ?)",
    ).run(uuid(90_001), uuid(90_002));
    assert.equal(
      database.prepare("SELECT count(*) AS count FROM route_retirements").get()!.count,
      1,
    );
    database.exec("DELETE FROM route_retirements; PRAGMA foreign_keys = ON");

    expectFailure(
      () => installRotateAuthoritySchemaV12(database),
      /lacks its exact ownership CHECK/,
    );
    assert.equal(
      database.prepare(
        `SELECT count(*) AS count FROM sqlite_schema
         WHERE name LIKE 'fleet_scope_%' OR name LIKE 'fleet_rotate_%'`,
      ).get()!.count,
      0,
    );
  } finally {
    database.close();
  }
});

test("a late shared-trigger collision rolls back five tables, nested scope, view, and earlier triggers", () => {
  const database = openFixture({ install: false });
  try {
    database.exec(`
      CREATE TRIGGER startup_orphan_recovery_rotate_owned_retained
      BEFORE DELETE ON startup_orphan_recovery
      BEGIN SELECT RAISE(ABORT, 'preexisting late collision'); END;
      CREATE TABLE outer_marker (value TEXT PRIMARY KEY) STRICT;
      BEGIN IMMEDIATE;
      INSERT INTO outer_marker(value) VALUES ('survives');
    `);
    expectFailure(
      () => installRotateAuthoritySchemaV12(database),
      /startup_orphan_recovery_rotate_owned_retained|already exists/i,
    );
    assert.equal(database.isTransaction, true);
    assert.deepEqual(
      database.prepare("SELECT value FROM outer_marker").all().map((row) => ({ ...row })),
      [{ value: "survives" }],
    );
    const rolledBackNames = [
      ...ROTATE_AUTHORITY_SCHEMA_V12_OBJECT_NAMES.filter(
        (name) => name !== "startup_orphan_recovery_rotate_owned_retained",
      ),
      ...SCOPE_COMMAND_AUTHORITY_SCHEMA_V12_OBJECT_NAMES,
    ];
    assert.equal(database.prepare(
      `SELECT count(*) AS count FROM sqlite_schema
       WHERE name IN (${rolledBackNames.map(() => "?").join(", ")})`,
    ).get(...rolledBackNames)!.count, 0);
    assert.deepEqual(
      { ...database.prepare(
        `SELECT type, name, tbl_name FROM sqlite_schema
         WHERE name = 'startup_orphan_recovery_rotate_owned_retained'`,
      ).get()! },
      {
        type: "trigger",
        name: "startup_orphan_recovery_rotate_owned_retained",
        tbl_name: "startup_orphan_recovery",
      },
    );
    database.exec("COMMIT");
  } finally {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
  }
});

test("operation-key, operation, rotate claim, and ordinal-one claim ref form one deferred cycle", () => {
  const database = openFixture();
  const seed = operationSeed(1);
  try {
    insertBaseRotateGraph(database, seed);
    assert.deepEqual(
      database.prepare(
        `SELECT o.operation_id, o.state, c.kind, c.claim_shape, r.step_ordinal, r.child_kind
         FROM fleet_rotate_operation o
         JOIN fleet_scope_command_claim c ON c.claim_id = o.scope_claim_id
         JOIN fleet_rotate_child_ref r
           ON r.operation_id = o.operation_id AND r.step_ordinal = 1`,
      ).all().map((row) => ({ ...row })),
      [{
        operation_id: seed.operationId,
        state: "RUNNING",
        kind: "ROTATE",
        claim_shape: "ROTATE_ACTIVE",
        step_ordinal: 1,
        child_kind: "SCOPE_CLAIM",
      }],
    );
    assertNoForeignKeyViolations(database);

    const missingRef = operationSeed(2);
    insertScope(database, missingRef);
    database.exec("BEGIN IMMEDIATE");
    database.prepare(
      "INSERT INTO fleet_rotate_operation_key(operation_id, created_at_ms) VALUES (?, 100)",
    ).run(missingRef.operationId);
    database.prepare(INSERT_OPERATION_SQL).run(operationParams(missingRef));
    database.prepare(INSERT_ROTATE_CLAIM_SQL).run(claimParams(missingRef));
    expectFailure(() => database.exec("COMMIT"), /FOREIGN KEY constraint failed/i);
    if (database.isTransaction) database.exec("ROLLBACK");
    assert.equal(
      database.prepare("SELECT count(*) AS count FROM fleet_rotate_operation WHERE operation_id = ?")
        .get(missingRef.operationId)!.count,
      0,
    );

    const refFirst = operationSeed(3);
    insertScope(database, refFirst);
    database.exec("BEGIN IMMEDIATE");
    database.prepare(
      "INSERT INTO fleet_rotate_operation_key(operation_id, created_at_ms) VALUES (?, 100)",
    ).run(refFirst.operationId);
    database.prepare(INSERT_OPERATION_SQL).run(operationParams(refFirst));
    expectFailure(
      () => database.prepare(INSERT_CHILD_REF_SQL).run(childRefParams(refFirst, {
        ordinal: 1,
        childKind: "SCOPE_CLAIM",
        childId: refFirst.claimId,
        lifecycleRefId: null,
        childDigest: HEX_B,
        createdAtMs: 100,
      })),
      /rotate child parent is not running|concrete child missing or mismatched/i,
    );
    database.exec("ROLLBACK");
  } finally {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
  }
});

test("ordered desired fleet bytes enforce the binding payload 8 MiB boundary", () => {
  for (const [index, invalidBytes] of [
    Buffer.alloc(0),
    Buffer.alloc(MAX_ORDERED_DESIRED_FLEET_BYTES + 1, 0x61),
  ].entries()) {
    const database = openFixture();
    const seed = operationSeed(600 + index);
    try {
      insertScope(database, seed);
      database.exec("BEGIN IMMEDIATE");
      database.prepare(
        "INSERT INTO fleet_rotate_operation_key(operation_id, created_at_ms) VALUES (?, 100)",
      ).run(seed.operationId);
      expectFailure(
        () => database.prepare(INSERT_OPERATION_SQL).run(operationParams(seed, invalidBytes)),
        /CHECK constraint failed/i,
      );
      database.exec("ROLLBACK");
      assert.equal(
        database.prepare("SELECT count(*) AS count FROM fleet_rotate_operation_key").get()!.count,
        0,
      );
      assert.equal(
        database.prepare("SELECT count(*) AS count FROM fleet_rotate_operation").get()!.count,
        0,
      );
      assertNoForeignKeyViolations(database);
    } finally {
      if (database.isTransaction) database.exec("ROLLBACK");
      database.close();
    }
  }

  const boundary = openFixture();
  const boundarySeed = operationSeed(602);
  const exactLimitBytes = Buffer.alloc(MAX_ORDERED_DESIRED_FLEET_BYTES, 0x62);
  try {
    insertBaseRotateGraph(boundary, boundarySeed, exactLimitBytes);
    assert.equal(
      boundary.prepare(
        `SELECT length(ordered_desired_fleet_bytes) AS bytes
         FROM fleet_rotate_operation WHERE operation_id = ?`,
      ).get(boundarySeed.operationId)!.bytes,
      MAX_ORDERED_DESIRED_FLEET_BYTES,
    );
    assertNoForeignKeyViolations(boundary);
  } finally {
    boundary.close();
  }
});

test("initial operation and claim verifiers must be distinct before the claim ref can commit", () => {
  const database = openFixture();
  const seed = operationSeed(8);
  try {
    insertScope(database, seed);
    database.exec("BEGIN IMMEDIATE");
    database.prepare(
      "INSERT INTO fleet_rotate_operation_key(operation_id, created_at_ms) VALUES (?, 100)",
    ).run(seed.operationId);
    database.prepare(INSERT_OPERATION_SQL).run({
      ...operationParams(seed),
      executor_verifier: CLAIM_VERIFIER,
    });
    database.prepare(INSERT_ROTATE_CLAIM_SQL).run(claimParams(seed, CLAIM_VERIFIER));
    expectFailure(
      () => database.prepare(INSERT_CHILD_REF_SQL).run(childRefParams(seed, {
        ordinal: 1,
        childKind: "SCOPE_CLAIM",
        childId: seed.claimId,
        lifecycleRefId: null,
        childDigest: HEX_B,
        createdAtMs: 100,
      })),
      /rotate child parent is not running/i,
    );
    database.exec("ROLLBACK");
    for (const [table, column, value] of [
      ["fleet_rotate_operation_key", "operation_id", seed.operationId],
      ["fleet_rotate_operation", "operation_id", seed.operationId],
      ["fleet_scope_command_claim", "claim_id", seed.claimId],
      ["fleet_rotate_child_ref", "operation_id", seed.operationId],
    ] as const) {
      assert.equal(
        database.prepare(`SELECT count(*) AS count FROM ${table} WHERE ${column} = ?`)
          .get(value)!.count,
        0,
      );
    }
  } finally {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
  }
});

test("the operation table repeats the canonical UUID check independently of its key", () => {
  const database = openFixture();
  const seed = operationSeed(9);
  try {
    insertScope(database, seed);
    database.exec("BEGIN IMMEDIATE");
    const uppercase = "00000000-0000-0000-0000-00000000000A";
    expectFailure(
      () => database.prepare(INSERT_OPERATION_SQL).run({
        ...operationParams(seed),
        operation_id: uppercase,
      }),
      /CHECK constraint failed/i,
    );
    if (database.isTransaction) database.exec("ROLLBACK");

    database.exec("BEGIN IMMEDIATE");
    const malformed = "not-a-canonical-operation-id-value";
    expectFailure(
      () => database.prepare(INSERT_OPERATION_SQL).run({
        ...operationParams(seed),
        operation_id: malformed,
      }),
      /CHECK constraint failed/i,
    );
  } finally {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
  }
});

test("canonical text checks reject embedded-NUL suffixes on every rotate identifier class without residue", () => {
  const withNulSuffix = (value: string): string => `${value}\0suffix`;
  assert.ok(Buffer.byteLength(withNulSuffix(uuid(1)), "utf8") > 36);

  {
    const database = openFixture();
    const badOperationKey = withNulSuffix(uuid(200));
    try {
      expectFailure(
        () => database.prepare(
          "INSERT INTO fleet_rotate_operation_key(operation_id, created_at_ms) VALUES (?, 100)",
        ).run(badOperationKey),
        /CHECK constraint failed/i,
      );
      assert.equal(
        database.prepare("SELECT count(*) AS count FROM fleet_rotate_operation_key").get()!.count,
        0,
      );
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }

  for (const [index, field, badValue] of [
    [0, "operation_id", withNulSuffix(uuid(201))],
    [1, "scope_id", withNulSuffix(operationSeed(202).scopeId)],
    [2, "request_digest", withNulSuffix(HEX_A)],
    [3, "binding_digest", withNulSuffix(BINDING_DIGEST)],
  ] as const) {
    const database = openFixture();
    const seed = operationSeed(202 + index);
    try {
      insertScope(database, seed);
      database.exec("BEGIN IMMEDIATE");
      database.prepare(
        "INSERT INTO fleet_rotate_operation_key(operation_id, created_at_ms) VALUES (?, 100)",
      ).run(seed.operationId);
      expectFailure(
        () => database.prepare(INSERT_OPERATION_SQL).run({
          ...operationParams(seed),
          [field]: badValue,
        }),
        /CHECK constraint failed/i,
      );
      assert.equal(
        database.prepare("SELECT count(*) AS count FROM fleet_rotate_operation").get()!.count,
        0,
      );
      database.exec("ROLLBACK");
      assert.equal(
        database.prepare("SELECT count(*) AS count FROM fleet_rotate_operation_key").get()!.count,
        0,
      );
      assert.equal(
        database.prepare("SELECT count(*) AS count FROM fleet_rotate_operation").get()!.count,
        0,
      );
      assertNoForeignKeyViolations(database);
    } finally {
      if (database.isTransaction) database.exec("ROLLBACK");
      database.close();
    }
  }

  {
    const database = openFixture();
    const seed = operationSeed(210);
    try {
      insertBaseRotateGraph(database, seed);
      expectFailure(
        () => database.prepare(INSERT_RECOVERY_SQL).run(recoveryParams(seed, {
          recovery_id: withNulSuffix(uuid(910_210)),
        })),
        /CHECK constraint failed/i,
      );
      assert.equal(
        database.prepare("SELECT count(*) AS count FROM fleet_rotate_recovery").get()!.count,
        0,
      );
      assert.equal(
        database.prepare(
          "SELECT executor_epoch FROM fleet_rotate_operation WHERE operation_id = ?",
        ).get(seed.operationId)!.executor_epoch,
        1,
      );
      assert.equal(
        database.prepare(
          "SELECT owner_epoch FROM fleet_scope_command_claim WHERE claim_id = ?",
        ).get(seed.claimId)!.owner_epoch,
        1,
      );
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }

  for (const [index, childId, childDigest] of [
    [0, withNulSuffix(uuid(211_002)), HEX_C],
    [1, uuid(212_002), withNulSuffix(HEX_C)],
  ] as const) {
    const database = openFixture();
    const seed = operationSeed(211 + index);
    const shape: ChildShape = {
      table: "route_retirements",
      idColumn: "retirement_id",
      childKind: "RETIREMENT",
      id: childId,
      ordinal: 2,
    };
    try {
      insertBaseRotateGraph(database, seed);
      database.exec("BEGIN IMMEDIATE");
      insertSharedConcrete(database, seed, shape, {
        ownershipOverrides: { rotate_immutable_child_digest: childDigest },
      });
      expectFailure(
        () => database.prepare(INSERT_CHILD_REF_SQL).run(childRefParams(seed, {
          ordinal: shape.ordinal,
          childKind: shape.childKind,
          childId: shape.id,
          lifecycleRefId: null,
          childDigest,
          createdAtMs: 102,
        })),
        /CHECK constraint failed/i,
      );
      assert.equal(
        database.prepare(
          `SELECT count(*) AS count FROM fleet_rotate_child_ref
           WHERE operation_id = ? AND step_ordinal = 2`,
        ).get(seed.operationId)!.count,
        0,
      );
      database.exec("ROLLBACK");
      assert.equal(
        database.prepare(
          "SELECT count(*) AS count FROM route_retirements WHERE retirement_id = ?",
        ).get(shape.id)!.count,
        0,
      );
      assert.equal(
        database.prepare(
          `SELECT count(*) AS count FROM fleet_rotate_child_ref
           WHERE operation_id = ? AND step_ordinal = 2`,
        ).get(seed.operationId)!.count,
        0,
      );
      assertNoForeignKeyViolations(database);
    } finally {
      if (database.isTransaction) database.exec("ROLLBACK");
      database.close();
    }
  }
});

test("the direct operation-claim lease cycle permits paired renewal in either order only", () => {
  for (const order of ["operation-first", "claim-first"] as const) {
    const database = openFixture();
    const seed = operationSeed(order === "operation-first" ? 12 : 13);
    try {
      insertBaseRotateGraph(database, seed);
      database.exec("BEGIN IMMEDIATE");
      const renewOperation = () => database.prepare(
        `UPDATE fleet_rotate_operation SET executor_lease_deadline_at_ms = 1000
         WHERE operation_id = ?`,
      ).run(seed.operationId);
      const renewClaim = () => database.prepare(
        `UPDATE fleet_scope_command_claim SET lease_deadline_at_ms = 1000
         WHERE claim_id = ?`,
      ).run(seed.claimId);
      if (order === "operation-first") {
        renewOperation();
        renewClaim();
      } else {
        renewClaim();
        renewOperation();
      }
      database.exec("COMMIT");
      assert.equal(
        database.prepare(
          "SELECT executor_lease_deadline_at_ms FROM fleet_rotate_operation WHERE operation_id = ?",
        ).get(seed.operationId)!.executor_lease_deadline_at_ms,
        1000,
      );
      assertNoForeignKeyViolations(database);
    } finally {
      if (database.isTransaction) database.exec("ROLLBACK");
      database.close();
    }
  }

  for (const mode of ["operation-only", "claim-only", "different-deadlines"] as const) {
    const database = openFixture();
    const seed = operationSeed(mode === "operation-only" ? 14 : mode === "claim-only" ? 15 : 16);
    try {
      insertBaseRotateGraph(database, seed);
      database.exec("BEGIN IMMEDIATE");
      if (mode !== "claim-only") {
        database.prepare(
          `UPDATE fleet_rotate_operation SET executor_lease_deadline_at_ms = 1000
           WHERE operation_id = ?`,
        ).run(seed.operationId);
      }
      if (mode !== "operation-only") {
        database.prepare(
          `UPDATE fleet_scope_command_claim SET lease_deadline_at_ms = ?
           WHERE claim_id = ?`,
        ).run(mode === "different-deadlines" ? 1001 : 1000, seed.claimId);
      }
      expectFailure(() => database.exec("COMMIT"), /FOREIGN KEY constraint failed/i);
      if (database.isTransaction) database.exec("ROLLBACK");
      assert.equal(
        database.prepare(
          "SELECT executor_lease_deadline_at_ms FROM fleet_rotate_operation WHERE operation_id = ?",
        ).get(seed.operationId)!.executor_lease_deadline_at_ms,
        0,
      );
    } finally {
      if (database.isTransaction) database.exec("ROLLBACK");
      database.close();
    }
  }
});

test("claim and operation verifiers accept only exact 32-byte BLOBs", () => {
  for (const invalid of [
    "x".repeat(32),
    Buffer.alloc(0),
    Buffer.alloc(31),
    Buffer.alloc(33),
  ]) {
    const database = openFixture();
    const seed = operationSeed(10);
    try {
      insertScope(database, seed);
      database.exec("BEGIN IMMEDIATE");
      database.prepare(
        "INSERT INTO fleet_rotate_operation_key(operation_id, created_at_ms) VALUES (?, 100)",
      ).run(seed.operationId);
      expectFailure(
        () => database.prepare(INSERT_OPERATION_SQL).run({
          ...operationParams(seed),
          executor_verifier: invalid,
        }),
        /CHECK constraint failed|cannot store TEXT value in BLOB column/i,
      );
    } finally {
      if (database.isTransaction) database.exec("ROLLBACK");
      database.close();
    }
  }

  for (const invalid of [
    "x".repeat(32),
    Buffer.alloc(0),
    Buffer.alloc(31),
    Buffer.alloc(33),
  ]) {
    const database = openFixture();
    const seed = operationSeed(11);
    try {
      insertScope(database, seed);
      database.exec("BEGIN IMMEDIATE");
      database.prepare(
        "INSERT INTO fleet_rotate_operation_key(operation_id, created_at_ms) VALUES (?, 100)",
      ).run(seed.operationId);
      database.prepare(INSERT_OPERATION_SQL).run(operationParams(seed));
      expectFailure(
        () => database.prepare(INSERT_ROTATE_CLAIM_SQL).run(claimParams(seed, invalid)),
        /CHECK constraint failed|cannot store TEXT value in BLOB column/i,
      );
    } finally {
      if (database.isTransaction) database.exec("ROLLBACK");
      database.close();
    }
  }
});

test("preflight is born INTENDED, binds the parent digest, freezes ownership, and is retained", () => {
  const database = openFixture();
  const seed = operationSeed(20);
  try {
    insertBaseRotateGraph(database, seed);
    expectFailure(
      () => insertChildRef(database, seed, {
        table: "fleet_rotate_preflight_filesystem",
        idColumn: "preflight_id",
        childKind: "PREFLIGHT_FILESYSTEM",
        id: uuid(20_090),
        ordinal: 2,
      }),
      /concrete child missing or mismatched/i,
    );

    database.exec("BEGIN IMMEDIATE");
    insertPreflight(database, seed, uuid(20_091), 2);
    expectFailure(() => database.exec("COMMIT"), /FOREIGN KEY constraint failed/i);
    if (database.isTransaction) database.exec("ROLLBACK");

    expectFailure(
      () => insertPreflight(database, seed, uuid(20_092), 2, BINDING_DIGEST, "INTENDED", {
        childKind: "RETIREMENT",
      }),
      /CHECK constraint failed/i,
    );
    expectFailure(
      () => insertPreflight(database, seed, uuid(20_093), 2, BINDING_DIGEST, "INTENDED", {
        childAuthorityId: uuid(20_094),
      }),
      /CHECK constraint failed/i,
    );
    expectFailure(
      () => insertPreflight(database, seed, uuid(20_095), 2, BINDING_DIGEST, "INTENDED", {
        creatorDeploymentEpoch: null,
      }),
      /NOT NULL constraint failed/i,
    );
    for (const terminalState of ["VERIFIED", "FAILED"] as const) {
      database.exec("BEGIN IMMEDIATE");
      expectFailure(
        () => insertPreflight(database, seed, uuid(20_100 + (terminalState === "VERIFIED" ? 1 : 2)), 2, BINDING_DIGEST, terminalState),
        /must start intended|initial state|INTENDED/i,
      );
      if (database.isTransaction) database.exec("ROLLBACK");
    }

    const wrongId = uuid(20_103);
    database.exec("BEGIN IMMEDIATE");
    insertPreflight(database, seed, wrongId, 2, `sha256:${HEX_B}`);
    expectFailure(
      () => insertChildRef(database, seed, {
        table: "fleet_rotate_preflight_filesystem",
        idColumn: "preflight_id",
        childKind: "PREFLIGHT_FILESYSTEM",
        id: wrongId,
        ordinal: 2,
      }),
      /parent is not running|binding|preflight/i,
    );
    if (database.isTransaction) database.exec("ROLLBACK");
    assert.equal(
      database.prepare(
        "SELECT count(*) AS count FROM fleet_rotate_preflight_filesystem WHERE preflight_id = ?",
      ).get(wrongId)!.count,
      0,
    );

    const preflightId = uuid(20_104);
    insertPreflightGraph(database, seed, preflightId, 2);
    for (const [column, value] of [
      ["deployment_binding_digest", `sha256:${HEX_C}`],
      ["canonical_roots_and_projections_json", '{"changed":true}'],
      ["immutable_input_digest", HEX_C],
      ["created_at_ms", 999],
    ] as const) {
      expectFailure(
        () => database.prepare(
          `UPDATE fleet_rotate_preflight_filesystem SET ${column} = ? WHERE preflight_id = ?`,
        ).run(value, preflightId),
        /illegal rotate preflight transition/i,
      );
    }
    database.prepare(
      `UPDATE fleet_rotate_preflight_filesystem
       SET state = 'VERIFIED', completed_at_ms = 250 WHERE preflight_id = ?`,
    ).run(preflightId);
    expectFailure(
      () => database.prepare(
        `UPDATE fleet_rotate_preflight_filesystem
         SET state = 'FAILED', completed_at_ms = 251 WHERE preflight_id = ?`,
      ).run(preflightId),
      /illegal rotate preflight transition/i,
    );
    for (const column of ROTATE_OWNERSHIP_COLUMNS) {
      expectFailure(
        () => database.prepare(
          `UPDATE fleet_rotate_preflight_filesystem SET ${column} = NULL WHERE preflight_id = ?`,
        ).run(preflightId),
        /ownership is immutable|NOT NULL constraint failed|illegal rotate preflight transition/i,
      );
    }
    expectFailure(
      () => database.prepare(
        "DELETE FROM fleet_rotate_preflight_filesystem WHERE preflight_id = ?",
      ).run(preflightId),
      /preflight is retained/i,
    );
    assertNoForeignKeyViolations(database);
  } finally {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
  }
});

test("all eleven child shapes require concrete-first/ref-second and one global increasing ordinal", () => {
  const database = openFixture();
  const seed = operationSeed(30);
  const shapes = sharedChildShapes(30_000);
  try {
    insertBaseRotateGraph(database, seed);
    insertPreflightGraph(database, seed, uuid(30_002), 2);
    for (const shape of shapes) insertChildGraph(database, seed, shape);

    const kindRows = database.prepare(
      `SELECT child_kind, 1 AS count
       FROM fleet_rotate_child_ref WHERE operation_id = ?
       ORDER BY step_ordinal`,
    ).all(seed.operationId).map((row) => ({ ...row }));
    assert.deepEqual(kindRows, [
      { child_kind: "SCOPE_CLAIM", count: 1 },
      { child_kind: "PREFLIGHT_FILESYSTEM", count: 1 },
      ...shapes.map((shape) => ({ child_kind: shape.childKind, count: 1 })),
    ]);
    assert.equal(kindRows.length, 11);
    assertNoForeignKeyViolations(database);

    const refFirst: ChildShape = {
      table: "route_retirements",
      idColumn: "retirement_id",
      childKind: "RETIREMENT",
      id: uuid(30_012),
      ordinal: 12,
    };
    expectFailure(
      () => insertChildRef(database, seed, refFirst),
      /concrete child missing|mismatched/i,
    );

    const concreteOnly: ChildShape = {
      table: "route_retirements",
      idColumn: "retirement_id",
      childKind: "RETIREMENT",
      id: uuid(30_013),
      ordinal: 12,
    };
    database.exec("BEGIN IMMEDIATE");
    insertSharedConcrete(database, seed, concreteOnly);
    expectFailure(() => database.exec("COMMIT"), /FOREIGN KEY constraint failed/i);
    if (database.isTransaction) database.exec("ROLLBACK");

    const decreasing: ChildShape = {
      table: "route_retirements",
      idColumn: "retirement_id",
      childKind: "RETIREMENT",
      id: uuid(30_014),
      ordinal: 10,
    };
    database.exec("BEGIN IMMEDIATE");
    insertSharedConcrete(database, seed, decreasing);
    expectFailure(
      () => insertChildRef(database, seed, decreasing),
      /ordinal must increase/i,
    );
    if (database.isTransaction) database.exec("ROLLBACK");
  } finally {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
  }
});

test("workspace CAPTURE and RESTORE discriminators are independently closed", () => {
  for (const mismatch of [
    { workspaceKind: "CAPTURE" as const, childKind: "WORKSPACE_RESTORE" },
    { workspaceKind: "RESTORE" as const, childKind: "WORKSPACE_CAPTURE" },
  ]) {
    const database = openFixture();
    const seed = operationSeed(mismatch.workspaceKind === "CAPTURE" ? 40 : 41);
    try {
      insertBaseRotateGraph(database, seed);
      database.exec("BEGIN IMMEDIATE");
      expectFailure(
        () => insertSharedConcrete(database, seed, {
          table: "workspace_operations",
          idColumn: "operation_id",
          childKind: mismatch.childKind,
          id: uuid(40_500),
          ordinal: 2,
          workspaceKind: mismatch.workspaceKind,
        }),
        /CHECK constraint failed/i,
      );
    } finally {
      if (database.isTransaction) database.exec("ROLLBACK");
      database.close();
    }
  }
});

test("caller NOCASE declarations cannot weaken byte-exact child ids or workspace literals", () => {
  {
    const database = openFixture({
      mutateSharedSql: (table, sql) => table.table === "route_retirements"
        ? sql
          .replace(
            "retirement_id TEXT PRIMARY KEY",
            "retirement_id TEXT PRIMARY KEY COLLATE NOCASE",
          )
          .replace(
            "rotate_child_authority_id TEXT,",
            "rotate_child_authority_id TEXT COLLATE NOCASE,",
          )
        : sql,
    });
    const seed = operationSeed(42);
    const physicalId = "00000000-0000-0000-0000-00000000abcd";
    try {
      insertBaseRotateGraph(database, seed);
      expectFailure(
        () => insertSharedConcrete(database, seed, {
          table: "route_retirements",
          idColumn: "retirement_id",
          childKind: "RETIREMENT",
          id: physicalId,
          ordinal: 2,
        }, {
          ownershipOverrides: {
            rotate_child_authority_id: physicalId.toUpperCase(),
          },
        }),
        /CHECK constraint failed/i,
      );
      assert.equal(
        database.prepare(
          "SELECT count(*) AS count FROM route_retirements WHERE retirement_id = ?",
        ).get(physicalId)!.count,
        0,
      );
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }

  for (const [index, workspaceKind] of (["CAPTURE", "RESTORE"] as const).entries()) {
    const database = openFixture({
      mutateSharedSql: (table, sql) => table.table === "workspace_operations"
        ? sql
          .replace(
            "kind TEXT NOT NULL CHECK",
            "kind TEXT COLLATE NOCASE NOT NULL CHECK",
          )
          .replace(
            "rotate_child_kind TEXT,",
            "rotate_child_kind TEXT COLLATE NOCASE,",
          )
        : sql,
    });
    const seed = operationSeed(43 + index);
    const operationId = uuid(43_002 + index);
    try {
      insertBaseRotateGraph(database, seed);
      expectFailure(
        () => insertSharedConcrete(database, seed, {
          table: "workspace_operations",
          idColumn: "operation_id",
          childKind: `WORKSPACE_${workspaceKind}`,
          id: operationId,
          ordinal: 2,
          workspaceKind,
        }, {
          workspaceKindOverride: workspaceKind.toLowerCase(),
          ownershipOverrides: {
            rotate_child_kind: `workspace_${workspaceKind.toLowerCase()}`,
          },
        }),
        /CHECK constraint failed/i,
      );
      assert.equal(
        database.prepare(
          "SELECT count(*) AS count FROM workspace_operations WHERE operation_id = ?",
        ).get(operationId)!.count,
        0,
      );
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }
});

test("MATCH SIMPLE cannot admit any mixed-null ownership tuple", () => {
  const database = openFixture();
  try {
    const table = SHARED_TABLES.find((candidate) => candidate.table === "route_retirements")!;
    const columns = ROTATE_OWNERSHIP_COLUMNS;
    for (const omitted of columns) {
      const supplied = columns.filter((column) => column !== omitted);
      const values: Record<string, string | number> = {
        rotate_operation_id: uuid(50),
        rotate_step_ordinal: 2,
        rotate_scope_claim_id: uuid(50_001),
        rotate_scope_claim_epoch: 1,
        rotate_scope_id: SCOPE_ID,
        rotate_scope_claim_kind: "ROTATE",
        rotate_scope_claim_shape: "ROTATE_ACTIVE",
        rotate_immutable_request_digest: HEX_A,
        rotate_child_kind: table.childKind,
        rotate_child_authority_id: uuid(50_002),
        rotate_creator_executor_epoch: 1,
        rotate_creator_deployment_epoch: 1,
        rotate_immutable_child_digest: HEX_B,
      };
      expectFailure(
        () => database.prepare(
          `INSERT INTO route_retirements(retirement_id, ${supplied.join(", ")})
           VALUES (:id, ${supplied.map((column) => `:${column}`).join(", ")})`,
        ).run(Object.fromEntries([
          ["id", uuid(50_002)],
          ...supplied.map((column) => [column, values[column]!] as const),
        ])),
        /CHECK constraint failed/i,
      );
    }
  } finally {
    database.close();
  }
});

test("shared ownership is immutable, rotate-owned rows are retained, and ordinary rows remain deletable", () => {
  const database = openFixture();
  const seed = operationSeed(60);
  const shape: ChildShape = {
    table: "route_retirements",
    idColumn: "retirement_id",
    childKind: "RETIREMENT",
    id: uuid(60_002),
    ordinal: 2,
  };
  try {
    insertBaseRotateGraph(database, seed);
    insertChildGraph(database, seed, shape);
    for (const column of ROTATE_OWNERSHIP_COLUMNS) {
      expectFailure(
        () => database.prepare(
          `UPDATE route_retirements SET ${column} = NULL WHERE retirement_id = ?`,
        ).run(shape.id),
        /rotate ownership is immutable|CHECK constraint failed/i,
      );
    }
    expectFailure(
      () => database.prepare("DELETE FROM route_retirements WHERE retirement_id = ?").run(shape.id),
      /rotate-owned row is retained/i,
    );

    const ordinaryId = uuid(60_003);
    database.prepare("INSERT INTO route_retirements(retirement_id) VALUES (?)").run(ordinaryId);
    assert.equal(
      database.prepare("DELETE FROM route_retirements WHERE retirement_id = ?").run(ordinaryId).changes,
      1,
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("each shared physical child shape independently rejects every ownership and FK bypass", () => {
  const matrix = sharedChildShapes(300_000);
  for (const [index, originalShape] of matrix.entries()) {
    const database = openFixture();
    const seed = operationSeed(300 + index);
    const shape = { ...originalShape, ordinal: originalShape.ordinal + 20 };
    try {
      insertBaseRotateGraph(database, seed);

      expectFailure(
        () => insertChildRef(database, seed, shape),
        /concrete child missing or mismatched/i,
      );

      database.exec("BEGIN IMMEDIATE");
      insertSharedConcrete(database, seed, shape);
      expectFailure(() => database.exec("COMMIT"), /FOREIGN KEY constraint failed/i);
      if (database.isTransaction) database.exec("ROLLBACK");

      expectFailure(
        () => insertSharedConcrete(database, seed, shape, {
          omitOwnership: "rotate_creator_deployment_epoch",
        }),
        /CHECK constraint failed/i,
      );

      const wrongKind = shape.workspaceKind === "CAPTURE"
        ? "WORKSPACE_RESTORE"
        : shape.workspaceKind === "RESTORE"
          ? "WORKSPACE_CAPTURE"
          : shape.childKind === "RETIREMENT"
            ? "STARTUP_ROUTE"
            : "RETIREMENT";
      expectFailure(
        () => insertSharedConcrete(database, seed, shape, {
          ownershipOverrides: { rotate_child_kind: wrongKind },
        }),
        /CHECK constraint failed/i,
      );
      expectFailure(
        () => insertSharedConcrete(database, seed, shape, {
          ownershipOverrides: { rotate_child_authority_id: uuid(800_000 + index) },
        }),
        /CHECK constraint failed/i,
      );

      const tupleMismatches: readonly Partial<Record<OwnershipColumn, string | number>>[] = [
        { rotate_operation_id: uuid(810_000 + index) },
        { rotate_step_ordinal: shape.ordinal + 1 },
        { rotate_scope_claim_id: uuid(820_000 + index) },
        { rotate_scope_claim_epoch: 2 },
        { rotate_scope_id: (830_000 + index).toString(16).padStart(32, "0") },
        { rotate_immutable_request_digest: HEX_B },
        { rotate_creator_executor_epoch: 2 },
        { rotate_creator_deployment_epoch: 2 },
        { rotate_immutable_child_digest: HEX_A },
      ];
      for (const mismatch of tupleMismatches) {
        database.exec("BEGIN IMMEDIATE");
        insertSharedConcrete(database, seed, shape, { ownershipOverrides: mismatch });
        expectFailure(
          () => insertChildRef(database, seed, shape),
          /concrete child missing or mismatched/i,
        );
        if (database.isTransaction) database.exec("ROLLBACK");
      }

      insertChildGraph(database, seed, shape);
      expectFailure(
        () => database.prepare(
          `UPDATE ${shape.table} SET rotate_operation_id = NULL WHERE ${shape.idColumn} = ?`,
        ).run(shape.id),
        /rotate ownership is immutable|CHECK constraint failed/i,
      );
      expectFailure(
        () => database.prepare(
          `UPDATE ${shape.table} SET rotate_operation_id = ? WHERE ${shape.idColumn} = ?`,
        ).run(uuid(700_000 + index), shape.id),
        /rotate ownership is immutable/i,
      );
      expectFailure(
        () => database.prepare(
          `DELETE FROM ${shape.table} WHERE ${shape.idColumn} = ?`,
        ).run(shape.id),
        /retained/i,
      );

      const ordinaryShape = { ...shape, id: uuid(600_000 + index), ordinal: 60 + index };
      insertOrdinarySharedRow(database, ordinaryShape, index);
      const attachValues = ownershipValues(seed, ordinaryShape);
      expectFailure(
        () => database.prepare(
          `UPDATE ${ordinaryShape.table} SET
             ${ROTATE_OWNERSHIP_COLUMNS.map((column) => `${column} = :${column}`).join(", ")}
           WHERE ${ordinaryShape.idColumn} = :ordinary_id`,
        ).run({ ...attachValues, ordinary_id: ordinaryShape.id }),
        /rotate ownership is immutable/i,
      );
      assertNoForeignKeyViolations(database);
    } finally {
      if (database.isTransaction) database.exec("ROLLBACK");
      database.close();
    }
  }
});

test("a terminal operation cannot acquire another child ref", () => {
  const database = openFixture();
  const seed = operationSeed(70);
  try {
    insertBaseRotateGraph(database, seed);
    terminalize(database, seed, "SUCCEEDED");
    assert.deepEqual(
      { ...database.prepare(
        "SELECT state, release_reason FROM fleet_scope_command_claim WHERE claim_id = ?",
      ).get(seed.claimId)! },
      { state: "RELEASED", release_reason: "SUCCEEDED" },
    );

    const late: ChildShape = {
      table: "route_retirements",
      idColumn: "retirement_id",
      childKind: "RETIREMENT",
      id: uuid(70_002),
      ordinal: 2,
    };
    database.exec("BEGIN IMMEDIATE");
    insertSharedConcrete(database, seed, late);
    expectFailure(
      () => insertChildRef(database, seed, late),
      /parent is not running/i,
    );
  } finally {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
  }
});

test("the JSON1 backstop rejects every malformed top-level terminal binding with its own error", () => {
  type Mutation = Readonly<{ name: string; bytes: string | Buffer }>;
  const baseSeed = operationSeed(80);
  const valid = JSON.parse(terminalBytes(baseSeed, "SUCCEEDED").toString("utf8")) as Record<string, unknown>;
  const mutations: readonly Mutation[] = [
    { name: "TEXT storage", bytes: JSON.stringify(valid) },
    { name: "malformed JSON", bytes: Buffer.from("{", "utf8") },
    { name: "array root", bytes: Buffer.from("[]", "utf8") },
    { name: "duplicate key", bytes: Buffer.from(
      `{"schema_version":1,"schema_version":1,"operation_id":"${baseSeed.operationId}",` +
      `"request_digest":"${baseSeed.requestDigest}","status":"SUCCEEDED",` +
      `"failure":null,"scope":{},"routes":[]}`,
      "utf8",
    ) },
    { name: "extra key", bytes: Buffer.from(JSON.stringify({ ...valid, extra: true }), "utf8") },
    { name: "missing key", bytes: Buffer.from(JSON.stringify(
      Object.fromEntries(Object.entries(valid).filter(([key]) => key !== "routes")),
    ), "utf8") },
    { name: "wrong schema version", bytes: Buffer.from(JSON.stringify({ ...valid, schema_version: 2 }), "utf8") },
    { name: "wrong operation", bytes: Buffer.from(JSON.stringify({ ...valid, operation_id: uuid(999) }), "utf8") },
    { name: "wrong digest", bytes: Buffer.from(JSON.stringify({ ...valid, request_digest: HEX_B }), "utf8") },
    { name: "wrong status", bytes: Buffer.from(JSON.stringify({ ...valid, status: "FAILED" }), "utf8") },
    { name: "success failure object", bytes: Buffer.from(JSON.stringify({ ...valid, failure: {} }), "utf8") },
    { name: "scope not object", bytes: Buffer.from(JSON.stringify({ ...valid, scope: [] }), "utf8") },
    { name: "routes not array", bytes: Buffer.from(JSON.stringify({ ...valid, routes: {} }), "utf8") },
  ];

  for (const [index, mutation] of mutations.entries()) {
    const database = openFixture();
    const seed = operationSeed(80 + index);
    try {
      insertBaseRotateGraph(database, seed);
      let bytes = mutation.bytes;
      if (Buffer.isBuffer(bytes)) {
        bytes = Buffer.from(
          bytes.toString("utf8")
            .replaceAll(baseSeed.operationId, seed.operationId)
            .replaceAll(baseSeed.requestDigest, seed.requestDigest),
          "utf8",
        );
      }
      expectFailure(
        () => terminalize(database, seed, "SUCCEEDED", bytes as Buffer),
        /rotate terminal result schema\/identity mismatch|cannot store TEXT value in BLOB column/i,
      );
      assert.deepEqual(
        { ...database.prepare(
          "SELECT state, terminal_result_bytes FROM fleet_rotate_operation",
        ).get()! },
        { state: "RUNNING", terminal_result_bytes: null },
        mutation.name,
      );
    } finally {
      database.close();
    }
  }
});

test("noncanonical but top-level-valid terminal BLOB is accepted only as a database backstop", () => {
  const database = openFixture();
  const seed = operationSeed(100);
  try {
    insertBaseRotateGraph(database, seed);
    const noncanonical = Buffer.from(
      `{ "routes" : [ ], "scope" : {"scope_id":"${seed.scopeId}"}, ` +
      `"failure":null, "status":"SUCCEEDED", "request_digest":"${seed.requestDigest}", ` +
      `"operation_id":"${seed.operationId}", "schema_version":1 }`,
      "utf8",
    );
    terminalize(database, seed, "SUCCEEDED", noncanonical);
    const row = database.prepare(
      "SELECT state, terminal_result_bytes FROM fleet_rotate_operation WHERE operation_id = ?",
    ).get(seed.operationId) as { state: string; terminal_result_bytes: Buffer };
    assert.equal(row.state, "SUCCEEDED");
    assert.deepEqual(Buffer.from(row.terminal_result_bytes), noncanonical);
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("both terminal states bind failure nullability to the operation state", () => {
  for (const [index, state] of (["SUCCEEDED", "FAILED"] as const).entries()) {
    const database = openFixture();
    const seed = operationSeed(110 + index);
    try {
      insertBaseRotateGraph(database, seed);
      terminalize(database, seed, state);
      assert.equal(
        database.prepare(
          "SELECT state FROM fleet_rotate_operation WHERE operation_id = ?",
        ).get(seed.operationId)!.state,
        state,
      );
      assert.deepEqual(
        { ...database.prepare(
          `SELECT state, release_reason, released_at_ms
           FROM fleet_scope_command_claim WHERE claim_id = ?`,
        ).get(seed.claimId)! },
        { state: "RELEASED", release_reason: state, released_at_ms: 500 },
      );
      expectFailure(
        () => database.prepare(
          "UPDATE fleet_rotate_operation SET completed_at_ms = completed_at_ms WHERE operation_id = ?",
        ).run(seed.operationId),
        /terminal rotate operation is frozen/i,
      );
      expectFailure(
        () => database.prepare("DELETE FROM fleet_rotate_operation WHERE operation_id = ?")
          .run(seed.operationId),
        /rotate operation is retained/i,
      );
    } finally {
      database.close();
    }
  }

  const database = openFixture();
  const seed = operationSeed(112);
  try {
    insertBaseRotateGraph(database, seed);
    const invalidFailed = Buffer.from(JSON.stringify({
      schema_version: 1,
      operation_id: seed.operationId,
      request_digest: seed.requestDigest,
      status: "FAILED",
      failure: null,
      scope: {},
      routes: [],
    }), "utf8");
    expectFailure(
      () => terminalize(database, seed, "FAILED", invalidFailed),
      /rotate terminal result schema\/identity mismatch/i,
    );
  } finally {
    database.close();
  }

  const reverseDatabase = openFixture();
  const reverseSeed = operationSeed(113);
  try {
    insertBaseRotateGraph(reverseDatabase, reverseSeed);
    expectFailure(
      () => reverseDatabase.prepare(
        `UPDATE fleet_scope_command_claim
         SET state = 'RELEASED', release_reason = 'SUCCEEDED', released_at_ms = 500
         WHERE claim_id = ?`,
      ).run(reverseSeed.claimId),
      /rotate claim release lacks terminal operation/i,
    );
    assert.equal(
      reverseDatabase.prepare(
        "SELECT state FROM fleet_scope_command_claim WHERE claim_id = ?",
      ).get(reverseSeed.claimId)!.state,
      "RUNNING",
    );
  } finally {
    reverseDatabase.close();
  }
});

const INSERT_RECOVERY_SQL = `
  INSERT INTO fleet_rotate_recovery(
    recovery_operation_id, rotate_operation_id,
    service_principal_id, trace_id, reason, expected_request_digest,
    expected_executor_epoch, expected_executor_deployment_epoch,
    expected_executor_lease_owner_id, expected_executor_lease_verifier,
    expected_executor_lease_deadline_at_ms,
    expected_recovery_eligible_cause, expected_recovery_eligible_at_ms,
    expected_scope_claim_id, expected_scope_claim_epoch, expected_scope_id,
    expected_scope_claim_kind, expected_scope_claim_shape,
    expected_scope_claim_owner_epoch,
    expected_scope_claim_owner_deployment_epoch,
    expected_scope_claim_lease_owner_id, expected_scope_claim_lease_verifier,
    expected_scope_claim_lease_deadline_at_ms,
    claimed_executor_epoch, claimed_executor_deployment_epoch,
    claimed_executor_lease_owner_id, claimed_executor_lease_verifier,
    claimed_executor_lease_deadline_at_ms,
    claimed_scope_claim_owner_epoch,
    claimed_scope_claim_owner_deployment_epoch,
    claimed_scope_claim_lease_owner_id, claimed_scope_claim_lease_verifier,
    claimed_scope_claim_lease_deadline_at_ms,
    immutable_input_digest, state, created_at_ms, completed_at_ms
  ) VALUES (
    :recovery_id, :operation_id,
    'recovery-controller', 'recovery-trace', 'recovery test', :request_digest,
    :expected_epoch, :expected_deployment_epoch,
    :expected_owner_id, :expected_executor_verifier, :expected_deadline,
    :eligible_cause, :eligible_at_ms,
    :claim_id, 1, :scope_id, 'ROTATE', 'ROTATE_ACTIVE',
    :expected_epoch, :expected_deployment_epoch,
    :expected_owner_id, :expected_claim_verifier, :expected_deadline,
    :claimed_epoch, :claimed_deployment_epoch,
    :claimed_owner_id, :claimed_executor_verifier, :claimed_deadline,
    :claimed_epoch, :claimed_deployment_epoch,
    :claimed_owner_id, :claimed_claim_verifier, :claimed_deadline,
    :immutable_input_digest, 'CLAIMED', 600, NULL
  )
`;

function recoveryParams(
  seed: OperationSeed,
  overrides: Record<string, string | number | Buffer | null> = {},
): Record<string, string | number | Buffer | null> {
  return {
    recovery_id: uuid(900_000 + Number.parseInt(seed.operationId.slice(-6), 16)),
    operation_id: seed.operationId,
    request_digest: seed.requestDigest,
    expected_epoch: seed.executorEpoch,
    expected_deployment_epoch: seed.deploymentEpoch,
    expected_owner_id: "rotate-owner",
    expected_executor_verifier: EXECUTOR_VERIFIER,
    expected_deadline: seed.leaseDeadlineAtMs,
    eligible_cause: null,
    eligible_at_ms: null,
    claim_id: seed.claimId,
    scope_id: seed.scopeId,
    expected_claim_verifier: CLAIM_VERIFIER,
    claimed_epoch: seed.executorEpoch + 1,
    claimed_deployment_epoch: 1,
    claimed_owner_id: "recovery-owner",
    claimed_executor_verifier: NEXT_EXECUTOR_VERIFIER,
    claimed_claim_verifier: NEXT_CLAIM_VERIFIER,
    claimed_deadline: Date.now() + 120_000,
    immutable_input_digest: HEX_C,
    ...overrides,
  };
}

test("rotate recovery snapshots both owners and performs one atomic dual CAS", () => {
  const database = openFixture();
  const seed = operationSeed(120);
  try {
    insertBaseRotateGraph(database, seed);
    expectFailure(
      () => database.prepare(
        `UPDATE fleet_rotate_operation
         SET executor_epoch = 2, executor_lease_verifier = ?,
             executor_lease_deadline_at_ms = ? WHERE operation_id = ?`,
      ).run(NEXT_EXECUTOR_VERIFIER, Date.now() + 120_000, seed.operationId),
      /transition lacks recovery|FOREIGN KEY constraint failed/i,
    );

    database.prepare(INSERT_RECOVERY_SQL).run(recoveryParams(seed));
    const operation = database.prepare(
        `SELECT executor_epoch, executor_deployment_epoch, executor_lease_owner_id,
                executor_lease_verifier
         FROM fleet_rotate_operation WHERE operation_id = ?`,
      ).get(seed.operationId) as {
        executor_epoch: number;
        executor_deployment_epoch: number;
        executor_lease_owner_id: string;
        executor_lease_verifier: Uint8Array;
      };
    assert.deepEqual(
      { ...operation, executor_lease_verifier: Buffer.from(operation.executor_lease_verifier) },
      {
        executor_epoch: 2,
        executor_deployment_epoch: 1,
        executor_lease_owner_id: "recovery-owner",
        executor_lease_verifier: NEXT_EXECUTOR_VERIFIER,
      },
    );
    const claim = database.prepare(
        `SELECT owner_epoch, owner_deployment_epoch, lease_owner_id, lease_verifier
         FROM fleet_scope_command_claim WHERE claim_id = ?`,
      ).get(seed.claimId) as {
        owner_epoch: number;
        owner_deployment_epoch: number;
        lease_owner_id: string;
        lease_verifier: Uint8Array;
      };
    assert.deepEqual(
      { ...claim, lease_verifier: Buffer.from(claim.lease_verifier) },
      {
        owner_epoch: 2,
        owner_deployment_epoch: 1,
        lease_owner_id: "recovery-owner",
        lease_verifier: NEXT_CLAIM_VERIFIER,
      },
    );
    assertNoForeignKeyViolations(database);

    const recoveryId = uuid(900_000 + Number.parseInt(seed.operationId.slice(-6), 16));
    database.prepare(
      `UPDATE fleet_rotate_recovery
       SET state = 'COMPLETED', completed_at_ms = 700
       WHERE recovery_operation_id = ?`,
    ).run(recoveryId);
    expectFailure(
      () => database.prepare(
        `UPDATE fleet_rotate_recovery SET state = 'SUPERSEDED', completed_at_ms = 701
         WHERE recovery_operation_id = ?`,
      ).run(recoveryId),
      /illegal rotate recovery transition/i,
    );
    expectFailure(
      () => database.prepare(
        "DELETE FROM fleet_rotate_recovery WHERE recovery_operation_id = ?",
      ).run(recoveryId),
      /rotate recovery is retained/i,
    );
  } finally {
    database.close();
  }
});

test("deployment-restored eligibility is guarded and recovery transfers both owners to the current epoch", () => {
  const database = openFixture({ deploymentEpoch: 2 });
  const seed = operationSeed(130, 1);
  try {
    insertBaseRotateGraph(database, seed);
    database.prepare(
      `UPDATE fleet_rotate_operation
       SET recovery_eligible_cause = 'DEPLOYMENT_RESTORED', recovery_eligible_at_ms = 500
       WHERE operation_id = ?`,
    ).run(seed.operationId);
    database.prepare(INSERT_RECOVERY_SQL).run(recoveryParams(seed, {
      eligible_cause: "DEPLOYMENT_RESTORED",
      eligible_at_ms: 500,
      claimed_deployment_epoch: 2,
    }));
    assert.deepEqual(
      { ...database.prepare(
        `SELECT executor_epoch, executor_deployment_epoch,
                recovery_eligible_cause, recovery_eligible_at_ms
         FROM fleet_rotate_operation WHERE operation_id = ?`,
      ).get(seed.operationId)! },
      {
        executor_epoch: 2,
        executor_deployment_epoch: 2,
        recovery_eligible_cause: null,
        recovery_eligible_at_ms: null,
      },
    );
    assert.equal(
      database.prepare(
        "SELECT owner_deployment_epoch FROM fleet_scope_command_claim WHERE claim_id = ?",
      ).get(seed.claimId)!.owner_deployment_epoch,
      2,
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }

  const sameEpochDatabase = openFixture();
  const sameEpochSeed = operationSeed(131);
  try {
    insertBaseRotateGraph(sameEpochDatabase, sameEpochSeed);
    expectFailure(
      () => sameEpochDatabase.prepare(
        `UPDATE fleet_rotate_operation
         SET recovery_eligible_cause = 'DEPLOYMENT_RESTORED', recovery_eligible_at_ms = 500
         WHERE operation_id = ?`,
      ).run(sameEpochSeed.operationId),
      /illegal rotate recovery eligibility transition/i,
    );
  } finally {
    sameEpochDatabase.close();
  }
});

test("every recovery verifier is an exact non-null 32-byte BLOB and each owner pair is distinct", () => {
  const cases: readonly Record<string, string | number | Buffer | null>[] = [
    { expected_executor_verifier: "x".repeat(32) },
    { expected_claim_verifier: Buffer.alloc(31) },
    { claimed_executor_verifier: Buffer.alloc(33) },
    { claimed_claim_verifier: null },
    { expected_claim_verifier: EXECUTOR_VERIFIER },
    { claimed_claim_verifier: NEXT_EXECUTOR_VERIFIER },
  ];
  for (const [index, overrides] of cases.entries()) {
    const database = openFixture();
    const seed = operationSeed(140 + index);
    try {
      insertBaseRotateGraph(database, seed);
      expectFailure(
        () => database.prepare(INSERT_RECOVERY_SQL).run(recoveryParams(seed, overrides)),
        /CHECK constraint failed|NOT NULL constraint failed|cannot store TEXT value in BLOB column|snapshot mismatch/i,
      );
      assert.equal(
        database.prepare("SELECT count(*) AS count FROM fleet_rotate_recovery").get()!.count,
        0,
      );
      assert.equal(
        database.prepare(
          "SELECT executor_epoch FROM fleet_rotate_operation WHERE operation_id = ?",
        ).get(seed.operationId)!.executor_epoch,
        1,
      );
    } finally {
      database.close();
    }
  }
});

test("a stale or mismatched recovery snapshot rolls back both ownership surfaces", () => {
  const database = openFixture();
  const seed = operationSeed(150);
  try {
    insertBaseRotateGraph(database, seed);
    expectFailure(
      () => database.prepare(INSERT_RECOVERY_SQL).run(recoveryParams(seed, {
        expected_deadline: 1,
      })),
      /snapshot mismatch/i,
    );
    assert.equal(
      database.prepare("SELECT executor_epoch FROM fleet_rotate_operation").get()!.executor_epoch,
      1,
    );
    assert.equal(
      database.prepare("SELECT owner_epoch FROM fleet_scope_command_claim").get()!.owner_epoch,
      1,
    );
    assert.equal(
      database.prepare("SELECT count(*) AS count FROM fleet_rotate_recovery").get()!.count,
      0,
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("a failure after the executor CAS rolls back the recovery row and both owner surfaces", () => {
  const database = openFixture();
  const seed = operationSeed(151);
  try {
    insertBaseRotateGraph(database, seed);
    database.exec(`
      CREATE TRIGGER test_block_second_rotate_recovery_cas
      BEFORE UPDATE OF owner_epoch ON fleet_scope_command_claim
      WHEN NEW.owner_epoch = OLD.owner_epoch + 1
      BEGIN SELECT RAISE(ABORT, 'forced second rotate recovery CAS failure'); END;
    `);
    expectFailure(
      () => database.prepare(INSERT_RECOVERY_SQL).run(recoveryParams(seed)),
      /forced second rotate recovery CAS failure/i,
    );
    assert.equal(
      database.prepare("SELECT count(*) AS count FROM fleet_rotate_recovery").get()!.count,
      0,
    );
    assert.deepEqual(
      { ...database.prepare(
        `SELECT executor_epoch, executor_deployment_epoch, executor_lease_owner_id,
                executor_lease_verifier, executor_lease_deadline_at_ms
         FROM fleet_rotate_operation WHERE operation_id = ?`,
      ).get(seed.operationId)! },
      {
        executor_epoch: 1,
        executor_deployment_epoch: 1,
        executor_lease_owner_id: "rotate-owner",
        executor_lease_verifier: new Uint8Array(EXECUTOR_VERIFIER),
        executor_lease_deadline_at_ms: 0,
      },
    );
    assert.deepEqual(
      { ...database.prepare(
        `SELECT owner_epoch, owner_deployment_epoch, lease_owner_id,
                lease_verifier, lease_deadline_at_ms
         FROM fleet_scope_command_claim WHERE claim_id = ?`,
      ).get(seed.claimId)! },
      {
        owner_epoch: 1,
        owner_deployment_epoch: 1,
        lease_owner_id: "rotate-owner",
        lease_verifier: new Uint8Array(CLAIM_VERIFIER),
        lease_deadline_at_ms: 0,
      },
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("recursive-triggers-off sacrificial controls prove both SQLite replacement bypasses", () => {
  const database = openFixture();
  try {
    database.exec(`
      CREATE TABLE replacement_red_control (
        id INTEGER PRIMARY KEY,
        collision_key TEXT NOT NULL UNIQUE,
        value TEXT NOT NULL
      ) STRICT;
      CREATE TRIGGER replacement_red_control_retained
      BEFORE DELETE ON replacement_red_control
      BEGIN SELECT RAISE(ABORT, 'red-control row is retained'); END;
      INSERT INTO replacement_red_control(id, collision_key, value)
      VALUES (1, 'a', 'first'), (2, 'b', 'second');
      PRAGMA recursive_triggers = 0;
    `);
    assert.equal(
      database.prepare(
        `INSERT OR REPLACE INTO replacement_red_control(id, collision_key, value)
         VALUES (1, 'a', 'replaced')`,
      ).run().changes,
      1,
    );
    assert.equal(
      database.prepare(
        `UPDATE OR REPLACE replacement_red_control
         SET collision_key = 'b', value = 'updated' WHERE id = 1`,
      ).run().changes,
      1,
    );
    assert.deepEqual(
      database.prepare(
        "SELECT id, collision_key, value FROM replacement_red_control ORDER BY id",
      ).all().map((row) => ({ ...row })),
      [{ id: 1, collision_key: "b", value: "updated" }],
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("recursive triggers protect core rows, preflight, claim, and all eleven concrete shapes", () => {
  const database = openFixture();
  const seed = operationSeed(160);
  const preflightId = uuid(160_002);
  const shapes = sharedChildShapes(160_000);
  try {
    insertBaseRotateGraph(database, seed);
    insertPreflightGraph(database, seed, preflightId, 2);
    for (const shape of shapes) insertChildGraph(database, seed, shape);
    database.prepare(INSERT_RECOVERY_SQL).run(recoveryParams(seed));

    for (const prefix of ["REPLACE", "INSERT OR REPLACE"] as const) {
      expectFailurePreservingRows(
        database,
        "fleet_rotate_operation_key",
        "operation_id",
        seed.operationId,
        () => database.prepare(
          `${prefix} INTO fleet_rotate_operation_key
           SELECT * FROM fleet_rotate_operation_key WHERE operation_id = ?`,
        ).run(seed.operationId),
        /operation key is retained/i,
      );
      expectFailurePreservingRows(
        database,
        "fleet_rotate_operation",
        "operation_id",
        seed.operationId,
        () => database.prepare(
          `${prefix} INTO fleet_rotate_operation
           SELECT * FROM fleet_rotate_operation WHERE operation_id = ?`,
        ).run(seed.operationId),
        /rotate operation is retained/i,
      );
      expectFailurePreservingRows(
        database,
        "fleet_rotate_child_ref",
        "operation_id",
        seed.operationId,
        () => database.prepare(
          `${prefix} INTO fleet_rotate_child_ref
           SELECT * FROM fleet_rotate_child_ref
           WHERE operation_id = ? AND step_ordinal = 2`,
        ).run(seed.operationId),
        /rotate child ref is retained|ordinal must increase/i,
      );
      expectFailurePreservingRows(
        database,
        "fleet_rotate_recovery",
        "rotate_operation_id",
        seed.operationId,
        () => database.prepare(
          `${prefix} INTO fleet_rotate_recovery
           SELECT * FROM fleet_rotate_recovery WHERE rotate_operation_id = ?`,
        ).run(seed.operationId),
        /rotate recovery is retained|snapshot mismatch/i,
      );
      expectFailurePreservingRows(
        database,
        "fleet_rotate_preflight_filesystem",
        "preflight_id",
        preflightId,
        () => database.prepare(
          `${prefix} INTO fleet_rotate_preflight_filesystem
           SELECT * FROM fleet_rotate_preflight_filesystem WHERE preflight_id = ?`,
        ).run(preflightId),
        /rotate preflight is retained|illegal rotate preflight transition/i,
      );
      expectFailurePreservingRows(
        database,
        "fleet_scope_command_claim",
        "claim_id",
        seed.claimId,
        () => database.prepare(
          `${prefix} INTO fleet_scope_command_claim
           SELECT * FROM fleet_scope_command_claim WHERE claim_id = ?`,
        ).run(seed.claimId),
        /scope claim is retained/i,
      );
      for (const shape of shapes) {
        expectFailurePreservingRows(
          database,
          shape.table,
          shape.idColumn,
          shape.id,
          () => database.prepare(
            `${prefix} INTO ${shape.table}
             SELECT * FROM ${shape.table} WHERE ${shape.idColumn} = ?`,
          ).run(shape.id),
          /retained/i,
        );
      }
    }

    expectFailurePreservingRows(
      database,
      "fleet_rotate_operation_key",
      "operation_id",
      seed.operationId,
      () => database.prepare(
        `UPDATE OR REPLACE fleet_rotate_operation_key
         SET created_at_ms = created_at_ms WHERE operation_id = ?`,
      ).run(seed.operationId),
      /operation key is immutable/i,
    );
    expectFailurePreservingRows(
      database,
      "fleet_rotate_operation",
      "operation_id",
      seed.operationId,
      () => database.prepare(
        `UPDATE OR REPLACE fleet_rotate_operation
         SET trace_id = 'replacement-trace' WHERE operation_id = ?`,
      ).run(seed.operationId),
      /rotate operation identity is immutable/i,
    );
    expectFailurePreservingRows(
      database,
      "fleet_rotate_child_ref",
      "operation_id",
      seed.operationId,
      () => database.prepare(
        `UPDATE OR REPLACE fleet_rotate_child_ref
         SET created_at_ms = 999 WHERE operation_id = ? AND step_ordinal = 2`,
      ).run(seed.operationId),
      /rotate child ref is immutable/i,
    );
    expectFailurePreservingRows(
      database,
      "fleet_rotate_recovery",
      "rotate_operation_id",
      seed.operationId,
      () => database.prepare(
        `UPDATE OR REPLACE fleet_rotate_recovery
         SET reason = 'replacement-reason' WHERE rotate_operation_id = ?`,
      ).run(seed.operationId),
      /illegal rotate recovery transition/i,
    );
    expectFailurePreservingRows(
      database,
      "fleet_rotate_preflight_filesystem",
      "preflight_id",
      preflightId,
      () => database.prepare(
        `UPDATE OR REPLACE fleet_rotate_preflight_filesystem
         SET rotate_immutable_child_digest = ? WHERE preflight_id = ?`,
      ).run(HEX_A, preflightId),
      /rotate preflight ownership is immutable|illegal rotate preflight transition/i,
    );
    expectFailurePreservingRows(
      database,
      "fleet_scope_command_claim",
      "claim_id",
      seed.claimId,
      () => database.prepare(
        `UPDATE OR REPLACE fleet_scope_command_claim
         SET rotate_immutable_child_digest = ? WHERE claim_id = ?`,
      ).run(HEX_A, seed.claimId),
      /scope claim identity is immutable/i,
    );
    expectFailurePreservingRows(
      database,
      "fleet_rotate_operation_key",
      "operation_id",
      seed.operationId,
      () => database.prepare(
        `INSERT INTO fleet_rotate_operation_key(operation_id, created_at_ms)
         VALUES (?, 999)
         ON CONFLICT(operation_id) DO UPDATE SET created_at_ms = excluded.created_at_ms`,
      ).run(seed.operationId),
      /operation key is immutable/i,
    );
    expectFailurePreservingRows(
      database,
      "fleet_rotate_operation",
      "operation_id",
      seed.operationId,
      () => database.prepare(
        `INSERT INTO fleet_rotate_operation
         SELECT * FROM fleet_rotate_operation WHERE operation_id = ? AND 1
         ON CONFLICT(operation_id) DO UPDATE SET trace_id = 'upsert-trace'`,
      ).run(seed.operationId),
      /rotate operation identity is immutable/i,
    );
    expectFailurePreservingRows(
      database,
      "fleet_rotate_child_ref",
      "operation_id",
      seed.operationId,
      () => database.prepare(
        `INSERT INTO fleet_rotate_child_ref
         SELECT * FROM fleet_rotate_child_ref
         WHERE operation_id = ? AND step_ordinal = 2 AND 1
         ON CONFLICT(operation_id, step_ordinal) DO UPDATE SET created_at_ms = 999`,
      ).run(seed.operationId),
      /rotate child ordinal must increase|rotate child ref is immutable/i,
    );
    // The UPSERT candidate is intentionally preempted by the BEFORE INSERT
    // snapshot gate because the retained row's epoch-1 snapshot is stale after
    // its CAS. The direct UPDATE OR REPLACE case above is the immutable UPDATE
    // branch evidence; this case proves UPSERT still fails closed without residue.
    expectFailurePreservingRows(
      database,
      "fleet_rotate_recovery",
      "rotate_operation_id",
      seed.operationId,
      () => database.prepare(
        `INSERT INTO fleet_rotate_recovery
         SELECT * FROM fleet_rotate_recovery WHERE rotate_operation_id = ? AND 1
         ON CONFLICT(recovery_operation_id) DO UPDATE SET reason = 'upsert-reason'`,
      ).run(seed.operationId),
      /snapshot mismatch/i,
    );
    expectFailurePreservingRows(
      database,
      "fleet_rotate_preflight_filesystem",
      "preflight_id",
      preflightId,
      () => database.prepare(
        `INSERT INTO fleet_rotate_preflight_filesystem
         SELECT * FROM fleet_rotate_preflight_filesystem WHERE preflight_id = ? AND 1
         ON CONFLICT(preflight_id) DO UPDATE SET rotate_immutable_child_digest = ?`,
      ).run(preflightId, HEX_A),
      /rotate preflight ownership is immutable|illegal rotate preflight transition/i,
    );
    expectFailurePreservingRows(
      database,
      "fleet_scope_command_claim",
      "claim_id",
      seed.claimId,
      () => database.prepare(
        `INSERT INTO fleet_scope_command_claim
         SELECT * FROM fleet_scope_command_claim WHERE claim_id = ? AND 1
         ON CONFLICT(claim_id) DO UPDATE SET rotate_immutable_child_digest = ?`,
      ).run(seed.claimId, HEX_A),
      /scope claim identity is immutable/i,
    );
    for (const shape of shapes) {
      expectFailurePreservingRows(
        database,
        shape.table,
        shape.idColumn,
        shape.id,
        () => database.prepare(
          `UPDATE OR REPLACE ${shape.table}
           SET rotate_immutable_child_digest = ? WHERE ${shape.idColumn} = ?`,
        ).run(HEX_A, shape.id),
        /rotate ownership is immutable/i,
      );
      expectFailurePreservingRows(
        database,
        shape.table,
        shape.idColumn,
        shape.id,
        () => database.prepare(
          `INSERT INTO ${shape.table}
           SELECT * FROM ${shape.table} WHERE ${shape.idColumn} = ? AND 1
           ON CONFLICT(${shape.idColumn}) DO UPDATE
           SET rotate_immutable_child_digest = ?`,
        ).run(shape.id, HEX_A),
        /rotate ownership is immutable/i,
      );
    }
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("every minimal shared ownership fixture receives the frozen NULL-safe trigger pair", () => {
  const database = openFixture();
  try {
    for (const table of SHARED_TABLES) {
      const names = [
        `${table.table}_rotate_ownership_immutable`,
        `${table.table}_rotate_owned_retained`,
      ];
      const rows = database.prepare(
        `SELECT name, tbl_name, sql FROM sqlite_schema
         WHERE type = 'trigger' AND name IN (?, ?) ORDER BY name`,
      ).all(...names) as { name: string; tbl_name: string; sql: string }[];
      assert.equal(rows.length, 2, table.table);
      for (const row of rows) assert.equal(row.tbl_name, table.table);
      const immutable = rows.find((row) => row.name.endsWith("_rotate_ownership_immutable"))!;
      const integerColumns = new Set([
        "rotate_step_ordinal",
        "rotate_scope_claim_epoch",
        "rotate_creator_executor_epoch",
        "rotate_creator_deployment_epoch",
      ]);
      for (const column of ROTATE_OWNERSHIP_COLUMNS) {
        const comparison = integerColumns.has(column)
          ? `NEW\\.${column}\\s+IS NOT\\s+OLD\\.${column}`
          : `NEW\\.${column}\\s+COLLATE BINARY\\s+IS NOT\\s+` +
            `OLD\\.${column}\\s+COLLATE BINARY`;
        assert.match(immutable.sql, new RegExp(comparison));
      }
      assert.doesNotMatch(immutable.sql, /<>/);
      const retained = rows.find((row) => row.name.endsWith("_rotate_owned_retained"))!;
      assert.match(retained.sql, /WHEN OLD\.rotate_operation_id IS NOT NULL/);
    }
  } finally {
    database.close();
  }
});

test("exact assertion rejects owned-object and frozen shared-trigger corruption", () => {
  const manifest = openFixture();
  const triggerNames = (manifest.prepare(
    `SELECT name FROM sqlite_schema
     WHERE type = 'trigger'
       AND name IN (${ROTATE_AUTHORITY_SCHEMA_V12_OBJECT_NAMES.map(() => "?").join(", ")})
     ORDER BY name`,
  ).all(...ROTATE_AUTHORITY_SCHEMA_V12_OBJECT_NAMES) as { name: string }[])
    .map((row) => row.name);
  manifest.close();
  assert.equal(triggerNames.length, 42);

  for (const trigger of triggerNames) {
    const database = openFixture();
    try {
      database.exec(`DROP TRIGGER ${trigger}`);
      expectFailure(() => assertRotateAuthoritySchemaV12(database), /schema|missing|trigger|object/i);
    } finally {
      database.close();
    }
  }

  {
    const database = openFixture();
    try {
      const name = "fleet_scope_claim_rotate_release_reverse_guard";
      const row = database.prepare(
        "SELECT sql FROM sqlite_schema WHERE type = 'trigger' AND name = ?",
      ).get(name) as { readonly sql: string };
      const mutated = row.sql.replace(
        "AND OLD.kind = 'ROTATE'",
        "AND 0\n      AND OLD.kind = 'ROTATE'",
      );
      assert.notEqual(mutated, row.sql);
      database.exec(`DROP TRIGGER ${name}`);
      database.exec(mutated);
      expectFailure(
        () => assertRotateAuthoritySchemaV12(database),
        /scope-command authority object mismatch/,
      );
    } finally {
      database.close();
    }
  }

  for (const statement of [
    "DROP VIEW fleet_rotate_concrete_child",
    "DROP TABLE fleet_rotate_preflight_filesystem",
    "CREATE INDEX unexpected_rotate_state_index ON fleet_rotate_operation(state)",
    `CREATE TRIGGER unexpected_rotate_view_trigger
       INSTEAD OF INSERT ON fleet_rotate_concrete_child BEGIN SELECT 1; END`,
    `CREATE TRIGGER unexpected_case_varied_rotate_view_trigger
       INSTEAD OF INSERT ON FLEET_ROTATE_CONCRETE_CHILD BEGIN SELECT 1; END`,
    `CREATE TRIGGER unexpected_case_varied_rotate_table_trigger
       BEFORE UPDATE ON FLEET_ROTATE_OPERATION BEGIN SELECT 1; END`,
    "CREATE INDEX unexpected_composed_scope_state_index " +
      "ON fleet_scope_command_claim(state)",
    "CREATE INDEX unexpected_composed_scope_child_kind_index " +
      "ON fleet_scope_lifecycle_child_ref(child_kind)",
    `CREATE TRIGGER unexpected_composed_scope_claim_trigger
       BEFORE UPDATE ON fleet_scope_command_claim BEGIN SELECT 1; END`,
    `CREATE TRIGGER unexpected_composed_scope_child_trigger
       BEFORE UPDATE ON fleet_scope_lifecycle_child_ref BEGIN SELECT 1; END`,
    `CREATE TRIGGER unexpected_rotate_operation_trigger
       BEFORE UPDATE ON fleet_rotate_operation BEGIN SELECT 1; END`,
  ]) {
    const database = openFixture();
    try {
      database.exec(statement);
      expectFailure(
        () => assertRotateAuthoritySchemaV12(database),
        /schema|missing|object|auxiliary|mismatch/i,
      );
    } finally {
      database.close();
    }
  }

  const triggerMutations = SHARED_TABLES.flatMap((table, index) => {
    const immutableName = `${table.table}_rotate_ownership_immutable`;
    const retainedName = `${table.table}_rotate_owned_retained`;
    const alternateTable = SHARED_TABLES[(index + 1) % SHARED_TABLES.length]!.table;
    return [
      {
        name: immutableName,
        mutate: (sql: string) => sql.replace(immutableName, `${immutableName}_bad`),
      },
      {
        name: immutableName,
        mutate: (sql: string) => sql.replace(
          `ON ${table.table}`,
          `ON ${alternateTable}`,
        ),
      },
      {
        name: immutableName,
        mutate: (sql: string) => sql.replace(" IS NOT ", " <> "),
      },
      {
        name: immutableName,
        mutate: () => `CREATE TRIGGER ${immutableName}
          BEFORE UPDATE OF rotate_operation_id ON ${table.table}
          WHEN NEW.rotate_operation_id IS NOT OLD.rotate_operation_id
          BEGIN SELECT RAISE(ABORT, 'omitted ownership columns'); END`,
      },
      {
        name: retainedName,
        mutate: (sql: string) => sql.replace(
          "WHEN OLD.rotate_operation_id IS NOT NULL",
          "WHEN 1",
        ),
      },
    ];
  });
  for (const mutation of triggerMutations) {
    const database = openFixture();
    try {
      const original = database.prepare(
        "SELECT sql FROM sqlite_schema WHERE type = 'trigger' AND name = ?",
      ).get(mutation.name)!.sql;
      assert.equal(typeof original, "string");
      database.exec(`DROP TRIGGER ${mutation.name}`);
      database.exec(mutation.mutate(original as string));
      expectFailure(() => assertRotateAuthoritySchemaV12(database), /schema|trigger|mismatch/i);
    } finally {
      database.close();
    }
  }
});

test("exact assertion rejects each independent corruption of the final rotate claim DDL", () => {
  const mutations = [
    {
      name: "missing ownership column",
      mutate: (sql: string) => sql.replaceAll(
        "rotate_immutable_child_digest",
        "rotate_immutable_child_digest_bad",
      ),
    },
    {
      name: "missing all-null mirror term",
      mutate: (sql: string) => sql.replace(
        "AND rotate_immutable_child_digest IS NULL)",
        "AND 1)",
      ),
    },
    {
      name: "missing all-non-null mirror term",
      mutate: (sql: string) => sql.replace(
        /AND rotate_immutable_child_digest IS NOT NULL\s+AND rotate_step_ordinal = 1/,
        "AND rotate_step_ordinal = 1",
      ),
    },
    {
      name: "missing self-id term",
      mutate: (sql: string) => sql.replace(
        "AND rotate_child_authority_id = claim_id",
        "AND 1",
      ),
    },
    {
      name: "13-column FK mapping drift",
      mutate: (sql: string) => sql.replace(
        `rotate_creator_executor_epoch, rotate_creator_deployment_epoch,
      rotate_immutable_child_digest
    ) REFERENCES fleet_rotate_child_ref`,
        `rotate_creator_deployment_epoch, rotate_creator_executor_epoch,
      rotate_immutable_child_digest
    ) REFERENCES fleet_rotate_child_ref`,
      ),
    },
  ] as const;

  for (const mutation of mutations) {
    const directory = mkdtempSync(join(tmpdir(), "rotate-claim-ddl-"));
    const databasePath = join(directory, "authority.sqlite");
    try {
      const installed = openFixture({ path: databasePath });
      let originalSql: string;
      try {
        const row = installed.prepare(
          `SELECT sql FROM sqlite_schema
           WHERE type = 'table' AND name = 'fleet_scope_command_claim'`,
        ).get() as { sql: string };
        originalSql = row.sql;
      } finally {
        installed.close();
      }

      const corruptedSql = mutation.mutate(originalSql);
      assert.notEqual(corruptedSql, originalSql, mutation.name);
      const mutator = new DatabaseSync(databasePath, {
        allowExtension: false,
        enableDoubleQuotedStringLiterals: false,
      });
      try {
        mutator.enableDefensive(false);
        const schemaVersion = mutator.prepare("PRAGMA schema_version").get()!
          .schema_version as number;
        mutator.exec("PRAGMA writable_schema = ON");
        mutator.prepare(
          `UPDATE sqlite_schema SET sql = ?
           WHERE type = 'table' AND name = 'fleet_scope_command_claim'`,
        ).run(corruptedSql);
        mutator.exec("PRAGMA writable_schema = OFF");
        mutator.exec(`PRAGMA schema_version = ${schemaVersion + 1}`);
      } finally {
        mutator.close();
      }

      const checker = new DatabaseSync(databasePath, {
        allowExtension: false,
        enableDoubleQuotedStringLiterals: false,
      });
      try {
        checker.exec("PRAGMA foreign_keys = 1; PRAGMA recursive_triggers = 1;");
        expectFailure(
          () => assertRotateAuthoritySchemaV12(checker),
          /schema|mismatch|incompatible|malformed|foreign key/i,
        );
      } finally {
        checker.close();
      }
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  }
});

test("child ref creation time is non-null and every retained ref is immutable", () => {
  const database = openFixture();
  const seed = operationSeed(170);
  const child: ChildShape = {
    table: "route_retirements",
    idColumn: "retirement_id",
    childKind: "RETIREMENT",
    id: uuid(170_002),
    ordinal: 2,
  };
  try {
    insertBaseRotateGraph(database, seed);
    database.exec("BEGIN IMMEDIATE");
    insertSharedConcrete(database, seed, child);
    expectFailure(
      () => database.prepare(INSERT_CHILD_REF_SQL).run(childRefParams(seed, {
        ordinal: child.ordinal,
        childKind: child.childKind,
        childId: child.id,
        lifecycleRefId: null,
        childDigest: HEX_C,
        createdAtMs: null,
      })),
      /NOT NULL constraint failed/i,
    );
    if (database.isTransaction) database.exec("ROLLBACK");

    insertChildGraph(database, seed, child);
    expectFailure(
      () => database.prepare(
        `UPDATE fleet_rotate_child_ref SET created_at_ms = created_at_ms
         WHERE operation_id = ? AND step_ordinal = 2`,
      ).run(seed.operationId),
      /rotate child ref is immutable/i,
    );
    expectFailure(
      () => database.prepare(
        `DELETE FROM fleet_rotate_child_ref
         WHERE operation_id = ? AND step_ordinal = 2`,
      ).run(seed.operationId),
      /rotate child ref is retained/i,
    );
  } finally {
    database.close();
  }
});

test("all frozen trigger names and owned object names are unique", () => {
  assert.equal(
    new Set(ROTATE_AUTHORITY_SCHEMA_V12_OBJECT_NAMES).size,
    ROTATE_AUTHORITY_SCHEMA_V12_OBJECT_NAMES.length,
  );
  const sharedNames = SHARED_TABLES.flatMap((table) => [
    `${table.table}_rotate_ownership_immutable`,
    `${table.table}_rotate_owned_retained`,
  ]);
  for (const name of sharedNames) {
    assert.ok(ROTATE_AUTHORITY_SCHEMA_V12_OBJECT_NAMES.includes(name), name);
  }
});

const INSERT_SCOPE_CLAIM_RECOVERY_SQL = `
  INSERT INTO fleet_scope_claim_recovery(
    recovery_operation_id, scope_claim_id, expected_claim_epoch,
    expected_kind, expected_claim_shape, expected_command_id,
    expected_request_digest, expected_accepted_scope_state,
    expected_accepted_scope_epoch, expected_accepted_batch_id,
    expected_no_lifecycle_child_mode, expected_owner_epoch,
    expected_owner_deployment_epoch, expected_lease_owner_id,
    expected_lease_verifier, expected_lease_deadline_at_ms,
    action, service_principal_id, trace_id, reason,
    claimed_owner_epoch, claimed_owner_deployment_epoch,
    claimed_lease_owner_id, claimed_lease_verifier,
    claimed_lease_deadline_at_ms, immutable_input_digest,
    state, outcome, created_at_ms, completed_at_ms
  ) VALUES (
    :recovery_operation_id, :scope_claim_id, :expected_claim_epoch,
    :expected_kind, :expected_claim_shape, :expected_command_id,
    :expected_request_digest, :expected_accepted_scope_state,
    :expected_accepted_scope_epoch, :expected_accepted_batch_id,
    :expected_no_lifecycle_child_mode, :expected_owner_epoch,
    :expected_owner_deployment_epoch, :expected_lease_owner_id,
    :expected_lease_verifier, :expected_lease_deadline_at_ms,
    :action, 'scope-recovery-controller', :trace_id, 'scope recovery test',
    :claimed_owner_epoch, :claimed_owner_deployment_epoch,
    :claimed_lease_owner_id, :claimed_lease_verifier,
    :claimed_lease_deadline_at_ms, :immutable_input_digest,
    :state, :outcome, 200, :completed_at_ms
  )
`;

type RecoverableNoChildShape = "UP_ACTIVE_ENSURE" | "DOWN_ACTIVE_WAIT";

function insertRecoverableNoChildClaim(
  database: DatabaseSync,
  value: number,
  shape: RecoverableNoChildShape,
  options: Readonly<{
    ownerDeploymentEpoch?: number;
    leaseDeadlineAtMs?: number;
  }> = {},
): string {
  const scopeId = (1_000_000 + value).toString(16).padStart(32, "0");
  const claimId = uuid(1_100_000 + value);
  const commandId = uuid(1_200_000 + value);
  const batchId = uuid(1_300_000 + value);
  const kind = shape === "UP_ACTIVE_ENSURE" ? "UP" : "DOWN";
  const noChildMode = shape === "UP_ACTIVE_ENSURE"
    ? "ACTIVE_ENSURE"
    : "WAITING_FOR_MUTATIONS";
  const ownerDeploymentEpoch = options.ownerDeploymentEpoch ?? 1;
  database.prepare(
    `INSERT INTO route_scopes(
       scope_id, epoch, state, current_batch_id, next_command_claim_epoch, updated_at_ms
     ) VALUES (?, 1, 'ACTIVE', ?, 2, 10)`,
  ).run(scopeId, batchId);
  database.prepare(
    `INSERT INTO fleet_scope_command_claim(
       claim_id, scope_id, claim_epoch, kind, claim_shape, command_id,
       immutable_request_digest, accepted_scope_state, accepted_scope_epoch,
       accepted_batch_id, no_lifecycle_child_mode, initial_child_ordinal,
       initial_child_kind, initial_child_authority_id,
       rotate_operation_id, rotate_step_ordinal, rotate_scope_claim_id,
       rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind,
       rotate_scope_claim_shape, rotate_immutable_request_digest,
       rotate_child_kind, rotate_child_authority_id,
       rotate_creator_executor_epoch, rotate_creator_deployment_epoch,
       rotate_immutable_child_digest, created_deployment_epoch,
       owner_epoch, owner_deployment_epoch,
       close_turn_admission, close_non_lifecycle_admin_admission,
       lease_owner_id, lease_verifier, lease_deadline_at_ms,
       state, release_reason, created_at_ms, released_at_ms
     ) VALUES (
       ?, ?, 1, ?, ?, ?,
       ?, 'ACTIVE', 1,
       ?, ?, NULL, NULL, NULL,
       NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL,
       ?, 1, ?, 1, 1,
       'scope-owner', ?, ?, 'RUNNING', NULL, 100, NULL
     )`,
  ).run(
    claimId,
    scopeId,
    kind,
    shape,
    commandId,
    value.toString(16).slice(-1).repeat(64),
    batchId,
    noChildMode,
    ownerDeploymentEpoch,
    ownerDeploymentEpoch,
    Buffer.alloc(32, 0x50 + (value % 16)),
    options.leaseDeadlineAtMs ?? 0,
  );
  return claimId;
}

function scopeRecoveryParams(
  database: DatabaseSync,
  claimId: string,
  recoveryOperationId: string,
  action: "RESUME" | "RELEASE_EXPIRED_NO_EFFECT",
  overrides: Record<string, string | number | Buffer | null> = {},
): Record<string, string | number | Buffer | null> {
  const claim = database.prepare(
    `SELECT claim_id, claim_epoch, kind, claim_shape, command_id,
            immutable_request_digest, accepted_scope_state, accepted_scope_epoch,
            accepted_batch_id, no_lifecycle_child_mode, owner_epoch,
            owner_deployment_epoch, lease_owner_id, lease_verifier,
            lease_deadline_at_ms
     FROM fleet_scope_command_claim WHERE claim_id = ?`,
  ).get(claimId) as Record<string, string | number | null | Uint8Array>;
  const deploymentEpoch = database.prepare(
    "SELECT deployment_epoch FROM platform_authority_state WHERE singleton = 1",
  ).get()!.deployment_epoch as number;
  const resume = action === "RESUME";
  return {
    recovery_operation_id: recoveryOperationId,
    scope_claim_id: claim.claim_id as string,
    expected_claim_epoch: claim.claim_epoch as number,
    expected_kind: claim.kind as string,
    expected_claim_shape: claim.claim_shape as string,
    expected_command_id: claim.command_id as string,
    expected_request_digest: claim.immutable_request_digest as string,
    expected_accepted_scope_state: claim.accepted_scope_state as string,
    expected_accepted_scope_epoch: claim.accepted_scope_epoch as number,
    expected_accepted_batch_id: claim.accepted_batch_id as string | null,
    expected_no_lifecycle_child_mode: claim.no_lifecycle_child_mode as string | null,
    expected_owner_epoch: claim.owner_epoch as number,
    expected_owner_deployment_epoch: claim.owner_deployment_epoch as number,
    expected_lease_owner_id: claim.lease_owner_id as string,
    expected_lease_verifier: Buffer.from(claim.lease_verifier as Uint8Array),
    expected_lease_deadline_at_ms: claim.lease_deadline_at_ms as number,
    action,
    trace_id: `trace-${recoveryOperationId}`,
    claimed_owner_epoch: resume ? (claim.owner_epoch as number) + 1 : null,
    claimed_owner_deployment_epoch: resume ? deploymentEpoch : null,
    claimed_lease_owner_id: resume ? "recovered-scope-owner" : null,
    claimed_lease_verifier: resume ? Buffer.alloc(32, 0x6a) : null,
    claimed_lease_deadline_at_ms: resume ? Date.now() + 120_000 : null,
    immutable_input_digest: HEX_C,
    state: resume ? "CLAIMED" : "COMPLETED",
    outcome: resume ? null : "RELEASED_NO_EFFECT",
    completed_at_ms: resume ? null : 300,
    ...overrides,
  };
}

function installFullRecovery(database: DatabaseSync): void {
  installScopeClaimRecoveryAuthoritySchemaV12(database);
  assertScopeClaimRecoveryAuthoritySchemaV12(database);
}

test("scope-claim recovery owns exactly one table and eight frozen triggers", () => {
  assert.equal(SCOPE_CLAIM_RECOVERY_AUTHORITY_SCHEMA_V12_OBJECT_NAMES.length, 9);
  assert.equal(
    new Set(SCOPE_CLAIM_RECOVERY_AUTHORITY_SCHEMA_V12_OBJECT_NAMES).size,
    9,
  );
  assert.deepEqual(
    SCOPE_CLAIM_RECOVERY_AUTHORITY_SCHEMA_V12_OBJECT_NAMES,
    [
      "fleet_scope_claim_recovery",
      "fleet_scope_claim_recovery_snapshot_exact",
      "fleet_scope_claim_recovery_initial_state",
      "fleet_scope_claim_recovery_resume_cas",
      "fleet_scope_claim_recovery_release_cas",
      "fleet_scope_claim_recovery_transition",
      "fleet_scope_claim_recovery_retained",
      "fleet_scope_claim_recovery_owner_reverse_guard",
      "fleet_scope_claim_recovery_release_reverse_guard",
    ],
  );
});

test("full composition is fixed and cannot be mistaken for standalone or rotate-only authority", () => {
  const database = openFixture();
  try {
    assertRotateAuthoritySchemaV12(database);
    installFullRecovery(database);
    expectFailure(
      () => assertScopeCommandAuthoritySchemaV12(database),
      /unexpected owned auxiliary objects/i,
    );
    expectFailure(
      () => assertScopeCommandAuthoritySchemaV12(database, "rotate"),
      /unexpected owned auxiliary objects/i,
    );
    expectFailure(
      () => assertRotateAuthoritySchemaV12(database),
      /unexpected owned auxiliary objects/i,
    );
    assertScopeCommandAuthoritySchemaV12(database, "full");
    assertRotateAuthoritySchemaV12(database, "full");
    assertNoForeignKeyViolations(database);
    database.exec("PRAGMA query_only = 1");
    assertScopeClaimRecoveryAuthoritySchemaV12(database);
  } finally {
    database.close();
  }
});

test("expired and deployment-stale scope claims can be resumed by exact retained recovery", () => {
  for (const [index, deploymentStale] of [false, true].entries()) {
    const database = openFixture({ deploymentEpoch: deploymentStale ? 2 : 1 });
    try {
      installFullRecovery(database);
      const claimId = insertRecoverableNoChildClaim(
        database,
        10 + index,
        index === 0 ? "UP_ACTIVE_ENSURE" : "DOWN_ACTIVE_WAIT",
        {
          ownerDeploymentEpoch: 1,
          leaseDeadlineAtMs: deploymentStale ? Date.now() + 120_000 : 0,
        },
      );
      const recoveryId = uuid(1_400_000 + index);
      database.prepare(INSERT_SCOPE_CLAIM_RECOVERY_SQL).run(
        scopeRecoveryParams(database, claimId, recoveryId, "RESUME"),
      );
      const claim = database.prepare(
        `SELECT owner_epoch, owner_deployment_epoch, lease_owner_id,
                lease_verifier, lease_deadline_at_ms
         FROM fleet_scope_command_claim WHERE claim_id = ?`,
      ).get(claimId) as Record<string, string | number | Uint8Array>;
      assert.equal(claim.owner_epoch, 2);
      assert.equal(claim.owner_deployment_epoch, deploymentStale ? 2 : 1);
      assert.equal(claim.lease_owner_id, "recovered-scope-owner");
      assert.deepEqual(Buffer.from(claim.lease_verifier as Uint8Array), Buffer.alloc(32, 0x6a));
      assert.ok((claim.lease_deadline_at_ms as number) > Date.now());
      const terminalState = index === 0 ? "COMPLETED" : "SUPERSEDED";
      database.prepare(
        `UPDATE fleet_scope_claim_recovery
         SET state = ?, outcome = ?, completed_at_ms = 400
         WHERE recovery_operation_id = ?`,
      ).run(terminalState, index === 0 ? "RESUMED" : null, recoveryId);
      assert.equal(
        database.prepare(
          "SELECT state FROM fleet_scope_claim_recovery WHERE recovery_operation_id = ?",
        ).get(recoveryId)!.state,
        terminalState,
      );
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }
});

test("all four frozen UP/DOWN claim shapes admit only their exact RESUME matrix", () => {
  const database = openFixture();
  try {
    installFullRecovery(database);
    const batch: ChildShape = {
      table: "route_batches",
      idColumn: "batch_id",
      childKind: "STARTUP_BATCH",
      id: uuid(1_450_001),
      ordinal: 1,
      lifecycle: "STARTUP_BATCH",
    };
    const drain: ChildShape = {
      table: "scope_drains",
      idColumn: "drain_id",
      childKind: "DRAIN",
      id: uuid(1_450_002),
      ordinal: 1,
      lifecycle: "DRAIN",
    };
    insertOrdinarySharedRow(database, batch, 1);
    insertOrdinarySharedRow(database, drain, 2);
    const claimIds = [
      uuid(910_001),
      insertRecoverableNoChildClaim(database, 450, "UP_ACTIVE_ENSURE"),
      uuid(910_002),
      insertRecoverableNoChildClaim(database, 451, "DOWN_ACTIVE_WAIT"),
    ] as const;
    const expectedShapes = [
      "UP_FROM_IDLE",
      "UP_ACTIVE_ENSURE",
      "DOWN_ACTIVE_DRAIN",
      "DOWN_ACTIVE_WAIT",
    ] as const;
    for (const [index, claimId] of claimIds.entries()) {
      if (index === 0 || index === 2) {
        expectFailure(
          () => database.prepare(INSERT_SCOPE_CLAIM_RECOVERY_SQL).run(
            scopeRecoveryParams(
              database,
              claimId,
              uuid(1_450_900 + index),
              "RELEASE_EXPIRED_NO_EFFECT",
            ),
          ),
          /CHECK constraint failed/i,
        );
      }
      database.prepare(INSERT_SCOPE_CLAIM_RECOVERY_SQL).run(
        scopeRecoveryParams(
          database,
          claimId,
          uuid(1_451_000 + index),
          "RESUME",
        ),
      );
      const row = database.prepare(
        `SELECT expected_claim_shape, state
         FROM fleet_scope_claim_recovery WHERE scope_claim_id = ?`,
      ).get(claimId)!;
      assert.deepEqual(
        { ...row },
        { expected_claim_shape: expectedShapes[index], state: "CLAIMED" },
      );
    }
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("recovery snapshot and lease mismatches fail closed and rollback cleanly", () => {
  const cases: readonly Record<string, string | number | Buffer | null>[] = [
    { expected_claim_epoch: 2 },
    { expected_owner_epoch: 2 },
    { expected_owner_deployment_epoch: 2 },
    { expected_claim_shape: "DOWN_ACTIVE_WAIT" },
    { expected_command_id: uuid(1_409_001) },
    { expected_request_digest: HEX_B },
    { expected_accepted_scope_state: "IDLE" },
    { expected_accepted_scope_epoch: 2 },
    { expected_accepted_batch_id: uuid(1_409_002) },
    { expected_no_lifecycle_child_mode: "WAITING_FOR_MUTATIONS" },
    { expected_lease_owner_id: "wrong-owner" },
    { expected_lease_verifier: Buffer.alloc(32, 0x7f) },
    { expected_lease_verifier: "a".repeat(32) },
    { expected_lease_deadline_at_ms: 1 },
    { claimed_owner_epoch: 1 },
    { claimed_owner_epoch: null },
    { claimed_owner_deployment_epoch: null },
    { claimed_owner_deployment_epoch: 2 },
    { claimed_lease_owner_id: null },
    { claimed_lease_verifier: null },
    { claimed_lease_verifier: Buffer.alloc(31) },
    { claimed_lease_deadline_at_ms: null },
    { claimed_lease_deadline_at_ms: 0 },
    { state: "COMPLETED", outcome: "RESUMED", completed_at_ms: 300 },
    { expected_kind: "DOWN" },
  ];
  for (const [index, overrides] of cases.entries()) {
    const database = openFixture();
    try {
      installFullRecovery(database);
      const claimId = insertRecoverableNoChildClaim(
        database,
        100 + index,
        "UP_ACTIVE_ENSURE",
      );
      const before = { ...database.prepare(
        "SELECT * FROM fleet_scope_command_claim WHERE claim_id = ?",
      ).get(claimId)! };
      expectFailure(
        () => database.prepare(INSERT_SCOPE_CLAIM_RECOVERY_SQL).run(
          scopeRecoveryParams(
            database,
            claimId,
            uuid(1_410_000 + index),
            "RESUME",
            overrides,
          ),
        ),
        /snapshot mismatch|CHECK constraint failed|cannot store TEXT value in BLOB column|illegal scope claim recovery initial state|resume CAS lost/i,
      );
      assert.equal(
        database.prepare("SELECT count(*) AS count FROM fleet_scope_claim_recovery").get()!.count,
        0,
      );
      assert.deepEqual(
        { ...database.prepare(
          "SELECT * FROM fleet_scope_command_claim WHERE claim_id = ?",
        ).get(claimId)! },
        before,
      );
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }
});

test("recovery initial action-state-outcome-owner-lease-time matrix is exhaustive", () => {
  const actions = ["RESUME", "RELEASE_EXPIRED_NO_EFFECT"] as const;
  const states = ["CLAIMED", "COMPLETED", "SUPERSEDED"] as const;
  const outcomes = [null, "RESUMED", "RELEASED_NO_EFFECT"] as const;
  const presence = [false, true] as const;
  let sequence = 0;
  let accepted = 0;

  for (const action of actions) {
    for (const state of states) {
      for (const outcome of outcomes) {
        for (const ownerPresent of presence) {
          for (const leasePresent of presence) {
            for (const completedPresent of presence) {
              const database = openFixture();
              try {
                installFullRecovery(database);
                const value = 2_000 + sequence;
                const claimId = insertRecoverableNoChildClaim(
                  database,
                  value,
                  "UP_ACTIVE_ENSURE",
                );
                const recoveryId = uuid(1_600_000 + sequence);
                const before = { ...database.prepare(
                  "SELECT * FROM fleet_scope_command_claim WHERE claim_id = ?",
                ).get(claimId)! };
                const params = scopeRecoveryParams(
                  database,
                  claimId,
                  recoveryId,
                  action,
                  {
                    state,
                    outcome,
                    completed_at_ms: completedPresent ? 300 : null,
                    claimed_owner_epoch: ownerPresent ? 2 : null,
                    claimed_owner_deployment_epoch: ownerPresent ? 1 : null,
                    claimed_lease_owner_id: leasePresent ? "matrix-owner" : null,
                    claimed_lease_verifier: leasePresent ? Buffer.alloc(32, 0x6c) : null,
                    claimed_lease_deadline_at_ms: leasePresent ? Date.now() + 120_000 : null,
                  },
                );
                const legal = action === "RESUME"
                  ? state === "CLAIMED" && outcome === null && ownerPresent &&
                    leasePresent && !completedPresent
                  : state === "COMPLETED" && outcome === "RELEASED_NO_EFFECT" &&
                    !ownerPresent && !leasePresent && completedPresent;
                if (legal) {
                  database.prepare(INSERT_SCOPE_CLAIM_RECOVERY_SQL).run(params);
                  accepted += 1;
                  assert.equal(
                    database.prepare(
                      "SELECT count(*) AS count FROM fleet_scope_claim_recovery",
                    ).get()!.count,
                    1,
                  );
                } else {
                  expectFailure(
                    () => database.prepare(INSERT_SCOPE_CLAIM_RECOVERY_SQL).run(params),
                    /CHECK constraint failed|illegal scope claim recovery initial state|resume CAS lost|no-effect release CAS lost|scope claim release lacks recovery/i,
                  );
                  assert.equal(
                    database.prepare(
                      "SELECT count(*) AS count FROM fleet_scope_claim_recovery",
                    ).get()!.count,
                    0,
                  );
                  assert.deepEqual(
                    { ...database.prepare(
                      "SELECT * FROM fleet_scope_command_claim WHERE claim_id = ?",
                    ).get(claimId)! },
                    before,
                  );
                }
                assertNoForeignKeyViolations(database);
              } finally {
                database.close();
              }
              sequence += 1;
            }
          }
        }
      }
    }
  }
  assert.equal(sequence, 144);
  assert.equal(accepted, 2);
});

test("expired no-effect release requires exact scope, no lifecycle child and no claim-owned Admin", () => {
  const blocked = openFixture();
  try {
    installFullRecovery(blocked);
    const claimId = insertRecoverableNoChildClaim(blocked, 200, "DOWN_ACTIVE_WAIT");
    blocked.prepare(
      `INSERT INTO mutations(mutation_id, kind, scope_claim_id, scope_claim_epoch)
       VALUES ('ordinary-turn', 'TURN', NULL, NULL),
              ('ordinary-admin', 'ADMIN', NULL, NULL),
              ('claim-admin', 'ADMIN', ?, 1)`,
    ).run(claimId);
    expectFailure(
      () => blocked.prepare(INSERT_SCOPE_CLAIM_RECOVERY_SQL).run(
        scopeRecoveryParams(blocked, claimId, uuid(1_420_000), "RELEASE_EXPIRED_NO_EFFECT"),
      ),
      /scope claim no-effect release CAS lost/i,
    );
    assert.equal(
      blocked.prepare("SELECT state FROM fleet_scope_command_claim WHERE claim_id = ?")
        .get(claimId)!.state,
      "RUNNING",
    );
    assert.equal(
      blocked.prepare("SELECT count(*) AS count FROM fleet_scope_claim_recovery").get()!.count,
      0,
    );
    assertNoForeignKeyViolations(blocked);
  } finally {
    blocked.close();
  }

  const allowed = openFixture();
  try {
    installFullRecovery(allowed);
    const claimId = insertRecoverableNoChildClaim(allowed, 202, "DOWN_ACTIVE_WAIT");
    allowed.prepare(
      `INSERT INTO mutations(mutation_id, kind, scope_claim_id, scope_claim_epoch)
       VALUES ('ordinary-turn', 'TURN', NULL, NULL),
              ('ordinary-admin', 'ADMIN', NULL, NULL)`,
    ).run();
    allowed.prepare(INSERT_SCOPE_CLAIM_RECOVERY_SQL).run(
      scopeRecoveryParams(allowed, claimId, uuid(1_420_001), "RELEASE_EXPIRED_NO_EFFECT"),
    );
    assert.deepEqual(
      { ...allowed.prepare(
        `SELECT state, release_reason, released_at_ms
         FROM fleet_scope_command_claim WHERE claim_id = ?`,
      ).get(claimId)! },
      { state: "RELEASED", release_reason: "EXPIRED_NO_EFFECT", released_at_ms: 300 },
    );
    assertNoForeignKeyViolations(allowed);
  } finally {
    allowed.close();
  }

  const lifecycleBlocked = openFixture();
  try {
    installFullRecovery(lifecycleBlocked);
    const claimId = insertRecoverableNoChildClaim(
      lifecycleBlocked,
      203,
      "DOWN_ACTIVE_WAIT",
    );
    const claim = lifecycleBlocked.prepare(
      `SELECT scope_id, claim_epoch, kind, claim_shape
       FROM fleet_scope_command_claim WHERE claim_id = ?`,
    ).get(claimId) as {
      readonly scope_id: string;
      readonly claim_epoch: number;
      readonly kind: string;
      readonly claim_shape: string;
    };
    const drainId = uuid(1_320_203);
    lifecycleBlocked.exec("BEGIN IMMEDIATE");
    try {
      lifecycleBlocked.prepare(
        `INSERT INTO scope_drains(
           drain_id, scope_id, scope_claim_id, scope_claim_epoch,
           scope_claim_kind, scope_claim_shape, scope_claim_child_ordinal,
           scope_claim_child_kind, state
         ) VALUES (?, ?, ?, ?, ?, ?, 1, 'DRAIN', 'DRAINING')`,
      ).run(
        drainId,
        claim.scope_id,
        claimId,
        claim.claim_epoch,
        claim.kind,
        claim.claim_shape,
      );
      lifecycleBlocked.prepare(
        `INSERT INTO fleet_scope_lifecycle_child_ref(
           scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
           scope_claim_shape, child_ordinal, child_kind, child_authority_id,
           rotate_operation_id, batch_id, drain_id, created_at_ms
         ) VALUES (?, ?, ?, ?, ?, 1, 'DRAIN', ?, NULL, NULL, ?, 200)`,
      ).run(
        claimId,
        claim.claim_epoch,
        claim.scope_id,
        claim.kind,
        claim.claim_shape,
        drainId,
        drainId,
      );
      lifecycleBlocked.exec("COMMIT");
    } catch (error) {
      if (lifecycleBlocked.isTransaction) lifecycleBlocked.exec("ROLLBACK");
      throw error;
    }
    expectFailure(
      () => lifecycleBlocked.prepare(INSERT_SCOPE_CLAIM_RECOVERY_SQL).run(
        scopeRecoveryParams(
          lifecycleBlocked,
          claimId,
          uuid(1_420_003),
          "RELEASE_EXPIRED_NO_EFFECT",
        ),
      ),
      /scope claim no-effect release CAS lost/i,
    );
    assert.equal(
      lifecycleBlocked.prepare(
        "SELECT count(*) AS count FROM fleet_scope_claim_recovery",
      ).get()!.count,
      0,
    );
    assertNoForeignKeyViolations(lifecycleBlocked);
  } finally {
    lifecycleBlocked.close();
  }

  const changedScope = openFixture();
  try {
    installFullRecovery(changedScope);
    const claimId = insertRecoverableNoChildClaim(changedScope, 201, "UP_ACTIVE_ENSURE");
    changedScope.prepare(
      `UPDATE route_scopes SET epoch = epoch + 1 WHERE scope_id = (
         SELECT scope_id FROM fleet_scope_command_claim WHERE claim_id = ?
       )`,
    ).run(claimId);
    expectFailure(
      () => changedScope.prepare(INSERT_SCOPE_CLAIM_RECOVERY_SQL).run(
        scopeRecoveryParams(changedScope, claimId, uuid(1_420_002), "RELEASE_EXPIRED_NO_EFFECT"),
      ),
      /scope claim no-effect release CAS lost/i,
    );
  } finally {
    changedScope.close();
  }
});

test("owner and expired-release reverse guards require recovery while monotonic renewal stays legal", () => {
  const database = openFixture();
  try {
    installFullRecovery(database);
    const claimId = insertRecoverableNoChildClaim(database, 300, "UP_ACTIVE_ENSURE");
    expectFailure(
      () => database.prepare(
        `UPDATE fleet_scope_command_claim
         SET owner_epoch = owner_epoch + 1, lease_verifier = ?
         WHERE claim_id = ?`,
      ).run(Buffer.alloc(32, 0x6b), claimId),
      /scope claim owner transition lacks recovery/i,
    );
    database.prepare(
      `UPDATE fleet_scope_command_claim
       SET lease_deadline_at_ms = lease_deadline_at_ms + 1 WHERE claim_id = ?`,
    ).run(claimId);
    assert.equal(
      database.prepare(
        "SELECT lease_deadline_at_ms FROM fleet_scope_command_claim WHERE claim_id = ?",
      ).get(claimId)!.lease_deadline_at_ms,
      1,
    );
    expectFailure(
      () => database.prepare(
        `UPDATE fleet_scope_command_claim
         SET state = 'RELEASED', release_reason = 'EXPIRED_NO_EFFECT', released_at_ms = 300
         WHERE claim_id = ?`,
      ).run(claimId),
      /scope claim release lacks recovery/i,
    );
  } finally {
    database.close();
  }
});

test("full cross-recovery guard preserves rotate recovery dual-owner CAS", () => {
  const database = openFixture();
  const seed = operationSeed(1_500);
  try {
    installFullRecovery(database);
    insertBaseRotateGraph(database, seed);
    database.prepare(INSERT_RECOVERY_SQL).run(recoveryParams(seed));
    assert.equal(
      database.prepare(
        "SELECT executor_epoch FROM fleet_rotate_operation WHERE operation_id = ?",
      ).get(seed.operationId)!.executor_epoch,
      2,
    );
    assert.equal(
      database.prepare(
        "SELECT owner_epoch FROM fleet_scope_command_claim WHERE claim_id = ?",
      ).get(seed.claimId)!.owner_epoch,
      2,
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("scope recovery rows are immutable, retained and replacement-safe", () => {
  const database = openFixture();
  try {
    installFullRecovery(database);
    const claimId = insertRecoverableNoChildClaim(database, 400, "UP_ACTIVE_ENSURE");
    const recoveryId = uuid(1_430_000);
    database.prepare(INSERT_SCOPE_CLAIM_RECOVERY_SQL).run(
      scopeRecoveryParams(database, claimId, recoveryId, "RESUME"),
    );
    expectFailure(
      () => database.prepare(
        `UPDATE fleet_scope_claim_recovery SET reason = 'changed'
         WHERE recovery_operation_id = ?`,
      ).run(recoveryId),
      /illegal scope claim recovery transition/i,
    );
    expectFailure(
      () => database.prepare(
        "DELETE FROM fleet_scope_claim_recovery WHERE recovery_operation_id = ?",
      ).run(recoveryId),
      /scope claim recovery is retained/i,
    );
    for (const prefix of ["REPLACE", "INSERT OR REPLACE"] as const) {
      expectFailurePreservingRows(
        database,
        "fleet_scope_claim_recovery",
        "recovery_operation_id",
        recoveryId,
        () => database.prepare(
          INSERT_SCOPE_CLAIM_RECOVERY_SQL.replace("INSERT INTO", `${prefix} INTO`),
        ).run(scopeRecoveryParams(database, claimId, recoveryId, "RESUME")),
        /scope claim recovery is retained/i,
      );
    }
    expectFailurePreservingRows(
      database,
      "fleet_scope_claim_recovery",
      "recovery_operation_id",
      recoveryId,
      () => database.prepare(
        `UPDATE OR REPLACE fleet_scope_claim_recovery
         SET reason = reason || '-changed' WHERE recovery_operation_id = ?`,
      ).run(recoveryId),
      /illegal scope claim recovery transition/i,
    );
    expectFailurePreservingRows(
      database,
      "fleet_scope_claim_recovery",
      "recovery_operation_id",
      recoveryId,
      () => database.prepare(
        `${INSERT_SCOPE_CLAIM_RECOVERY_SQL}
         ON CONFLICT(recovery_operation_id)
         DO UPDATE SET reason = excluded.reason`,
      ).run(scopeRecoveryParams(database, claimId, recoveryId, "RESUME")),
      /illegal scope claim recovery transition/i,
    );
    assert.equal(
      database.prepare("SELECT count(*) AS count FROM fleet_scope_claim_recovery").get()!.count,
      1,
    );
  } finally {
    database.close();
  }
});

test("scope recovery exact closure rejects TEMP and persistent auxiliary drift", () => {
  const tempShadow = openFixture();
  try {
    installFullRecovery(tempShadow);
    tempShadow.exec("CREATE TEMP TABLE FLEET_SCOPE_CLAIM_RECOVERY(value TEXT)");
    expectFailure(
      () => assertScopeClaimRecoveryAuthoritySchemaV12(tempShadow),
      /rejects TEMP objects/i,
    );
  } finally {
    tempShadow.close();
  }

  const tempTrigger = openFixture();
  try {
    installFullRecovery(tempTrigger);
    tempTrigger.exec(`
      CREATE TEMP TRIGGER temp_scope_recovery_probe
      AFTER INSERT ON main.fleet_scope_claim_recovery BEGIN SELECT 1; END;
    `);
    expectFailure(
      () => assertScopeClaimRecoveryAuthoritySchemaV12(tempTrigger),
      /rejects TEMP objects/i,
    );
  } finally {
    tempTrigger.close();
  }

  const auxiliary = openFixture();
  try {
    installFullRecovery(auxiliary);
    auxiliary.exec(`
      CREATE TRIGGER unknown_scope_recovery_probe
      AFTER INSERT ON FLEET_SCOPE_CLAIM_RECOVERY BEGIN SELECT 1; END;
    `);
    expectFailure(
      () => assertScopeClaimRecoveryAuthoritySchemaV12(auxiliary),
      /unexpected owned auxiliary objects/i,
    );
  } finally {
    auxiliary.close();
  }
});

test("scope recovery exact closure rejects missing and rewritten owned triggers", () => {
  const missing = openFixture();
  try {
    installFullRecovery(missing);
    missing.exec("DROP TRIGGER fleet_scope_claim_recovery_snapshot_exact");
    expectFailure(
      () => assertScopeClaimRecoveryAuthoritySchemaV12(missing),
      /objects are missing/i,
    );
  } finally {
    missing.close();
  }

  const rewritten = openFixture();
  try {
    installFullRecovery(rewritten);
    rewritten.exec(`
      DROP TRIGGER fleet_scope_claim_recovery_initial_state;
      CREATE TRIGGER fleet_scope_claim_recovery_initial_state
      BEFORE INSERT ON fleet_scope_claim_recovery BEGIN SELECT 1; END;
    `);
    expectFailure(
      () => assertScopeClaimRecoveryAuthoritySchemaV12(rewritten),
      /object mismatch: fleet_scope_claim_recovery_initial_state/i,
    );
  } finally {
    rewritten.close();
  }
});

test("scope recovery installation requires exact rotate, rolls back partial work, and writes no marker", () => {
  const missingRotate = openFixture({ install: false });
  try {
    expectFailure(
      () => installScopeClaimRecoveryAuthoritySchemaV12(missingRotate),
      /rotate authority|objects are missing|parent table is missing|incompatible/i,
    );
    assert.equal(
      missingRotate.prepare(
        "SELECT count(*) AS count FROM sqlite_schema WHERE name = 'fleet_scope_claim_recovery'",
      ).get()!.count,
      0,
    );
  } finally {
    missingRotate.close();
  }

  const rollback = openFixture();
  try {
    rollback.exec(`
      CREATE TRIGGER fleet_scope_claim_recovery_transition
      AFTER INSERT ON mutations BEGIN SELECT 1; END;
    `);
    expectFailure(
      () => installScopeClaimRecoveryAuthoritySchemaV12(rollback),
      /already exists/i,
    );
    const remaining = rollback.prepare(
      `SELECT name FROM sqlite_schema
       WHERE name LIKE 'fleet_scope_claim_recovery_%'
          OR name = 'fleet_scope_claim_recovery'
       ORDER BY name`,
    ).all().map((row) => row.name);
    assert.deepEqual(remaining, ["fleet_scope_claim_recovery_transition"]);
    assertRotateAuthoritySchemaV12(rollback);
  } finally {
    rollback.close();
  }

  const installed = openFixture();
  try {
    installFullRecovery(installed);
    assert.equal(
      installed.prepare(
        `SELECT count(*) AS count FROM sqlite_schema
         WHERE name = 'platform_schema_migrations'`,
      ).get()!.count,
      0,
    );
  } finally {
    installed.close();
  }
});

test("an attached STRICT namesake cannot bless a non-STRICT main recovery parent", () => {
  const database = openFixture();
  try {
    database.exec(`
      DROP TABLE mutations;
      CREATE TABLE mutations (
        mutation_id TEXT PRIMARY KEY,
        kind TEXT NOT NULL CHECK (kind IN ('TURN', 'ADMIN')),
        scope_claim_id TEXT,
        scope_claim_epoch INTEGER,
        CHECK (
          (scope_claim_id IS NULL AND scope_claim_epoch IS NULL)
          OR (scope_claim_id IS NOT NULL AND scope_claim_epoch IS NOT NULL)
        )
      );
      ATTACH DATABASE ':memory:' AS recovery_parent_decoy;
      CREATE TABLE recovery_parent_decoy.mutations (sentinel TEXT) STRICT;
    `);
    expectFailure(
      () => installScopeClaimRecoveryAuthoritySchemaV12(database),
      /parent mutations must be STRICT/i,
    );
    assert.equal(
      database.prepare(
        "SELECT count(*) AS count FROM sqlite_schema WHERE name = 'fleet_scope_claim_recovery'",
      ).get()!.count,
      0,
    );
  } finally {
    database.close();
  }
});
