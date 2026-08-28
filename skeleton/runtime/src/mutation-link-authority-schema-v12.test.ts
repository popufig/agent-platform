// Historical predecessor tests only. Decisions #43–#44 supersede the tested mutation root/phase/trigger
// shape, so these results provide zero evidence for the final fresh-v12 mutation root/link composition.
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import {
  installDeploymentBindingAuthoritySchemaV12,
  PLATFORM_AUTHORITY_STATE_SCHEMA_V12_SQL,
} from "./deployment-binding-authority-schema-v12.ts";
import {
  assertMutationLinkAuthoritySchemaV12,
  installMutationLinkAuthoritySchemaV12,
  MUTATION_LINK_AUTHORITY_SCHEMA_V12_OBJECT_NAMES,
} from "./mutation-link-authority-schema-v12.ts";
import { installRotateAuthoritySchemaV12 } from "./rotate-authority-schema-v12.ts";
import { installScopeClaimRecoveryAuthoritySchemaV12 } from
  "./scope-claim-recovery-authority-schema-v12.ts";
import { sqliteNow } from "./platform/sqlite-control-plane.ts";

const SCOPE_ID = "a".repeat(32);
const OTHER_SCOPE_ID = "b".repeat(32);
const ORG_ID = "org-mutation-link-test";
const AGENT_ID = "agent-mutation-link-test";
const SESSION_ID = "session-mutation-link-test";
const OTHER_SESSION_ID = "session-mutation-link-other";
const REQUEST_DIGEST = "a".repeat(64);
const DEPLOYMENT_EPOCH = 7;
const SESSION_ROW_VERSION = 5;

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
      batch_id TEXT NOT NULL,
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
    ordinaryColumns: "kind TEXT NOT NULL CHECK (kind IN ('CAPTURE', 'RESTORE')) ,",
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

type ChildKind = "DRAIN" | "STARTUP_BATCH";
type MutationPurpose =
  | "SCOPE_DRAIN"
  | "ROUTE_RETIRE"
  | "WORKSPACE_CAPTURE"
  | "STARTUP"
  | "RESTORE"
  | "CLEANUP";

type MatrixCase = Readonly<{
  purpose: MutationPurpose;
  childKind: ChildKind;
  childState: "DRAINING" | "RETIRED" | "PREPARED" | "CLEANING" | "ACTIVE" | "ABORTED";
  routeState: "PREPARED" | "DRAINING" | "ACTIVE" | "RETIRED";
}>;

const LEGAL_MATRIX: readonly MatrixCase[] = Object.freeze([
  { purpose: "SCOPE_DRAIN", childKind: "DRAIN", childState: "DRAINING", routeState: "DRAINING" },
  { purpose: "ROUTE_RETIRE", childKind: "DRAIN", childState: "DRAINING", routeState: "DRAINING" },
  {
    purpose: "WORKSPACE_CAPTURE",
    childKind: "DRAIN",
    childState: "DRAINING",
    routeState: "DRAINING",
  },
  { purpose: "STARTUP", childKind: "STARTUP_BATCH", childState: "PREPARED", routeState: "PREPARED" },
  { purpose: "RESTORE", childKind: "STARTUP_BATCH", childState: "PREPARED", routeState: "PREPARED" },
  { purpose: "CLEANUP", childKind: "STARTUP_BATCH", childState: "CLEANING", routeState: "PREPARED" },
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

const ROUTE_GENERATIONS_SQL = `
  CREATE TABLE route_generations (
    route_id TEXT PRIMARY KEY,
    org_id TEXT NOT NULL,
    agent_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    scope_id TEXT NOT NULL,
    batch_id TEXT NOT NULL,
    generation INTEGER NOT NULL CHECK (generation > 0),
    config_revision TEXT NOT NULL,
    state TEXT NOT NULL CHECK (state IN ('PREPARED', 'ACTIVE', 'DRAINING', 'RETIRED')),
    FOREIGN KEY (org_id, agent_id, session_id)
      REFERENCES platform_session_execution(org_id, agent_id, session_id)
  ) STRICT
`;

const MUTATIONS_SQL = `
  CREATE TABLE mutations (
    turn_id TEXT PRIMARY KEY,
    org_id TEXT NOT NULL,
    agent_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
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
          OR (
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
    ),
    FOREIGN KEY (org_id, agent_id, session_id)
      REFERENCES platform_session_execution(org_id, agent_id, session_id),
    FOREIGN KEY (expected_route_id)
      REFERENCES route_generations(route_id),
    FOREIGN KEY (
      scope_claim_id, scope_claim_epoch,
      scope_claim_scope_id, scope_claim_child_ordinal
    ) REFERENCES fleet_scope_lifecycle_child_ref (
      scope_claim_id, scope_claim_epoch, scope_id, child_ordinal
    )
  ) STRICT
`;

const RUNNING_MUTATION_INDEX_SQL = `
  CREATE UNIQUE INDEX one_running_mutation_per_session
  ON mutations(org_id, agent_id, session_id) WHERE status = 'RUNNING'
`;

type FixtureOptions = Readonly<{
  installRecovery?: boolean;
  installMutationLink?: boolean;
  sessionParentNoCase?: boolean;
  sessionParentKeyPermuted?: boolean;
  mutationsSql?: (sql: string) => string;
  indexSql?: (sql: string) => string;
  routeGenerationsSql?: (sql: string) => string;
  sharedTableSql?: (table: SharedTable, sql: string) => string;
  createRunningIndex?: boolean;
}>;

/**
 * Fragment-only scaffold. It deliberately uses production fragment installers
 * in binding -> rotate -> scope-recovery order, but it is not the fresh-v12
 * publisher and therefore never creates or writes a route-authority marker.
 */
function openFixture(options: FixtureOptions = {}): DatabaseSync {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec(`
    PRAGMA foreign_keys = 1;
    PRAGMA recursive_triggers = 1;
    PRAGMA ignore_check_constraints = 0;
    ${PLATFORM_AUTHORITY_STATE_SCHEMA_V12_SQL};
  `);
  installDeploymentBindingAuthoritySchemaV12(database);
  database.prepare(
    `INSERT INTO platform_authority_state(singleton, deployment_epoch, updated_at_ms)
     VALUES (1, ?, ?)`,
  ).run(DEPLOYMENT_EPOCH, sqliteNow(database));

  database.exec(`
    CREATE TABLE platform_sessions (
      org_id TEXT${options.sessionParentNoCase ? " COLLATE NOCASE" : ""} NOT NULL,
      agent_id TEXT${options.sessionParentNoCase ? " COLLATE NOCASE" : ""} NOT NULL,
      session_id TEXT${options.sessionParentNoCase ? " COLLATE NOCASE" : ""} NOT NULL,
      PRIMARY KEY (${options.sessionParentKeyPermuted
        ? "session_id, agent_id, org_id"
        : "org_id, agent_id, session_id"})
    ) STRICT;
    CREATE TABLE platform_session_execution (
      org_id TEXT${options.sessionParentNoCase ? " COLLATE NOCASE" : ""} NOT NULL,
      agent_id TEXT${options.sessionParentNoCase ? " COLLATE NOCASE" : ""} NOT NULL,
      session_id TEXT${options.sessionParentNoCase ? " COLLATE NOCASE" : ""} NOT NULL,
      prepared_route_id TEXT,
      prepared_route_expires_at_ms INTEGER,
      current_route_id TEXT,
      current_generation INTEGER,
      current_route_expires_at_ms INTEGER,
      running_mutation_id TEXT,
      running_mutation_expires_at_ms INTEGER,
      next_generation INTEGER NOT NULL DEFAULT 1 CHECK (next_generation > 0),
      committed_leaf_id TEXT,
      workspace_manifest_id TEXT,
      row_version INTEGER NOT NULL DEFAULT 0 CHECK (row_version >= 0),
      updated_at_ms INTEGER NOT NULL,
      PRIMARY KEY (${options.sessionParentKeyPermuted
        ? "session_id, agent_id, org_id"
        : "org_id, agent_id, session_id"}),
      ${options.sessionParentNoCase
        ? "UNIQUE (org_id COLLATE BINARY, agent_id COLLATE BINARY, session_id COLLATE BINARY),"
        : ""}
      FOREIGN KEY (org_id, agent_id, session_id)
        REFERENCES platform_sessions(org_id, agent_id, session_id) ON DELETE RESTRICT,
      CHECK (
        (prepared_route_id IS NULL AND prepared_route_expires_at_ms IS NULL)
        OR (prepared_route_id IS NOT NULL AND prepared_route_expires_at_ms IS NOT NULL)
      ),
      CHECK (
        (current_route_id IS NULL AND current_generation IS NULL
          AND current_route_expires_at_ms IS NULL)
        OR (current_route_id IS NOT NULL AND current_generation IS NOT NULL
          AND current_generation > 0 AND current_route_expires_at_ms IS NOT NULL)
      ),
      CHECK (
        (running_mutation_id IS NULL AND running_mutation_expires_at_ms IS NULL)
        OR (running_mutation_id IS NOT NULL AND running_mutation_expires_at_ms IS NOT NULL)
      ),
      CHECK (prepared_route_id IS NULL OR prepared_route_id <> current_route_id),
      CHECK (current_generation IS NULL OR next_generation > current_generation)
    ) STRICT;
    CREATE TABLE route_scopes (
      scope_id TEXT PRIMARY KEY,
      epoch INTEGER NOT NULL CHECK (epoch >= 0),
      state TEXT NOT NULL CHECK (state IN ('IDLE', 'PREPARING', 'ACTIVE', 'DRAINING')),
      current_batch_id TEXT,
      next_command_claim_epoch INTEGER NOT NULL DEFAULT 1 CHECK (next_command_claim_epoch > 0),
      updated_at_ms INTEGER NOT NULL
    ) STRICT;
  `);
  for (const table of SHARED_TABLES) {
    const sql = sharedTableSql(table);
    database.exec(options.sharedTableSql?.(table, sql) ?? sql);
  }
  installRotateAuthoritySchemaV12(database);
  database.exec(`${options.routeGenerationsSql?.(ROUTE_GENERATIONS_SQL) ?? ROUTE_GENERATIONS_SQL};`);
  database.exec(`${options.mutationsSql?.(MUTATIONS_SQL) ?? MUTATIONS_SQL};`);
  if (options.createRunningIndex ?? true) {
    database.exec(`${options.indexSql?.(RUNNING_MUTATION_INDEX_SQL) ?? RUNNING_MUTATION_INDEX_SQL};`);
  }
  if (options.installRecovery ?? true) installScopeClaimRecoveryAuthoritySchemaV12(database);
  if (options.installMutationLink ?? true) installMutationLinkAuthoritySchemaV12(database);
  return database;
}

type SeedOptions = Readonly<{
  pointer?: "exact" | "moved" | "wrong-generation";
  ownerDeploymentEpoch?: number;
  leaseDeadlineAtMs?: number;
  sessionId?: string;
}>;

type SeededGraph = Readonly<{
  claimId: string;
  claimEpoch: number;
  childOrdinal: number;
  childAuthorityId: string;
  routeId: string;
  generation: number;
  rowVersion: number;
  sessionId: string;
}>;

function seedExecutableGraph(
  database: DatabaseSync,
  matrix: MatrixCase,
  options: SeedOptions = {},
): SeededGraph {
  const claimId = uuid(10);
  const commandId = uuid(11);
  const childAuthorityId = matrix.childKind === "DRAIN" ? uuid(20) : uuid(30);
  const acceptedBatchId = matrix.childKind === "DRAIN" ? uuid(40) : null;
  const routeId = uuid(50);
  const sessionId = options.sessionId ?? SESSION_ID;
  const claimEpoch = 1;
  const childOrdinal = 1;
  const ownerDeploymentEpoch = options.ownerDeploymentEpoch ?? DEPLOYMENT_EPOCH;
  const leaseDeadlineAtMs = options.leaseDeadlineAtMs ?? sqliteNow(database) + 3_600_000;
  const claimKind = matrix.childKind === "DRAIN" ? "DOWN" : "UP";
  const claimShape = matrix.childKind === "DRAIN" ? "DOWN_ACTIVE_DRAIN" : "UP_FROM_IDLE";
  const acceptedScopeState = matrix.childKind === "DRAIN" ? "ACTIVE" : "IDLE";

  database.prepare(
    `INSERT INTO route_scopes(
       scope_id, epoch, state, current_batch_id, next_command_claim_epoch, updated_at_ms
     ) VALUES (?, 1, ?, ?, 2, ?)`,
  ).run(
    SCOPE_ID,
    matrix.childKind === "DRAIN" ? "DRAINING" : "PREPARING",
    acceptedBatchId,
    sqliteNow(database),
  );

  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare(
      `INSERT INTO fleet_scope_command_claim(
         claim_id, scope_id, claim_epoch, kind, claim_shape, command_id,
         immutable_request_digest, accepted_scope_state, accepted_scope_epoch,
         accepted_batch_id, no_lifecycle_child_mode,
         initial_child_ordinal, initial_child_kind, initial_child_authority_id,
         created_deployment_epoch, owner_epoch, owner_deployment_epoch,
         close_turn_admission, close_non_lifecycle_admin_admission,
         lease_owner_id, lease_verifier, lease_deadline_at_ms,
         state, release_reason, created_at_ms, released_at_ms
       ) VALUES (
         ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, NULL, ?, ?, ?,
         ?, 1, ?, 1, 1, 'mutation-link-test-owner', ?, ?,
         'RUNNING', NULL, ?, NULL
       )`,
    ).run(
      claimId,
      SCOPE_ID,
      claimEpoch,
      claimKind,
      claimShape,
      commandId,
      REQUEST_DIGEST,
      acceptedScopeState,
      acceptedBatchId,
      childOrdinal,
      matrix.childKind,
      childAuthorityId,
      DEPLOYMENT_EPOCH,
      ownerDeploymentEpoch,
      Buffer.alloc(32, 0x41),
      leaseDeadlineAtMs,
      sqliteNow(database),
    );
    database.prepare(
      `INSERT INTO fleet_scope_lifecycle_child_ref(
         scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
         scope_claim_shape, child_ordinal, child_kind, child_authority_id,
         rotate_operation_id, batch_id, drain_id, created_at_ms
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?)`,
    ).run(
      claimId,
      claimEpoch,
      SCOPE_ID,
      claimKind,
      claimShape,
      childOrdinal,
      matrix.childKind,
      childAuthorityId,
      matrix.childKind === "STARTUP_BATCH" ? childAuthorityId : null,
      matrix.childKind === "DRAIN" ? childAuthorityId : null,
      sqliteNow(database),
    );
    if (matrix.childKind === "DRAIN") {
      database.prepare(
        `INSERT INTO scope_drains(
           drain_id, scope_id, batch_id,
           scope_claim_id, scope_claim_epoch, scope_claim_kind,
           scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind, state
         ) VALUES (?, ?, ?, ?, ?, 'DOWN', 'DOWN_ACTIVE_DRAIN', 1, 'DRAIN', ?)`,
      ).run(
        childAuthorityId,
        SCOPE_ID,
        acceptedBatchId,
        claimId,
        claimEpoch,
        matrix.childState,
      );
    } else {
      database.prepare(
        `INSERT INTO route_batches(
           batch_id, scope_id,
           scope_claim_id, scope_claim_epoch, scope_claim_kind,
           scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind, state
         ) VALUES (?, ?, ?, ?, 'UP', 'UP_FROM_IDLE', 1, 'STARTUP_BATCH', ?)`,
      ).run(childAuthorityId, SCOPE_ID, claimId, claimEpoch, matrix.childState);
    }
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }

  database.prepare(
    `INSERT INTO platform_sessions(org_id, agent_id, session_id) VALUES (?, ?, ?)`,
  ).run(ORG_ID, AGENT_ID, sessionId);
  const pointerRouteId = options.pointer === "moved" ? uuid(51) : routeId;
  const generation = 3;
  if (matrix.childKind === "DRAIN") {
    database.prepare(
      `INSERT INTO platform_session_execution(
         org_id, agent_id, session_id,
         current_route_id, current_generation, current_route_expires_at_ms,
         next_generation, row_version, updated_at_ms
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      ORG_ID,
      AGENT_ID,
      sessionId,
      pointerRouteId,
      options.pointer === "wrong-generation" ? generation + 1 : generation,
      sqliteNow(database) + 3_600_000,
      generation + 2,
      SESSION_ROW_VERSION,
      sqliteNow(database),
    );
  } else {
    database.prepare(
      `INSERT INTO platform_session_execution(
         org_id, agent_id, session_id,
         prepared_route_id, prepared_route_expires_at_ms,
         next_generation, row_version, updated_at_ms
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      ORG_ID,
      AGENT_ID,
      sessionId,
      pointerRouteId,
      sqliteNow(database) + 3_600_000,
      generation + 1,
      SESSION_ROW_VERSION,
      sqliteNow(database),
    );
  }
  database.prepare(
    `INSERT INTO route_generations(
       route_id, org_id, agent_id, session_id, scope_id,
       batch_id, generation, config_revision, state
     ) VALUES (?, ?, ?, ?, ?, ?, ?, 'config-v1', ?)`,
  ).run(
    routeId,
    ORG_ID,
    AGENT_ID,
    sessionId,
    SCOPE_ID,
    matrix.childKind === "DRAIN" ? acceptedBatchId : childAuthorityId,
    generation,
    matrix.routeState,
  );
  return {
    claimId,
    claimEpoch,
    childOrdinal,
    childAuthorityId,
    routeId,
    generation,
    rowVersion: SESSION_ROW_VERSION,
    sessionId,
  };
}

function insertClaimOwnedMutation(
  database: DatabaseSync,
  matrix: MatrixCase,
  graph: SeededGraph,
  overrides: Readonly<{
    turnId?: string;
    orgId?: string;
    agentId?: string;
    sessionId?: string;
    purpose?: string;
    status?: string;
    expectedRowVersion?: number;
    expectedRouteId?: string | null;
    expectedGeneration?: number | null;
    claimId?: string | null;
    claimEpoch?: number | null;
    claimScopeId?: string | null;
    childOrdinal?: number | null;
  }> = {},
): string {
  const turnId = overrides.turnId ?? uuid(60);
  database.prepare(
    `INSERT INTO mutations(
       turn_id, org_id, agent_id, session_id, kind, purpose, status,
       expected_route_id, expected_generation, expected_row_version, phase,
       scope_claim_id, scope_claim_epoch, scope_claim_scope_id, scope_claim_child_ordinal
     ) VALUES (?, ?, ?, ?, 'ADMIN', ?, ?, ?, ?, ?, 'EXCLUSIVE', ?, ?, ?, ?)`,
  ).run(
    turnId,
    overrides.orgId ?? ORG_ID,
    overrides.agentId ?? AGENT_ID,
    overrides.sessionId ?? graph.sessionId,
    overrides.purpose ?? matrix.purpose,
    overrides.status ?? "RUNNING",
    overrides.expectedRouteId === undefined ? graph.routeId : overrides.expectedRouteId,
    overrides.expectedGeneration === undefined ? graph.generation : overrides.expectedGeneration,
    overrides.expectedRowVersion ?? graph.rowVersion,
    overrides.claimId === undefined ? graph.claimId : overrides.claimId,
    overrides.claimEpoch === undefined ? graph.claimEpoch : overrides.claimEpoch,
    overrides.claimScopeId === undefined ? SCOPE_ID : overrides.claimScopeId,
    overrides.childOrdinal === undefined ? graph.childOrdinal : overrides.childOrdinal,
  );
  return turnId;
}

function insertOrdinaryMutation(
  database: DatabaseSync,
  graph: SeededGraph,
  kind: "TURN" | "ADMIN",
  status: "RUNNING" | "COMMITTING" | "COMMITTED",
  turnId = uuid(70),
): void {
  database.prepare(
    `INSERT INTO mutations(
       turn_id, org_id, agent_id, session_id, kind, purpose, status,
       expected_route_id, expected_generation, expected_row_version, phase,
       scope_claim_id, scope_claim_epoch, scope_claim_scope_id, scope_claim_child_ordinal
     ) VALUES (?, ?, ?, ?, ?, 'ORDINARY_TEST', ?, NULL, NULL, ?, ?, NULL, NULL, NULL, NULL)`,
  ).run(
    turnId,
    ORG_ID,
    AGENT_ID,
    graph.sessionId,
    kind,
    status,
    kind === "ADMIN" ? 0 : null,
    kind === "ADMIN" ? "EXCLUSIVE" : null,
  );
}

function expectFailure(action: () => unknown, pattern: RegExp): void {
  assert.throws(action, (error: unknown) => error instanceof Error && pattern.test(error.message));
}

function assertNoForeignKeyViolations(database: DatabaseSync): void {
  assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
}

for (const matrix of LEGAL_MATRIX) {
  test(`claim-owned mutation admits ${matrix.purpose} through ${matrix.childKind}`, () => {
    const database = openFixture();
    try {
      const graph = seedExecutableGraph(database, matrix);
      const turnId = insertClaimOwnedMutation(database, matrix, graph);
      assert.deepEqual(
        { ...database.prepare(
          `SELECT kind, purpose, status, phase, scope_claim_id,
                  scope_claim_epoch, scope_claim_scope_id, scope_claim_child_ordinal,
                  expected_row_version, expected_route_id, expected_generation
           FROM mutations WHERE turn_id = ?`,
        ).get(turnId) },
        {
          kind: "ADMIN",
          purpose: matrix.purpose,
          status: "RUNNING",
          phase: "EXCLUSIVE",
          scope_claim_id: graph.claimId,
          scope_claim_epoch: graph.claimEpoch,
          scope_claim_scope_id: SCOPE_ID,
          scope_claim_child_ordinal: graph.childOrdinal,
          expected_row_version: graph.rowVersion,
          expected_route_id: graph.routeId,
          expected_generation: graph.generation,
        },
      );
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  });
}

test("DRAIN never authorizes CLEANUP", () => {
  const database = openFixture();
  try {
    const matrix: MatrixCase = {
      purpose: "CLEANUP",
      childKind: "DRAIN",
      childState: "DRAINING",
      routeState: "DRAINING",
    };
    const graph = seedExecutableGraph(database, matrix);
    expectFailure(
      () => insertClaimOwnedMutation(database, matrix, graph),
      /claim-owned mutation is not executable|claim-owned mutation parent is not running/,
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("an executable historical route is insufficient after the Session pointer moves", () => {
  for (const matrix of [LEGAL_MATRIX[0]!, LEGAL_MATRIX[3]!] as const) {
    const database = openFixture();
    try {
      const graph = seedExecutableGraph(database, matrix, { pointer: "moved" });
      expectFailure(
        () => insertClaimOwnedMutation(database, matrix, graph),
        /claim-owned mutation is not executable|claim-owned mutation parent is not running/,
      );
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }
});

test("a DRAIN route requires the Session current generation as well as current route id", () => {
  const database = openFixture();
  try {
    const matrix = LEGAL_MATRIX[0]!;
    const graph = seedExecutableGraph(database, matrix, { pointer: "wrong-generation" });
    expectFailure(
      () => insertClaimOwnedMutation(database, matrix, graph),
      /claim-owned mutation is not executable|claim-owned mutation parent is not running/,
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("a claim cannot authorize a different Session", () => {
  const database = openFixture();
  try {
    const matrix = LEGAL_MATRIX[0]!;
    const graph = seedExecutableGraph(database, matrix);
    database.prepare(
      "INSERT INTO platform_sessions(org_id, agent_id, session_id) VALUES (?, ?, ?)",
    ).run(ORG_ID, AGENT_ID, OTHER_SESSION_ID);
    database.prepare(
      `INSERT INTO platform_session_execution(
         org_id, agent_id, session_id, next_generation, row_version, updated_at_ms
       ) VALUES (?, ?, ?, 1, 0, ?)`,
    ).run(ORG_ID, AGENT_ID, OTHER_SESSION_ID, sqliteNow(database));
    expectFailure(
      () => insertClaimOwnedMutation(database, matrix, graph, { sessionId: OTHER_SESSION_ID }),
      /claim-owned mutation is not executable|claim-owned mutation parent is not running/,
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("claim-owned birth requires current deployment ownership and a database-time-live lease", () => {
  for (const options of [
    { ownerDeploymentEpoch: DEPLOYMENT_EPOCH - 1 },
    { leaseDeadlineAtMs: 0 },
  ] as const) {
    const database = openFixture();
    try {
      const matrix = LEGAL_MATRIX[0]!;
      const graph = seedExecutableGraph(database, matrix, options);
      expectFailure(
        () => insertClaimOwnedMutation(database, matrix, graph),
        /claim-owned mutation is not executable|claim-owned mutation parent is not running/,
      );
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }
});

test("RUNNING and TURN COMMITTING mutations block claim-owned birth", () => {
  for (const existing of [
    ["ADMIN", "RUNNING"],
    ["TURN", "COMMITTING"],
  ] as const) {
    const database = openFixture();
    try {
      const matrix = LEGAL_MATRIX[0]!;
      const graph = seedExecutableGraph(database, matrix);
      insertOrdinaryMutation(database, graph, existing[0], existing[1]);
      expectFailure(
        () => insertClaimOwnedMutation(database, matrix, graph),
        /claim-owned mutation is not executable|claim-owned mutation parent is not running|UNIQUE constraint failed/,
      );
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }
});

function installedMutationLinkObjectNames(database: DatabaseSync): string[] {
  if (MUTATION_LINK_AUTHORITY_SCHEMA_V12_OBJECT_NAMES.length === 0) return [];
  return (database.prepare(
    `SELECT name FROM main.sqlite_schema
     WHERE name IN (${MUTATION_LINK_AUTHORITY_SCHEMA_V12_OBJECT_NAMES.map(() => "?").join(", ")})
     ORDER BY name`,
  ).all(...MUTATION_LINK_AUTHORITY_SCHEMA_V12_OBJECT_NAMES) as Array<{ readonly name: string }>)
    .map((row) => row.name);
}

function mutationSnapshot(database: DatabaseSync, turnId: string): Record<string, unknown> {
  const row = database.prepare("SELECT * FROM mutations WHERE turn_id = ?").get(turnId);
  assert.ok(row !== undefined);
  return { ...row };
}

test("mutation-link owns exactly the six frozen triggers in installation order", () => {
  assert.deepEqual(MUTATION_LINK_AUTHORITY_SCHEMA_V12_OBJECT_NAMES, [
    "mutations_claim_owned_parent_running",
    "mutations_scope_claim_parent_immutable",
    "mutations_claim_owned_retained",
    "mutations_claim_owned_status_terminal",
    "mutations_authority_identity_immutable",
    "mutations_phase_monotonic",
  ]);
  assert.equal(new Set(MUTATION_LINK_AUTHORITY_SCHEMA_V12_OBJECT_NAMES).size, 6);
});

test("the fragment exact-asserts after recovery without publishing a schema marker", () => {
  const database = openFixture();
  try {
    assertMutationLinkAuthoritySchemaV12(database);
    assert.deepEqual(
      installedMutationLinkObjectNames(database),
      [...MUTATION_LINK_AUTHORITY_SCHEMA_V12_OBJECT_NAMES].sort(),
    );
    assert.equal(
      database.prepare(
        "SELECT count(*) AS count FROM main.sqlite_schema WHERE name = 'platform_schema_migrations'",
      ).get()!.count,
      0,
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("expected route, generation, and Session row version are exact birth fences", () => {
  for (const mismatch of ["route", "generation", "row-version"] as const) {
    const database = openFixture();
    try {
      const matrix = LEGAL_MATRIX[0]!;
      const graph = seedExecutableGraph(database, matrix);
      const overrides: Parameters<typeof insertClaimOwnedMutation>[3] = {};
      if (mismatch === "route") {
        const otherRouteId = uuid(52);
        database.prepare(
          `INSERT INTO route_generations(
             route_id, org_id, agent_id, session_id, scope_id,
             batch_id, generation, config_revision, state
           ) SELECT ?, org_id, agent_id, session_id, scope_id,
                    batch_id, generation, config_revision, state
             FROM route_generations WHERE route_id = ?`,
        ).run(otherRouteId, graph.routeId);
        Object.assign(overrides, { expectedRouteId: otherRouteId });
      } else if (mismatch === "generation") {
        Object.assign(overrides, { expectedGeneration: graph.generation + 1 });
      } else {
        Object.assign(overrides, { expectedRowVersion: graph.rowVersion + 1 });
      }
      expectFailure(
        () => insertClaimOwnedMutation(database, matrix, graph, overrides),
        /claim-owned mutation is not executable/,
      );
      assert.equal(database.prepare("SELECT count(*) AS count FROM mutations").get()!.count, 0);
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }
});

test("caller-owned NOCASE state and join columns cannot weaken BINARY birth checks", () => {
  const attacks = [
    {
      matrix: LEGAL_MATRIX[0]!,
      options: {
        sharedTableSql: (table: SharedTable, sql: string) =>
          table.table === "scope_drains"
            ? sql.replace("state TEXT NOT NULL CHECK", "state TEXT COLLATE NOCASE NOT NULL CHECK")
            : sql,
      },
      mutate: (database: DatabaseSync) =>
        database.exec("UPDATE scope_drains SET state = 'draining'"),
    },
    {
      matrix: LEGAL_MATRIX[3]!,
      options: {
        sharedTableSql: (table: SharedTable, sql: string) =>
          table.table === "route_batches"
            ? sql.replace("state TEXT NOT NULL CHECK", "state TEXT COLLATE NOCASE NOT NULL CHECK")
            : sql,
      },
      mutate: (database: DatabaseSync) =>
        database.exec("UPDATE route_batches SET state = 'prepared'"),
    },
    {
      matrix: LEGAL_MATRIX[0]!,
      options: {
        routeGenerationsSql: (sql: string) =>
          sql.replace("state TEXT NOT NULL CHECK", "state TEXT COLLATE NOCASE NOT NULL CHECK"),
      },
      mutate: (database: DatabaseSync) =>
        database.exec("UPDATE route_generations SET state = 'draining'"),
    },
    {
      matrix: LEGAL_MATRIX[3]!,
      options: {
        routeGenerationsSql: (sql: string) =>
          sql.replace("batch_id TEXT NOT NULL,", "batch_id TEXT COLLATE NOCASE NOT NULL,"),
      },
      mutate: (database: DatabaseSync, graph: SeededGraph) => database.prepare(
        "UPDATE route_generations SET batch_id = ? WHERE route_id = ?",
      ).run(graph.childAuthorityId.toUpperCase(), graph.routeId),
    },
  ] as const;

  for (const attack of attacks) {
    const database = openFixture(attack.options);
    try {
      const graph = seedExecutableGraph(database, attack.matrix);
      attack.mutate(database, graph);
      expectFailure(
        () => insertClaimOwnedMutation(database, attack.matrix, graph),
        /claim-owned mutation is not executable/,
      );
      assert.equal(database.prepare("SELECT count(*) AS count FROM mutations").get()!.count, 0);
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }
});

test("the four-part claim link and expected route foreign keys are immediate", () => {
  for (const overrides of [
    { claimScopeId: OTHER_SCOPE_ID },
    { childOrdinal: 2 },
    { expectedRouteId: uuid(99) },
  ] as const) {
    const database = openFixture({ installMutationLink: false });
    try {
      const matrix = LEGAL_MATRIX[0]!;
      const graph = seedExecutableGraph(database, matrix);
      expectFailure(
        () => insertClaimOwnedMutation(database, matrix, graph, overrides),
        /FOREIGN KEY constraint failed/,
      );
      assert.equal(database.prepare("SELECT count(*) AS count FROM mutations").get()!.count, 0);
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }

  const partialNull = openFixture({ installMutationLink: false });
  try {
    const matrix = LEGAL_MATRIX[0]!;
    const graph = seedExecutableGraph(partialNull, matrix);
    for (const overrides of [
      { claimId: null },
      { claimEpoch: null },
      { claimScopeId: null },
      { childOrdinal: null },
    ] as const) {
      expectFailure(
        () => insertClaimOwnedMutation(partialNull, matrix, graph, overrides),
        /CHECK constraint failed/,
      );
      assert.equal(partialNull.prepare("SELECT count(*) AS count FROM mutations").get()!.count, 0);
    }
    assertNoForeignKeyViolations(partialNull);
  } finally {
    partialNull.close();
  }
});

test("the parent four-tuple and one-RUNNING index use exact ordered BINARY keys", () => {
  const database = openFixture();
  try {
    const uniqueIndexes = database.prepare(
      'PRAGMA main.index_list("fleet_scope_lifecycle_child_ref")',
    ).all() as Array<{ readonly name: string; readonly unique: number; readonly partial: number }>;
    const wantedParent = [
      "scope_claim_id",
      "scope_claim_epoch",
      "scope_id",
      "child_ordinal",
    ];
    assert.ok(uniqueIndexes.some((index) => {
      if (index.unique !== 1 || index.partial !== 0) return false;
      const keys = (database.prepare(
        `PRAGMA main.index_xinfo(${JSON.stringify(index.name)})`,
      ).all() as Array<{
        readonly seqno: number;
        readonly name: string | null;
        readonly coll: string | null;
        readonly key: number;
      }>).filter((column) => column.key === 1).sort((left, right) => left.seqno - right.seqno);
      return keys.length === wantedParent.length && keys.every((column, offset) =>
        column.name === wantedParent[offset] && column.coll?.toUpperCase() === "BINARY"
      );
    }));

    const runningKeys = (database.prepare(
      'PRAGMA main.index_xinfo("one_running_mutation_per_session")',
    ).all() as Array<{
      readonly seqno: number;
      readonly name: string | null;
      readonly coll: string | null;
      readonly key: number;
    }>).filter((column) => column.key === 1).sort((left, right) => left.seqno - right.seqno);
    assert.deepEqual(
      runningKeys.map((column) => [column.name, column.coll?.toUpperCase()]),
      [["org_id", "BINARY"], ["agent_id", "BINARY"], ["session_id", "BINARY"]],
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("sacrificial NOCASE parent control aliases one Session across two BINARY child keys", () => {
  const database = openFixture({ sessionParentNoCase: true, installMutationLink: false });
  try {
    const upperOrgId = ORG_ID.toUpperCase();
    const upperAgentId = AGENT_ID.toUpperCase();
    const upperSessionId = SESSION_ID.toUpperCase();
    database.prepare(
      "INSERT INTO platform_sessions(org_id, agent_id, session_id) VALUES (?, ?, ?)",
    ).run(upperOrgId, upperAgentId, upperSessionId);
    database.prepare(
      `INSERT INTO platform_session_execution(
         org_id, agent_id, session_id, next_generation, row_version, updated_at_ms
       ) VALUES (?, ?, ?, 1, 0, ?)`,
    ).run(upperOrgId, upperAgentId, upperSessionId, sqliteNow(database));

    const insertTurn = database.prepare(
      `INSERT INTO mutations(
         turn_id, org_id, agent_id, session_id, kind, purpose, status,
         expected_route_id, expected_generation, expected_row_version, phase,
         scope_claim_id, scope_claim_epoch, scope_claim_scope_id, scope_claim_child_ordinal
       ) VALUES (?, ?, ?, ?, 'TURN', 'NOCASE_RED_CONTROL', 'RUNNING',
                 NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL)`,
    );
    insertTurn.run(uuid(201), upperOrgId, upperAgentId, upperSessionId);
    insertTurn.run(uuid(202), ORG_ID, AGENT_ID, SESSION_ID);
    assert.equal(database.prepare("SELECT count(*) AS count FROM mutations").get()!.count, 2);
    assertNoForeignKeyViolations(database);
    expectFailure(
      () => installMutationLinkAuthoritySchemaV12(database),
      /exclusively BINARY unique/,
    );
    assert.deepEqual(installedMutationLinkObjectNames(database), []);
  } finally {
    database.close();
  }
});

test("identity, route expectation, and Session identity are immutable", () => {
  const database = openFixture();
  try {
    const matrix = LEGAL_MATRIX[0]!;
    const graph = seedExecutableGraph(database, matrix);
    const turnId = insertClaimOwnedMutation(database, matrix, graph);
    const before = mutationSnapshot(database, turnId);
    const attacks: readonly (readonly [string, string | number])[] = [
      ["turn_id", uuid(61)],
      ["turn_id", turnId.toUpperCase()],
      ["org_id", "other-org"],
      ["org_id", ORG_ID.toUpperCase()],
      ["agent_id", "other-agent"],
      ["agent_id", AGENT_ID.toUpperCase()],
      ["session_id", OTHER_SESSION_ID],
      ["session_id", graph.sessionId.toUpperCase()],
      ["kind", "TURN"],
      ["kind", "admin"],
      ["purpose", "RESTORE"],
      ["purpose", matrix.purpose.toLowerCase()],
      ["expected_route_id", uuid(52)],
      ["expected_generation", graph.generation + 1],
      ["expected_row_version", graph.rowVersion + 1],
    ];
    for (const [column, value] of attacks) {
      expectFailure(
        () => database.prepare(
          `UPDATE mutations SET ${column} = ? WHERE turn_id = ?`,
        ).run(value, turnId),
        /mutation authority identity is immutable/,
      );
      assert.deepEqual(mutationSnapshot(database, turnId), before);
      assertNoForeignKeyViolations(database);
    }
  } finally {
    database.close();
  }
});

test("all four claim-parent fields are immutable", () => {
  const database = openFixture();
  try {
    const matrix = LEGAL_MATRIX[0]!;
    const graph = seedExecutableGraph(database, matrix);
    const turnId = insertClaimOwnedMutation(database, matrix, graph);
    const before = mutationSnapshot(database, turnId);
    for (const [column, value] of [
      ["scope_claim_id", uuid(12)],
      ["scope_claim_id", graph.claimId.toUpperCase()],
      ["scope_claim_epoch", 2],
      ["scope_claim_scope_id", OTHER_SCOPE_ID],
      ["scope_claim_scope_id", SCOPE_ID.toUpperCase()],
      ["scope_claim_child_ordinal", 2],
    ] as const) {
      expectFailure(
        () => database.prepare(
          `UPDATE mutations SET ${column} = ? WHERE turn_id = ?`,
        ).run(value, turnId),
        /mutation scope claim parent is immutable/,
      );
      assert.deepEqual(mutationSnapshot(database, turnId), before);
      assertNoForeignKeyViolations(database);
    }
  } finally {
    database.close();
  }
});

test("phase is monotonic and only ordinary ADMIN DRAINING to EXCLUSIVE advances", () => {
  const database = openFixture();
  try {
    const matrix = LEGAL_MATRIX[0]!;
    const graph = seedExecutableGraph(database, matrix);
    const claimTurnId = insertClaimOwnedMutation(database, matrix, graph);
    database.prepare("UPDATE mutations SET phase = phase WHERE turn_id = ?").run(claimTurnId);
    expectFailure(
      () => database.prepare(
        "UPDATE mutations SET phase = 'DRAINING' WHERE turn_id = ?",
      ).run(claimTurnId),
      /mutation phase transition is not monotonic/,
    );

    database.prepare(
      `INSERT INTO mutations(
         turn_id, org_id, agent_id, session_id, kind, purpose, status,
         expected_route_id, expected_generation, expected_row_version, phase,
         scope_claim_id, scope_claim_epoch, scope_claim_scope_id, scope_claim_child_ordinal
       ) VALUES (?, ?, ?, ?, 'ADMIN', 'ORDINARY_TEST', 'COMMITTED',
                 NULL, NULL, 0, 'DRAINING', NULL, NULL, NULL, NULL)`,
    ).run(uuid(71), ORG_ID, AGENT_ID, graph.sessionId);
    database.prepare(
      "UPDATE mutations SET phase = 'EXCLUSIVE' WHERE turn_id = ?",
    ).run(uuid(71));
    assert.equal(
      database.prepare("SELECT phase FROM mutations WHERE turn_id = ?").get(uuid(71))!.phase,
      "EXCLUSIVE",
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("claim-owned retention survives delete, replacement, UPDATE OR REPLACE, and UPSERT", () => {
  const database = openFixture();
  try {
    const matrix = LEGAL_MATRIX[0]!;
    const graph = seedExecutableGraph(database, matrix);
    const turnId = insertClaimOwnedMutation(database, matrix, graph);
    database.prepare("UPDATE mutations SET status = 'COMMITTED' WHERE turn_id = ?").run(turnId);
    const before = mutationSnapshot(database, turnId);

    expectFailure(
      () => database.prepare("DELETE FROM mutations WHERE turn_id = ?").run(turnId),
      /claim-owned mutation is retained/,
    );

    const replacementSql = `
      INTO mutations(
        turn_id, org_id, agent_id, session_id, kind, purpose, status,
        expected_route_id, expected_generation, expected_row_version, phase,
        scope_claim_id, scope_claim_epoch, scope_claim_scope_id, scope_claim_child_ordinal
      ) VALUES (?, ?, ?, ?, 'ADMIN', ?, 'RUNNING', ?, ?, ?, 'EXCLUSIVE', ?, ?, ?, ?)
    `;
    const replacementValues = [
      turnId,
      ORG_ID,
      AGENT_ID,
      graph.sessionId,
      matrix.purpose,
      graph.routeId,
      graph.generation,
      graph.rowVersion,
      graph.claimId,
      graph.claimEpoch,
      SCOPE_ID,
      graph.childOrdinal,
    ] as const;
    for (const prefix of ["REPLACE", "INSERT OR REPLACE"] as const) {
      expectFailure(
        () => database.prepare(`${prefix} ${replacementSql}`).run(...replacementValues),
        /claim-owned mutation is retained/,
      );
      assert.deepEqual(mutationSnapshot(database, turnId), before);
    }
    const ordinaryReplacementSql = `
      INTO mutations(
        turn_id, org_id, agent_id, session_id, kind, purpose, status,
        expected_route_id, expected_generation, expected_row_version, phase,
        scope_claim_id, scope_claim_epoch, scope_claim_scope_id, scope_claim_child_ordinal
      ) VALUES (?, ?, ?, ?, 'TURN', 'ORDINARY_REPLACEMENT', 'RUNNING',
                NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL)
    `;
    for (const prefix of ["REPLACE", "INSERT OR REPLACE"] as const) {
      expectFailure(
        () => database.prepare(`${prefix} ${ordinaryReplacementSql}`).run(
          turnId,
          ORG_ID,
          AGENT_ID,
          graph.sessionId,
        ),
        /claim-owned mutation is retained/,
      );
      assert.deepEqual(mutationSnapshot(database, turnId), before);
    }
    expectFailure(
      () => database.prepare(
        "UPDATE OR REPLACE mutations SET purpose = 'RESTORE' WHERE turn_id = ?",
      ).run(turnId),
      /mutation authority identity is immutable/,
    );
    expectFailure(
      () => database.prepare(
        `INSERT ${replacementSql}
         ON CONFLICT(turn_id) DO UPDATE SET purpose = 'RESTORE'`,
      ).run(...replacementValues),
      /mutation authority identity is immutable/,
    );
    assert.deepEqual(mutationSnapshot(database, turnId), before);
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("claim-owned terminal status cannot be resurrected or rewritten", () => {
  const terminalStatuses = ["COMMITTED", "ABORTED", "EXPIRED"] as const;
  for (const terminalStatus of terminalStatuses) {
    const database = openFixture();
    try {
      const matrix = LEGAL_MATRIX[0]!;
      const graph = seedExecutableGraph(database, matrix);
      const turnId = insertClaimOwnedMutation(database, matrix, graph);
      database.prepare("UPDATE mutations SET status = ? WHERE turn_id = ?")
        .run(terminalStatus, turnId);
      database.prepare("UPDATE mutations SET status = status WHERE turn_id = ?").run(turnId);
      const terminalSnapshot = mutationSnapshot(database, turnId);
      const replacementStatus = terminalStatus === "COMMITTED" ? "ABORTED" : "COMMITTED";

      for (const statement of [
        database.prepare("UPDATE mutations SET status = 'RUNNING' WHERE turn_id = ?"),
        database.prepare(`UPDATE mutations SET status = '${replacementStatus}' WHERE turn_id = ?`),
        database.prepare("UPDATE OR REPLACE mutations SET status = 'RUNNING' WHERE turn_id = ?"),
      ]) {
        expectFailure(
          () => statement.run(turnId),
          /claim-owned terminal mutation status is immutable/,
        );
        assert.deepEqual(mutationSnapshot(database, turnId), terminalSnapshot);
      }

      expectFailure(
        () => database.prepare(
          `INSERT INTO mutations(
             turn_id, org_id, agent_id, session_id, kind, purpose, status,
             expected_route_id, expected_generation, expected_row_version, phase,
             scope_claim_id, scope_claim_epoch, scope_claim_scope_id,
             scope_claim_child_ordinal
           ) VALUES (?, ?, ?, ?, 'ADMIN', ?, 'RUNNING', ?, ?, ?, 'EXCLUSIVE', ?, ?, ?, ?)
           ON CONFLICT(turn_id) DO UPDATE SET status = excluded.status`,
        ).run(
          turnId,
          ORG_ID,
          AGENT_ID,
          graph.sessionId,
          matrix.purpose,
          graph.routeId,
          graph.generation,
          graph.rowVersion,
          graph.claimId,
          graph.claimEpoch,
          SCOPE_ID,
          graph.childOrdinal,
        ),
        /claim-owned terminal mutation status is immutable/,
      );
      assert.deepEqual(mutationSnapshot(database, turnId), terminalSnapshot);

      expectFailure(
        () => database.prepare(
          `INSERT INTO mutations(
             turn_id, org_id, agent_id, session_id, kind, purpose, status,
             expected_route_id, expected_generation, expected_row_version, phase,
             scope_claim_id, scope_claim_epoch, scope_claim_scope_id,
             scope_claim_child_ordinal
           ) VALUES (?, ?, ?, ?, 'TURN', 'ORDINARY_UPSERT_ATTACK', 'RUNNING',
                     NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL)
           ON CONFLICT(turn_id) DO UPDATE SET status = excluded.status`,
        ).run(turnId, ORG_ID, AGENT_ID, graph.sessionId),
        /claim-owned terminal mutation status is immutable/,
      );
      assert.deepEqual(mutationSnapshot(database, turnId), terminalSnapshot);
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }
});

test("sacrificial control proves the terminal-status trigger prevents resurrection", () => {
  const database = openFixture();
  try {
    const matrix = LEGAL_MATRIX[0]!;
    const graph = seedExecutableGraph(database, matrix);
    const turnId = insertClaimOwnedMutation(database, matrix, graph);
    database.prepare("UPDATE mutations SET status = 'COMMITTED' WHERE turn_id = ?").run(turnId);
    database.prepare(
      "UPDATE platform_session_execution SET row_version = row_version + 1 WHERE session_id = ?",
    ).run(graph.sessionId);
    database.exec("DROP TRIGGER mutations_claim_owned_status_terminal");
    database.prepare(
      `INSERT INTO mutations(
         turn_id, org_id, agent_id, session_id, kind, purpose, status,
         expected_route_id, expected_generation, expected_row_version, phase,
         scope_claim_id, scope_claim_epoch, scope_claim_scope_id, scope_claim_child_ordinal
       ) VALUES (?, ?, ?, ?, 'TURN', 'ORDINARY_UPSERT_ATTACK', 'RUNNING',
                 NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL)
       ON CONFLICT(turn_id) DO UPDATE SET status = excluded.status`,
    ).run(turnId, ORG_ID, AGENT_ID, graph.sessionId);
    assert.deepEqual(
      { ...database.prepare(
        `SELECT status, scope_claim_id, expected_row_version
         FROM mutations WHERE turn_id = ?`,
      ).get(turnId) },
      {
        status: "RUNNING",
        scope_claim_id: graph.claimId,
        expected_row_version: graph.rowVersion,
      },
    );
    assert.equal(
      database.prepare(
        "SELECT row_version FROM platform_session_execution WHERE session_id = ?",
      ).get(graph.sessionId)!.row_version,
      graph.rowVersion + 1,
    );
    expectFailure(
      () => assertMutationLinkAuthoritySchemaV12(database),
      /triggers are missing/,
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("sacrificial recursive_triggers-off control really bypasses REPLACE retention", () => {
  const database = openFixture();
  try {
    const matrix = LEGAL_MATRIX[0]!;
    const graph = seedExecutableGraph(database, matrix);
    const turnId = insertClaimOwnedMutation(database, matrix, graph);
    database.prepare("UPDATE mutations SET status = 'COMMITTED' WHERE turn_id = ?").run(turnId);
    database.exec("PRAGMA recursive_triggers = 0");
    database.prepare(
      `REPLACE INTO mutations(
         turn_id, org_id, agent_id, session_id, kind, purpose, status,
         expected_route_id, expected_generation, expected_row_version, phase,
         scope_claim_id, scope_claim_epoch, scope_claim_scope_id, scope_claim_child_ordinal
       ) VALUES (?, ?, ?, ?, 'ADMIN', ?, 'RUNNING', ?, ?, ?, 'EXCLUSIVE', ?, ?, ?, ?)`,
    ).run(
      turnId,
      ORG_ID,
      AGENT_ID,
      graph.sessionId,
      matrix.purpose,
      graph.routeId,
      graph.generation,
      graph.rowVersion,
      graph.claimId,
      graph.claimEpoch,
      SCOPE_ID,
      graph.childOrdinal,
    );
    assert.equal(
      database.prepare("SELECT status FROM mutations WHERE turn_id = ?").get(turnId)!.status,
      "RUNNING",
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("ordinary terminal mutations remain outside claim-owned permanent retention", () => {
  const database = openFixture();
  try {
    const matrix = LEGAL_MATRIX[0]!;
    const graph = seedExecutableGraph(database, matrix);
    insertOrdinaryMutation(database, graph, "TURN", "COMMITTED", uuid(72));
    database.prepare("UPDATE mutations SET status = 'RUNNING' WHERE turn_id = ?").run(uuid(72));
    assert.equal(
      database.prepare("SELECT status FROM mutations WHERE turn_id = ?").get(uuid(72))!.status,
      "RUNNING",
    );
    database.prepare("DELETE FROM mutations WHERE turn_id = ?").run(uuid(72));
    assert.equal(
      database.prepare("SELECT count(*) AS count FROM mutations WHERE turn_id = ?").get(uuid(72))!.count,
      0,
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("terminal child or route states and cross-purpose child use cannot authorize birth", () => {
  const rejected: readonly MatrixCase[] = [
    {
      purpose: "SCOPE_DRAIN",
      childKind: "DRAIN",
      childState: "RETIRED",
      routeState: "DRAINING",
    },
    {
      purpose: "SCOPE_DRAIN",
      childKind: "DRAIN",
      childState: "DRAINING",
      routeState: "ACTIVE",
    },
    {
      purpose: "STARTUP",
      childKind: "STARTUP_BATCH",
      childState: "ACTIVE",
      routeState: "PREPARED",
    },
    {
      purpose: "STARTUP",
      childKind: "STARTUP_BATCH",
      childState: "PREPARED",
      routeState: "DRAINING",
    },
    {
      purpose: "CLEANUP",
      childKind: "STARTUP_BATCH",
      childState: "PREPARED",
      routeState: "PREPARED",
    },
    {
      purpose: "SCOPE_DRAIN",
      childKind: "STARTUP_BATCH",
      childState: "PREPARED",
      routeState: "PREPARED",
    },
    {
      purpose: "STARTUP",
      childKind: "DRAIN",
      childState: "DRAINING",
      routeState: "DRAINING",
    },
  ];
  for (const matrix of rejected) {
    const database = openFixture();
    try {
      const graph = seedExecutableGraph(database, matrix);
      expectFailure(
        () => insertClaimOwnedMutation(database, matrix, graph),
        /claim-owned mutation is not executable/,
      );
      assert.equal(database.prepare("SELECT count(*) AS count FROM mutations").get()!.count, 0);
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }
});

test("installer requires the complete scope-recovery composition", () => {
  const database = openFixture({ installRecovery: false, installMutationLink: false });
  try {
    expectFailure(
      () => installMutationLinkAuthoritySchemaV12(database),
      /scope-claim recovery|objects are missing|mutation-link/,
    );
    assert.deepEqual(installedMutationLinkObjectNames(database), []);
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("installer rejects malformed mutations columns, checks, immediate FKs, and index", () => {
  const malformed: readonly FixtureOptions[] = [
    { sessionParentNoCase: true },
    { sessionParentNoCase: true, sessionParentKeyPermuted: true },
    {
      routeGenerationsSql: (sql) => sql
        .replace("route_id TEXT PRIMARY KEY,", "route_id TEXT COLLATE NOCASE PRIMARY KEY,")
        .replace(
          ") STRICT",
          ") STRICT;\nCREATE UNIQUE INDEX attacker_route_id_binary " +
            "ON route_generations(route_id COLLATE BINARY)",
        ),
    },
    {
      mutationsSql: (sql) => sql.replace(
        "scope_claim_scope_id TEXT,",
        "scope_claim_scope_id INTEGER,",
      ),
    },
    {
      mutationsSql: (sql) => sql.replace(
        "kind TEXT NOT NULL CHECK (kind IN ('TURN', 'ADMIN'))",
        "kind TEXT NOT NULL CHECK (kind IN ('TURN', 'ADMIN', 'OTHER'))",
      ),
    },
    ...(["kind", "purpose", "status", "phase"] as const).map((column) => ({
      mutationsSql: (sql: string) => sql.replace(
        column === "kind"
          ? "kind TEXT NOT NULL CHECK"
          : column === "phase"
            ? "phase TEXT,"
            : `${column} TEXT NOT NULL,`,
        column === "kind"
          ? "kind TEXT COLLATE NOCASE NOT NULL CHECK"
          : column === "phase"
            ? "phase TEXT COLLATE NOCASE,"
            : `${column} TEXT COLLATE NOCASE NOT NULL,`,
      ),
    })),
    {
      mutationsSql: (sql) => sql.replace(
        "purpose TEXT NOT NULL,",
        "purpose TEXT NOT NULL DEFAULT 'STARTUP',",
      ),
    },
    {
      mutationsSql: (sql) => sql.replace(
        "purpose TEXT NOT NULL,\n    status TEXT NOT NULL,",
        "status TEXT NOT NULL,\n    purpose TEXT NOT NULL,",
      ),
    },
    {
      mutationsSql: (sql) => sql.replace(
        "purpose TEXT NOT NULL,\n    status TEXT NOT NULL,",
        "purpose TEXT NOT NULL,\n    attacker_authority_text TEXT,\n    status TEXT NOT NULL,",
      ),
    },
    {
      mutationsSql: (sql) => sql.replace(
        "REFERENCES platform_session_execution(org_id, agent_id, session_id),",
        "REFERENCES platform_session_execution(org_id, agent_id, session_id) " +
          "DEFERRABLE INITIALLY DEFERRED,",
      ),
    },
    {
      mutationsSql: (sql) => sql.replace(
        "REFERENCES route_generations(route_id),",
        "REFERENCES route_generations(route_id) DEFERRABLE INITIALLY DEFERRED,",
      ),
    },
    {
      mutationsSql: (sql) => sql.replace(
        `scope_claim_id, scope_claim_epoch, scope_id, child_ordinal
    )
  ) STRICT`,
        `scope_claim_id, scope_claim_epoch, scope_id, child_ordinal
    ) DEFERRABLE INITIALLY DEFERRED
  ) STRICT`,
      ),
    },
    { createRunningIndex: false },
    {
      indexSql: (sql) => sql.replace(
        "ON mutations(org_id, agent_id, session_id)",
        "ON mutations(org_id COLLATE NOCASE, agent_id, session_id)",
      ),
    },
    {
      indexSql: (sql) => sql.replace(
        "ON mutations(org_id, agent_id, session_id)",
        "ON mutations(agent_id, org_id, session_id)",
      ),
    },
    {
      indexSql: (sql) => sql.replace(
        "WHERE status = 'RUNNING'",
        "WHERE status IN ('RUNNING', 'COMMITTING')",
      ),
    },
  ];
  for (const options of malformed) {
    const database = openFixture({ ...options, installMutationLink: false });
    try {
      expectFailure(
        () => installMutationLinkAuthoritySchemaV12(database),
        /schema-v12 mutation-link|schema-v12 mutations|incompatible|immediate|index/,
      );
      assert.deepEqual(installedMutationLinkObjectNames(database), []);
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }
});

test("TEMP table and TEMP trigger shadows are rejected before installation", () => {
  for (const installAttack of [
    (database: DatabaseSync) => database.exec("CREATE TEMP TABLE MuTaTiOnS(attacker TEXT)"),
    (database: DatabaseSync) => database.exec(`
      CREATE TEMP TRIGGER attacker_mutations_trigger
      BEFORE INSERT ON main.mutations BEGIN SELECT 1; END
    `),
  ]) {
    const database = openFixture({ installMutationLink: false });
    try {
      installAttack(database);
      expectFailure(
        () => installMutationLinkAuthoritySchemaV12(database),
        /rejects TEMP objects/,
      );
      assert.deepEqual(installedMutationLinkObjectNames(database), []);
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }
});

test("attached-schema authority objects are rejected before installation", () => {
  const database = openFixture({ installMutationLink: false });
  try {
    database.exec("ATTACH DATABASE ':memory:' AS attacker");
    database.exec("CREATE TABLE attacker.MUTATIONS(attacker TEXT)");
    expectFailure(
      () => installMutationLinkAuthoritySchemaV12(database),
      /rejects attached-schema authority objects/,
    );
    assert.deepEqual(installedMutationLinkObjectNames(database), []);
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("installer fails closed on every required writer PRAGMA", () => {
  for (const [pragma, value, expected] of [
    ["foreign_keys", 0, /foreign_keys = 1/],
    ["recursive_triggers", 0, /recursive_triggers = 1/],
    ["ignore_check_constraints", 1, /ignore_check_constraints = 0/],
    ["defer_foreign_keys", 1, /defer_foreign_keys = 0/],
    ["query_only", 1, /writer connection/],
  ] as const) {
    const database = openFixture({ installMutationLink: false });
    try {
      database.exec(`PRAGMA ${pragma} = ${value}`);
      expectFailure(() => installMutationLinkAuthoritySchemaV12(database), expected);
      assert.deepEqual(installedMutationLinkObjectNames(database), []);
    } finally {
      database.close();
    }
  }
});

test("installed assertion fails closed on structural PRAGMA drift", () => {
  for (const [pragma, value, expected] of [
    ["foreign_keys", 0, /foreign_keys = 1/],
    ["recursive_triggers", 0, /recursive_triggers = 1/],
    ["ignore_check_constraints", 1, /ignore_check_constraints = 0/],
    ["defer_foreign_keys", 1, /defer_foreign_keys = 0/],
  ] as const) {
    const database = openFixture();
    try {
      database.exec(`PRAGMA ${pragma} = ${value}`);
      expectFailure(() => assertMutationLinkAuthoritySchemaV12(database), expected);
    } finally {
      database.close();
    }
  }
});

test("sacrificial defer_foreign_keys control can postpone an immediate FK statement", () => {
  const database = openFixture({ installMutationLink: false });
  try {
    const matrix = LEGAL_MATRIX[0]!;
    const graph = seedExecutableGraph(database, matrix);
    database.exec("BEGIN IMMEDIATE; PRAGMA defer_foreign_keys = 1");
    insertClaimOwnedMutation(database, matrix, graph, { expectedRouteId: uuid(99) });
    assert.equal(database.prepare("SELECT count(*) AS count FROM mutations").get()!.count, 1);
    expectFailure(
      () => installMutationLinkAuthoritySchemaV12(database),
      /defer_foreign_keys = 0/,
    );
    assert.deepEqual(installedMutationLinkObjectNames(database), []);
    database.exec("ROLLBACK");
    assertNoForeignKeyViolations(database);
  } finally {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
  }
});

test("a mid-install collision rolls back triggers created in the installer savepoint", () => {
  const database = openFixture({ installMutationLink: false });
  try {
    database.exec(`
      CREATE TRIGGER mutations_scope_claim_parent_immutable
      BEFORE UPDATE ON mutations BEGIN SELECT 1; END
    `);
    database.exec("BEGIN IMMEDIATE");
    expectFailure(
      () => installMutationLinkAuthoritySchemaV12(database),
      /already exists/,
    );
    assert.equal(database.isTransaction, true);
    assert.deepEqual(installedMutationLinkObjectNames(database), [
      "mutations_scope_claim_parent_immutable",
    ]);
    database.prepare(
      "INSERT INTO platform_sessions(org_id, agent_id, session_id) VALUES ('sentinel', 'sentinel', 'sentinel')",
    ).run();
    assertNoForeignKeyViolations(database);
    database.exec("ROLLBACK");
    assert.equal(database.isTransaction, false);
  } finally {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
  }
});

test("the installer savepoint remains subordinate to the caller transaction", () => {
  const database = openFixture({ installMutationLink: false });
  try {
    database.exec("BEGIN IMMEDIATE");
    installMutationLinkAuthoritySchemaV12(database);
    assert.equal(installedMutationLinkObjectNames(database).length, 6);
    database.exec("ROLLBACK");
    assert.deepEqual(installedMutationLinkObjectNames(database), []);
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("exact assertion detects a missing or changed frozen trigger", () => {
  for (const attack of [
    (database: DatabaseSync) => database.exec(
      "DROP TRIGGER mutations_phase_monotonic",
    ),
    (database: DatabaseSync) => {
      database.exec("DROP TRIGGER mutations_phase_monotonic");
      database.exec(`
        CREATE TRIGGER mutations_phase_monotonic
        BEFORE UPDATE OF phase ON mutations BEGIN SELECT 1; END
      `);
    },
  ]) {
    const database = openFixture();
    try {
      attack(database);
      expectFailure(
        () => assertMutationLinkAuthoritySchemaV12(database),
        /triggers are missing|object mismatch/,
      );
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }
});

test("exact assertion rejects rogue auxiliaries in mutation-link-owned namespaces", () => {
  for (const attack of [
    (database: DatabaseSync) => database.exec(`
      CREATE TRIGGER mutations_phase_attacker
      AFTER INSERT ON mutations BEGIN SELECT 1; END
    `),
    (database: DatabaseSync) => database.exec(
      "CREATE INDEX mutations_authority_attacker ON mutations(purpose)",
    ),
    (database: DatabaseSync) => database.exec(`
      CREATE TRIGGER mutations_scope_claim_attacker_elsewhere
      AFTER INSERT ON route_generations BEGIN SELECT 1; END
    `),
  ]) {
    const database = openFixture();
    try {
      attack(database);
      expectFailure(
        () => assertMutationLinkAuthoritySchemaV12(database),
        /unexpected owned auxiliary objects/,
      );
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }
});

test("caller-owned non-slice mutation auxiliaries remain composable", () => {
  const database = openFixture();
  try {
    database.exec(`
      CREATE TRIGGER future_caller_mutations_trigger
      AFTER INSERT ON mutations BEGIN SELECT 1; END;
      CREATE INDEX future_caller_mutations_index ON mutations(purpose);
    `);
    assertMutationLinkAuthoritySchemaV12(database);
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("assertion refuses a graph with latent foreign-key violations", () => {
  const database = openFixture();
  try {
    const matrix = LEGAL_MATRIX[0]!;
    const graph = seedExecutableGraph(database, matrix);
    database.exec("PRAGMA foreign_keys = 0");
    database.prepare(
      "UPDATE route_generations SET session_id = 'missing-session' WHERE route_id = ?",
    ).run(graph.routeId);
    database.exec("PRAGMA foreign_keys = 1");
    assert.notDeepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
    expectFailure(
      () => assertMutationLinkAuthoritySchemaV12(database),
      /foreign key violations/,
    );
  } finally {
    database.close();
  }
});
