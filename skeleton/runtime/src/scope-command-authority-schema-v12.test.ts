import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import {
  assertScopeCommandAuthoritySchemaV12,
  installScopeCommandAuthoritySchemaV12,
  SCOPE_COMMAND_AUTHORITY_SCHEMA_V12_OBJECT_NAMES,
} from "./scope-command-authority-schema-v12.ts";

const DIGEST_A = "a".repeat(64);
const DIGEST_B = "b".repeat(64);
const VERIFIER = Buffer.alloc(32, 0x5a);

function uuid(value: number): string {
  return `00000000-0000-0000-0000-${value.toString(16).padStart(12, "0")}`;
}

function scope(value: number): string {
  return value.toString(16).padStart(32, "0");
}

function createParentStubs(
  database: DatabaseSync,
  transform: (sql: string) => string = (sql) => sql,
): void {
  database.exec(transform(`
    CREATE TABLE route_scopes (
      scope_id TEXT PRIMARY KEY,
      epoch INTEGER NOT NULL CHECK (epoch >= 0),
      state TEXT NOT NULL CHECK (state IN ('IDLE', 'PREPARING', 'ACTIVE', 'DRAINING')),
      current_batch_id TEXT,
      next_command_claim_epoch INTEGER NOT NULL DEFAULT 1
        CHECK (next_command_claim_epoch > 0),
      updated_at_ms INTEGER NOT NULL
    ) STRICT;

    CREATE TABLE route_batches (
      batch_id TEXT PRIMARY KEY,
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
      ) DEFERRABLE INITIALLY DEFERRED
    ) STRICT;

    CREATE TABLE scope_drains (
      drain_id TEXT PRIMARY KEY,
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
      ) DEFERRABLE INITIALLY DEFERRED
    ) STRICT;

    CREATE TABLE fleet_rotate_operation (
      operation_id TEXT PRIMARY KEY,
      scope_claim_id TEXT NOT NULL,
      scope_claim_epoch INTEGER NOT NULL,
      scope_id TEXT NOT NULL,
      scope_claim_kind TEXT NOT NULL CHECK (scope_claim_kind = 'ROTATE'),
      scope_claim_shape TEXT NOT NULL CHECK (scope_claim_shape = 'ROTATE_ACTIVE'),
      immutable_request_digest TEXT NOT NULL,
      executor_epoch INTEGER NOT NULL,
      executor_deployment_epoch INTEGER NOT NULL,
      executor_lease_owner_id TEXT NOT NULL,
      executor_lease_deadline_at_ms INTEGER NOT NULL,
      UNIQUE (
        operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
        scope_claim_shape, immutable_request_digest
      ),
      UNIQUE (
        operation_id, scope_claim_id, scope_claim_epoch, executor_epoch,
        executor_deployment_epoch, executor_lease_owner_id, executor_lease_deadline_at_ms
      )
    ) STRICT;

    CREATE TABLE fleet_rotate_child_ref (
      operation_id TEXT NOT NULL,
      scope_claim_id TEXT NOT NULL,
      scope_claim_epoch INTEGER NOT NULL,
      scope_id TEXT NOT NULL,
      scope_claim_kind TEXT NOT NULL CHECK (scope_claim_kind = 'ROTATE'),
      scope_claim_shape TEXT NOT NULL CHECK (scope_claim_shape = 'ROTATE_ACTIVE'),
      step_ordinal INTEGER NOT NULL CHECK (step_ordinal > 0),
      child_kind TEXT NOT NULL CHECK (child_kind IN ('SCOPE_CLAIM', 'STARTUP_BATCH', 'DRAIN')),
      child_authority_id TEXT NOT NULL,
      immutable_request_digest TEXT NOT NULL,
      creator_executor_epoch INTEGER NOT NULL,
      creator_deployment_epoch INTEGER NOT NULL,
      immutable_child_digest TEXT NOT NULL,
      PRIMARY KEY (operation_id, step_ordinal),
      UNIQUE (child_kind, child_authority_id),
      UNIQUE (
        operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
        scope_claim_shape, step_ordinal, child_kind, child_authority_id
      ),
      UNIQUE (
        operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
        scope_claim_shape, step_ordinal, child_kind, child_authority_id,
        immutable_request_digest, creator_executor_epoch, creator_deployment_epoch,
        immutable_child_digest
      )
    ) STRICT;
  `));
}

function openFixture(options: {
  readonly foreignKeys?: 0 | 1;
  readonly recursiveTriggers?: 0 | 1;
  readonly install?: boolean;
  readonly parentTransform?: (sql: string) => string;
} = {}): DatabaseSync {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec(`
    PRAGMA foreign_keys = ${options.foreignKeys ?? 1};
    PRAGMA recursive_triggers = ${options.recursiveTriggers ?? 1};
  `);
  createParentStubs(database, options.parentTransform ?? ((sql) => sql));
  if (options.install ?? true) installScopeCommandAuthoritySchemaV12(database);
  return database;
}

function replaceLifecycleChildRefTable(
  database: DatabaseSync,
  transform: (sql: string) => string,
): void {
  const row = database.prepare(
    `SELECT sql FROM sqlite_schema
     WHERE type = 'table' AND name = 'fleet_scope_lifecycle_child_ref'`,
  ).get() as { readonly sql?: unknown } | undefined;
  if (typeof row?.sql !== "string") {
    assert.fail("the installed lifecycle-child table must retain its DDL");
  }
  const originalSql = row.sql;
  const replacementSql = transform(originalSql);
  assert.notEqual(replacementSql, originalSql, "the red control must change the owned table DDL");

  database.exec("PRAGMA foreign_keys = OFF");
  try {
    database.exec("DROP TABLE fleet_scope_lifecycle_child_ref");
    database.exec(replacementSql);
  } finally {
    database.exec("PRAGMA foreign_keys = ON");
  }
  assert.equal(database.prepare("PRAGMA foreign_keys").get()!.foreign_keys, 1);
}

type ClaimSeed = Readonly<{
  claimId: string;
  scopeId: string;
  claimEpoch: number;
  kind: "UP" | "DOWN" | "ROTATE";
  claimShape:
    | "UP_FROM_IDLE"
    | "UP_ACTIVE_ENSURE"
    | "DOWN_ACTIVE_DRAIN"
    | "DOWN_ACTIVE_WAIT"
    | "ROTATE_ACTIVE";
  commandId: string;
  acceptedScopeState: "IDLE" | "ACTIVE";
  acceptedBatchId: string | null;
  noLifecycleChildMode: "ACTIVE_ENSURE" | "WAITING_FOR_MUTATIONS" | null;
  initialChildOrdinal: number | null;
  initialChildKind: "STARTUP_BATCH" | "DRAIN" | null;
  initialChildAuthorityId: string | null;
  rotateOperationId: string | null;
  rotateStepOrdinal: number | null;
  rotateScopeClaimId: string | null;
  rotateScopeClaimEpoch: number | null;
  rotateScopeId: string | null;
  rotateScopeClaimKind: "ROTATE" | null;
  rotateScopeClaimShape: "ROTATE_ACTIVE" | null;
  rotateImmutableRequestDigest: string | null;
  rotateChildKind: "SCOPE_CLAIM" | null;
  rotateChildAuthorityId: string | null;
  rotateCreatorExecutorEpoch: number | null;
  rotateCreatorDeploymentEpoch: number | null;
  rotateImmutableChildDigest: string | null;
}>;

type ClaimPersistence = Readonly<{
  immutableRequestDigest?: string;
  leaseVerifier?: Uint8Array | string;
  leaseDeadlineAtMs?: number;
  state?: "RUNNING" | "RELEASED";
  releaseReason?: "SUCCEEDED" | "FAILED" | "EXPIRED_NO_EFFECT" | "CHILD_TERMINAL" | null;
  createdAtMs?: number;
  releasedAtMs?: number | null;
}>;

const INSERT_CLAIM_SQL = `
  INSERT INTO fleet_scope_command_claim (
    claim_id, scope_id, claim_epoch, kind, claim_shape, command_id,
    immutable_request_digest, accepted_scope_state, accepted_scope_epoch,
    accepted_batch_id, no_lifecycle_child_mode, initial_child_ordinal,
    initial_child_kind, initial_child_authority_id,
    rotate_operation_id, rotate_step_ordinal, rotate_scope_claim_id,
    rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind,
    rotate_scope_claim_shape, rotate_immutable_request_digest, rotate_child_kind,
    rotate_child_authority_id, rotate_creator_executor_epoch,
    rotate_creator_deployment_epoch, rotate_immutable_child_digest,
    created_deployment_epoch, owner_epoch, owner_deployment_epoch,
    close_turn_admission, close_non_lifecycle_admin_admission,
    lease_owner_id, lease_verifier, lease_deadline_at_ms,
    state, release_reason, created_at_ms, released_at_ms
  ) VALUES (
    :claim_id, :scope_id, :claim_epoch, :kind, :claim_shape, :command_id,
    :immutable_request_digest, :accepted_scope_state, 1,
    :accepted_batch_id, :no_lifecycle_child_mode, :initial_child_ordinal,
    :initial_child_kind, :initial_child_authority_id,
    :rotate_operation_id, :rotate_step_ordinal, :rotate_scope_claim_id,
    :rotate_scope_claim_epoch, :rotate_scope_id, :rotate_scope_claim_kind,
    :rotate_scope_claim_shape, :rotate_immutable_request_digest, :rotate_child_kind,
    :rotate_child_authority_id, :rotate_creator_executor_epoch,
    :rotate_creator_deployment_epoch, :rotate_immutable_child_digest,
    1, 1, 1, 1, 1, 'scope-controller', :lease_verifier, :lease_deadline_at_ms,
    :state, :release_reason, :created_at_ms, :released_at_ms
  )
`;

function insertClaim(
  database: DatabaseSync,
  seed: ClaimSeed,
  persistence: ClaimPersistence = {},
): void {
  database.prepare(INSERT_CLAIM_SQL).run({
    claim_id: seed.claimId,
    scope_id: seed.scopeId,
    claim_epoch: seed.claimEpoch,
    kind: seed.kind,
    claim_shape: seed.claimShape,
    command_id: seed.commandId,
    immutable_request_digest: persistence.immutableRequestDigest ?? DIGEST_A,
    accepted_scope_state: seed.acceptedScopeState,
    accepted_batch_id: seed.acceptedBatchId,
    no_lifecycle_child_mode: seed.noLifecycleChildMode,
    initial_child_ordinal: seed.initialChildOrdinal,
    initial_child_kind: seed.initialChildKind,
    initial_child_authority_id: seed.initialChildAuthorityId,
    rotate_operation_id: seed.rotateOperationId,
    rotate_step_ordinal: seed.rotateStepOrdinal,
    rotate_scope_claim_id: seed.rotateScopeClaimId,
    rotate_scope_claim_epoch: seed.rotateScopeClaimEpoch,
    rotate_scope_id: seed.rotateScopeId,
    rotate_scope_claim_kind: seed.rotateScopeClaimKind,
    rotate_scope_claim_shape: seed.rotateScopeClaimShape,
    rotate_immutable_request_digest: seed.rotateImmutableRequestDigest,
    rotate_child_kind: seed.rotateChildKind,
    rotate_child_authority_id: seed.rotateChildAuthorityId,
    rotate_creator_executor_epoch: seed.rotateCreatorExecutorEpoch,
    rotate_creator_deployment_epoch: seed.rotateCreatorDeploymentEpoch,
    rotate_immutable_child_digest: seed.rotateImmutableChildDigest,
    lease_verifier: persistence.leaseVerifier ?? VERIFIER,
    lease_deadline_at_ms: persistence.leaseDeadlineAtMs ?? 10_000,
    state: persistence.state ?? "RUNNING",
    release_reason: persistence.releaseReason ?? null,
    created_at_ms: persistence.createdAtMs ?? 100,
    released_at_ms: persistence.releasedAtMs ?? null,
  });
}

function ordinaryClaim(input: {
  readonly claimId: string;
  readonly scopeId: string;
  readonly kind: "UP" | "DOWN";
  readonly shape: "UP_FROM_IDLE" | "UP_ACTIVE_ENSURE" | "DOWN_ACTIVE_DRAIN" | "DOWN_ACTIVE_WAIT";
  readonly childId?: string;
}): ClaimSeed {
  const immediate = input.shape === "UP_FROM_IDLE" || input.shape === "DOWN_ACTIVE_DRAIN";
  const activeEnsure = input.shape === "UP_ACTIVE_ENSURE";
  const waiting = input.shape === "DOWN_ACTIVE_WAIT";
  return Object.freeze({
    claimId: input.claimId,
    scopeId: input.scopeId,
    claimEpoch: 1,
    kind: input.kind,
    claimShape: input.shape,
    commandId: uuid(Number.parseInt(input.claimId.slice(-6), 16) + 10_000),
    acceptedScopeState: input.shape === "UP_FROM_IDLE" ? "IDLE" : "ACTIVE",
    acceptedBatchId: input.shape === "UP_FROM_IDLE" ? null : uuid(900_000),
    noLifecycleChildMode: activeEnsure
      ? "ACTIVE_ENSURE"
      : waiting
        ? "WAITING_FOR_MUTATIONS"
        : null,
    initialChildOrdinal: immediate ? 1 : null,
    initialChildKind: input.shape === "UP_FROM_IDLE"
      ? "STARTUP_BATCH"
      : input.shape === "DOWN_ACTIVE_DRAIN"
        ? "DRAIN"
        : null,
    initialChildAuthorityId: immediate ? (input.childId ?? null) : null,
    rotateOperationId: null,
    rotateStepOrdinal: null,
    rotateScopeClaimId: null,
    rotateScopeClaimEpoch: null,
    rotateScopeId: null,
    rotateScopeClaimKind: null,
    rotateScopeClaimShape: null,
    rotateImmutableRequestDigest: null,
    rotateChildKind: null,
    rotateChildAuthorityId: null,
    rotateCreatorExecutorEpoch: null,
    rotateCreatorDeploymentEpoch: null,
    rotateImmutableChildDigest: null,
  });
}

function rotateClaim(input: {
  readonly claimId: string;
  readonly scopeId: string;
  readonly operationId: string;
}): ClaimSeed {
  return Object.freeze({
    claimId: input.claimId,
    scopeId: input.scopeId,
    claimEpoch: 1,
    kind: "ROTATE",
    claimShape: "ROTATE_ACTIVE",
    commandId: input.operationId,
    acceptedScopeState: "ACTIVE",
    acceptedBatchId: uuid(900_001),
    noLifecycleChildMode: null,
    initialChildOrdinal: null,
    initialChildKind: null,
    initialChildAuthorityId: null,
    rotateOperationId: input.operationId,
    rotateStepOrdinal: 1,
    rotateScopeClaimId: input.claimId,
    rotateScopeClaimEpoch: 1,
    rotateScopeId: input.scopeId,
    rotateScopeClaimKind: "ROTATE",
    rotateScopeClaimShape: "ROTATE_ACTIVE",
    rotateImmutableRequestDigest: DIGEST_A,
    rotateChildKind: "SCOPE_CLAIM",
    rotateChildAuthorityId: input.claimId,
    rotateCreatorExecutorEpoch: 1,
    rotateCreatorDeploymentEpoch: 1,
    rotateImmutableChildDigest: DIGEST_B,
  });
}

function insertScope(database: DatabaseSync, scopeId: string, state: "IDLE" | "ACTIVE"): void {
  database.prepare(
    `INSERT INTO route_scopes(
       scope_id, epoch, state, current_batch_id, next_command_claim_epoch, updated_at_ms
     ) VALUES (?, 1, ?, ?, 2, 1)`,
  ).run(scopeId, state, state === "ACTIVE" ? uuid(900_000) : null);
}

function insertBatch(
  database: DatabaseSync,
  input: { claimId: string; scopeId: string; batchId: string; ordinal?: number; rotate?: boolean },
): void {
  database.prepare(
    `INSERT INTO route_batches(
       batch_id, scope_id, scope_claim_id, scope_claim_epoch, scope_claim_kind,
       scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind, state
     ) VALUES (?, ?, ?, 1, ?, ?, ?, 'STARTUP_BATCH', 'PREPARED')`,
  ).run(
    input.batchId,
    input.scopeId,
    input.claimId,
    input.rotate ? "ROTATE" : "UP",
    input.rotate ? "ROTATE_ACTIVE" : "UP_FROM_IDLE",
    input.ordinal ?? 1,
  );
}

function insertDrain(
  database: DatabaseSync,
  input: {
    claimId: string;
    scopeId: string;
    drainId: string;
    ordinal?: number;
    rotate?: boolean;
    waiting?: boolean;
  },
): void {
  database.prepare(
    `INSERT INTO scope_drains(
       drain_id, scope_id, scope_claim_id, scope_claim_epoch, scope_claim_kind,
       scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind, state
     ) VALUES (?, ?, ?, 1, ?, ?, ?, 'DRAIN', 'DRAINING')`,
  ).run(
    input.drainId,
    input.scopeId,
    input.claimId,
    input.rotate ? "ROTATE" : "DOWN",
    input.rotate ? "ROTATE_ACTIVE" : input.waiting ? "DOWN_ACTIVE_WAIT" : "DOWN_ACTIVE_DRAIN",
    input.ordinal ?? 1,
  );
}

function insertLifecycleRef(database: DatabaseSync, input: {
  readonly claimId: string;
  readonly scopeId: string;
  readonly childId: string;
  readonly childKind: "STARTUP_BATCH" | "DRAIN";
  readonly shape: "UP_FROM_IDLE" | "DOWN_ACTIVE_DRAIN" | "DOWN_ACTIVE_WAIT" | "ROTATE_ACTIVE";
  readonly ordinal?: number;
  readonly operationId?: string;
}): void {
  database.prepare(
    `INSERT INTO fleet_scope_lifecycle_child_ref(
       scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape,
       child_ordinal, child_kind, child_authority_id, rotate_operation_id,
       batch_id, drain_id, created_at_ms
     ) VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, 101)`,
  ).run(
    input.claimId,
    input.scopeId,
    input.shape === "UP_FROM_IDLE" ? "UP" : input.shape === "ROTATE_ACTIVE" ? "ROTATE" : "DOWN",
    input.shape,
    input.ordinal ?? 1,
    input.childKind,
    input.childId,
    input.operationId ?? null,
    input.childKind === "STARTUP_BATCH" ? input.childId : null,
    input.childKind === "DRAIN" ? input.childId : null,
  );
}

function insertRotateOperation(
  database: DatabaseSync,
  input: {
    readonly operationId: string;
    readonly claimId: string;
    readonly scopeId: string;
    readonly requestDigest?: string;
    readonly deadlineAtMs?: number;
  },
): void {
  database.prepare(
    `INSERT INTO fleet_rotate_operation(
       operation_id, scope_claim_id, scope_claim_epoch, scope_id,
       scope_claim_kind, scope_claim_shape, immutable_request_digest,
       executor_epoch, executor_deployment_epoch, executor_lease_owner_id,
       executor_lease_deadline_at_ms
     ) VALUES (?, ?, 1, ?, 'ROTATE', 'ROTATE_ACTIVE', ?, 1, 1, 'scope-controller', ?)`,
  ).run(
    input.operationId,
    input.claimId,
    input.scopeId,
    input.requestDigest ?? DIGEST_A,
    input.deadlineAtMs ?? 10_000,
  );
}

function insertRotateChildRef(database: DatabaseSync, input: {
  readonly operationId: string;
  readonly claimId: string;
  readonly scopeId: string;
  readonly ordinal: number;
  readonly kind: "SCOPE_CLAIM" | "STARTUP_BATCH" | "DRAIN";
  readonly childId: string;
  readonly childDigest?: string;
}): void {
  database.prepare(
    `INSERT INTO fleet_rotate_child_ref(
       operation_id, scope_claim_id, scope_claim_epoch, scope_id,
       scope_claim_kind, scope_claim_shape, step_ordinal, child_kind,
       child_authority_id, immutable_request_digest, creator_executor_epoch,
       creator_deployment_epoch, immutable_child_digest
     ) VALUES (?, ?, 1, ?, 'ROTATE', 'ROTATE_ACTIVE', ?, ?, ?, ?, 1, 1, ?)`,
  ).run(
    input.operationId,
    input.claimId,
    input.scopeId,
    input.ordinal,
    input.kind,
    input.childId,
    DIGEST_A,
    input.childDigest ?? (input.kind === "SCOPE_CLAIM" ? DIGEST_B : DIGEST_A),
  );
}

function transaction(database: DatabaseSync, action: () => void): void {
  database.exec("BEGIN IMMEDIATE");
  try {
    action();
    database.exec("COMMIT");
  } catch (error) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw error;
  }
}

function expectFailure(action: () => void, pattern: RegExp): void {
  assert.throws(action, (error: unknown) => error instanceof Error && pattern.test(error.message));
}

function expectCommitFailure(database: DatabaseSync, action: () => void): void {
  database.exec("BEGIN IMMEDIATE");
  try {
    action();
    expectFailure(() => database.exec("COMMIT"), /foreign key constraint failed/i);
  } finally {
    if (database.isTransaction) database.exec("ROLLBACK");
  }
}

function assertNoForeignKeyViolations(database: DatabaseSync): void {
  assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
}

test("the scope-command fragment requires both authority pragmas and a writer", () => {
  for (const options of [
    { foreignKeys: 0 as const, recursiveTriggers: 1 as const, expected: /foreign_keys = 1/ },
    { foreignKeys: 1 as const, recursiveTriggers: 0 as const, expected: /recursive_triggers = 1/ },
  ]) {
    const database = openFixture({ ...options, install: false });
    try {
      expectFailure(() => installScopeCommandAuthoritySchemaV12(database), options.expected);
      assert.equal(
        database.prepare(
          "SELECT count(*) AS count FROM sqlite_schema WHERE name = 'fleet_scope_command_claim'",
        ).get()!.count,
        0,
      );
    } finally {
      database.close();
    }
  }

  const database = openFixture({ install: false });
  try {
    database.exec("PRAGMA query_only = ON");
    expectFailure(() => installScopeCommandAuthoritySchemaV12(database), /requires a writer/);
  } finally {
    database.close();
  }

  const ignoredChecks = openFixture({ install: false });
  try {
    ignoredChecks.exec("PRAGMA ignore_check_constraints = ON");
    expectFailure(
      () => installScopeCommandAuthoritySchemaV12(ignoredChecks),
      /ignore_check_constraints = 0/,
    );
    assert.equal(
      ignoredChecks.prepare(
        "SELECT count(*) AS count FROM sqlite_schema WHERE name = 'fleet_scope_command_claim'",
      ).get()!.count,
      0,
    );
  } finally {
    ignoredChecks.close();
  }

  const driftedChecks = openFixture();
  try {
    driftedChecks.exec("PRAGMA ignore_check_constraints = ON");
    expectFailure(
      () => assertScopeCommandAuthoritySchemaV12(driftedChecks),
      /ignore_check_constraints = 0/,
    );
  } finally {
    driftedChecks.close();
  }
});

test("an attached STRICT namesake cannot bless a non-STRICT main parent", () => {
  const database = openFixture({ install: false });
  try {
    database.exec(`
      DROP TABLE route_scopes;
      CREATE TABLE route_scopes (
        scope_id TEXT NOT NULL PRIMARY KEY,
        epoch INTEGER NOT NULL CHECK (epoch >= 0),
        state TEXT NOT NULL CHECK (state IN ('IDLE', 'PREPARING', 'ACTIVE', 'DRAINING')),
        current_batch_id TEXT,
        next_command_claim_epoch INTEGER NOT NULL DEFAULT 1
          CHECK (next_command_claim_epoch > 0),
        updated_at_ms INTEGER NOT NULL
      );
      ATTACH DATABASE ':memory:' AS parent_decoy;
      CREATE TABLE parent_decoy.route_scopes (sentinel TEXT) STRICT;
    `);
    expectFailure(
      () => installScopeCommandAuthoritySchemaV12(database),
      /main parent route_scopes must be STRICT|parent route_scopes must be STRICT/i,
    );
    assert.equal(
      database.prepare(
        "SELECT count(*) AS count FROM sqlite_schema WHERE name = 'fleet_scope_command_claim'",
      ).get()!.count,
      0,
    );
  } finally {
    database.close();
  }
});

test("a quoted-identifier decoy cannot counterfeit a deferred parent foreign key", () => {
  const expectedDeferredFragment =
    "foreignkey(scope_claim_id,scope_claim_epoch,scope_id,scope_claim_kind," +
    "scope_claim_shape,scope_claim_child_ordinal,scope_claim_child_kind,batch_id)" +
    "referencesfleet_scope_lifecycle_child_ref(scope_claim_id,scope_claim_epoch,scope_id," +
    "scope_claim_kind,scope_claim_shape,child_ordinal,child_kind,child_authority_id)" +
    "deferrableinitiallydeferred";
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableDoubleQuotedStringLiterals: false,
  });
  try {
    database.exec("PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON;");
    createParentStubs(database, (sql) => sql
      .replace(
        "      state TEXT NOT NULL CHECK (state IN ('PREPARED', 'CLEANING', 'ACTIVE', 'ABORTED')),",
        `      "${expectedDeferredFragment}" TEXT,\n` +
          "      state TEXT NOT NULL CHECK (state IN ('PREPARED', 'CLEANING', 'ACTIVE', 'ABORTED')),")
      .replace(
        "      ) DEFERRABLE INITIALLY DEFERRED\n    ) STRICT;",
        "      )\n    ) STRICT;",
      ));

    expectFailure(
      () => installScopeCommandAuthoritySchemaV12(database),
      /lacks its deferred lifecycle FK/,
    );
    assert.equal(
      database.prepare(
        "SELECT count(*) AS count FROM sqlite_schema WHERE name = 'fleet_scope_command_claim'",
      ).get()!.count,
      0,
    );
  } finally {
    database.close();
  }
});

test("a single-quoted literal decoy cannot counterfeit a deferred parent foreign key", () => {
  const expectedDeferredFragment =
    "foreignkey(scope_claim_id,scope_claim_epoch,scope_id,scope_claim_kind," +
    "scope_claim_shape,scope_claim_child_ordinal,scope_claim_child_kind,batch_id)" +
    "referencesfleet_scope_lifecycle_child_ref(scope_claim_id,scope_claim_epoch,scope_id," +
    "scope_claim_kind,scope_claim_shape,child_ordinal,child_kind,child_authority_id)" +
    "deferrableinitiallydeferred";
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableDoubleQuotedStringLiterals: false,
  });
  try {
    database.exec("PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON;");
    createParentStubs(database, (sql) => sql
      .replace(
        "      state TEXT NOT NULL CHECK (state IN ('PREPARED', 'CLEANING', 'ACTIVE', 'ABORTED')),",
        "      deferred_fk_decoy TEXT DEFAULT '" + expectedDeferredFragment + "',\n" +
          "      state TEXT NOT NULL CHECK (state IN ('PREPARED', 'CLEANING', 'ACTIVE', 'ABORTED')),")
      .replace(
        "      ) DEFERRABLE INITIALLY DEFERRED\n    ) STRICT;",
        "      )\n    ) STRICT;",
      ));

    expectFailure(
      () => installScopeCommandAuthoritySchemaV12(database),
      /lacks its deferred lifecycle FK/,
    );
    assert.equal(
      database.prepare(
        "SELECT count(*) AS count FROM sqlite_schema WHERE name = 'fleet_scope_command_claim'",
      ).get()!.count,
      0,
    );
  } finally {
    database.close();
  }
});

test("a bare-CR line-comment decoy cannot counterfeit a deferred parent foreign key", () => {
  const expectedDeferredFragment =
    "FOREIGN KEY (scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, " +
    "scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind, batch_id) " +
    "REFERENCES fleet_scope_lifecycle_child_ref (scope_claim_id, scope_claim_epoch, " +
    "scope_id, scope_claim_kind, scope_claim_shape, child_ordinal, child_kind, " +
    "child_authority_id) DEFERRABLE INITIALLY DEFERRED";
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableDoubleQuotedStringLiterals: false,
  });
  try {
    database.exec("PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON;");
    createParentStubs(database, (sql) => sql
      .replace(
        "      state TEXT NOT NULL CHECK (state IN ('PREPARED', 'CLEANING', 'ACTIVE', 'ABORTED')),",
        "      -- deferred FK decoy\r" + expectedDeferredFragment + "\n" +
          "      state TEXT NOT NULL CHECK (state IN ('PREPARED', 'CLEANING', 'ACTIVE', 'ABORTED')),")
      .replace(
        "      ) DEFERRABLE INITIALLY DEFERRED\n    ) STRICT;",
        "      )\n    ) STRICT;",
      ));

    const storedParent = database.prepare(
      "SELECT sql FROM sqlite_schema WHERE type = 'table' AND name = 'route_batches'",
    ).get() as { readonly sql: string };
    assert.ok(
      storedParent.sql.includes(`\r${expectedDeferredFragment}\n`),
      "the red control must retain the complete expected fragment after bare CR inside --",
    );

    expectFailure(
      () => installScopeCommandAuthoritySchemaV12(database),
      /lacks its deferred lifecycle FK/,
    );
    assert.equal(
      database.prepare(
        "SELECT count(*) AS count FROM sqlite_schema WHERE name = 'fleet_scope_command_claim'",
      ).get()!.count,
      0,
    );
  } finally {
    database.close();
  }
});

test("the exact assertion rejects every unlisted trigger or index on its owned tables", () => {
  for (const statement of [
    "CREATE INDEX unexpected_scope_claim_state_index ON fleet_scope_command_claim(state)",
    "CREATE INDEX unexpected_scope_child_kind_index ON fleet_scope_lifecycle_child_ref(child_kind)",
    "CREATE TRIGGER unexpected_scope_claim_trigger " +
      "BEFORE UPDATE ON fleet_scope_command_claim BEGIN SELECT 1; END",
    "CREATE TRIGGER unexpected_scope_child_trigger " +
      "BEFORE UPDATE ON fleet_scope_lifecycle_child_ref BEGIN SELECT 1; END",
    "CREATE TRIGGER unexpected_case_varied_scope_trigger " +
      "BEFORE UPDATE ON FLEET_SCOPE_COMMAND_CLAIM BEGIN SELECT 1; END",
  ]) {
    const database = openFixture();
    try {
      assert.ok(
        (database.prepare(
          "SELECT count(*) AS count FROM sqlite_schema " +
            "WHERE type = 'index' " +
            "AND tbl_name IN ('fleet_scope_command_claim', 'fleet_scope_lifecycle_child_ref') " +
            "AND sql IS NULL",
        ).get()!.count as number) > 0,
        "SQLite-owned autoindexes must remain outside the explicit-object manifest",
      );
      database.exec(statement);
      expectFailure(
        () => assertScopeCommandAuthoritySchemaV12(database),
        /unexpected owned auxiliary objects/,
      );
    } finally {
      database.close();
    }
  }
});

test("TEMP objects cannot shadow or attach to scope-command authority tables", () => {
  for (const statement of [
    "CREATE TEMP TABLE FLEET_SCOPE_COMMAND_CLAIM (claim_id TEXT)",
    `CREATE TEMP TRIGGER unexpected_temp_scope_trigger
       BEFORE UPDATE ON main.fleet_scope_lifecycle_child_ref BEGIN SELECT 1; END`,
  ]) {
    const database = openFixture();
    try {
      database.exec(statement);
      expectFailure(
        () => assertScopeCommandAuthoritySchemaV12(database),
        /rejects TEMP objects/,
      );
    } finally {
      database.close();
    }
  }
});

test("a NOCASE parent key plus an extra BINARY UNIQUE cannot spoof byte identity", () => {
  for (const [tableName, column, expected] of [
    ["route_batches", "batch_id", /lacks unique \(batch_id, scope_id/],
    ["scope_drains", "drain_id", /lacks unique \(drain_id, scope_id/],
  ] as const) {
    const database = new DatabaseSync(":memory:", {
      allowExtension: false,
      enableDoubleQuotedStringLiterals: false,
    });
    try {
      database.exec("PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON;");
      createParentStubs(database, (sql) => sql.replace(
        `      ${column} TEXT PRIMARY KEY,`,
        `      ${column} TEXT COLLATE NOCASE PRIMARY KEY,`,
      ));
      database.exec(`
        CREATE UNIQUE INDEX attacker_extra_binary_${column}
        ON ${tableName}(
          ${column} COLLATE BINARY, scope_id COLLATE BINARY,
          scope_claim_id COLLATE BINARY, scope_claim_epoch COLLATE BINARY,
          scope_claim_kind COLLATE BINARY, scope_claim_shape COLLATE BINARY,
          scope_claim_child_ordinal COLLATE BINARY,
          scope_claim_child_kind COLLATE BINARY
        )
      `);
      expectFailure(() => installScopeCommandAuthoritySchemaV12(database), expected);
      assert.equal(
        database.prepare(
          "SELECT count(*) AS count FROM sqlite_schema WHERE name = 'fleet_scope_command_claim'",
        ).get()!.count,
        0,
      );
    } finally {
      database.close();
    }
  }
});

test("caller-owned NOCASE terminal states cannot satisfy BINARY child release", () => {
  for (const childKind of ["STARTUP_BATCH", "DRAIN"] as const) {
    const database = new DatabaseSync(":memory:", {
      allowExtension: false,
      enableDoubleQuotedStringLiterals: false,
    });
    try {
      database.exec("PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON;");
      createParentStubs(database, (sql) => childKind === "STARTUP_BATCH"
        ? sql.replace(
          "state TEXT NOT NULL CHECK (state IN ('PREPARED', 'CLEANING', 'ACTIVE', 'ABORTED'))",
          "state TEXT COLLATE NOCASE NOT NULL " +
            "CHECK (state IN ('PREPARED', 'CLEANING', 'ACTIVE', 'ABORTED'))",
        )
        : sql.replace(
          "state TEXT NOT NULL CHECK (state IN ('DRAINING', 'RETIRED'))",
          "state TEXT COLLATE NOCASE NOT NULL CHECK (state IN ('DRAINING', 'RETIRED'))",
        ));
      installScopeCommandAuthoritySchemaV12(database);

      const scopeId = childKind === "STARTUP_BATCH" ? scope(801) : scope(802);
      const claimId = childKind === "STARTUP_BATCH" ? uuid(801) : uuid(802);
      const childId = childKind === "STARTUP_BATCH" ? uuid(811) : uuid(812);
      insertScope(database, scopeId, childKind === "STARTUP_BATCH" ? "IDLE" : "ACTIVE");
      transaction(database, () => {
        insertClaim(database, ordinaryClaim({
          claimId,
          scopeId,
          kind: childKind === "STARTUP_BATCH" ? "UP" : "DOWN",
          shape: childKind === "STARTUP_BATCH" ? "UP_FROM_IDLE" : "DOWN_ACTIVE_DRAIN",
          childId,
        }));
        if (childKind === "STARTUP_BATCH") {
          insertBatch(database, { claimId, scopeId, batchId: childId });
        } else {
          insertDrain(database, { claimId, scopeId, drainId: childId });
        }
        insertLifecycleRef(database, {
          claimId,
          scopeId,
          childId,
          childKind,
          shape: childKind === "STARTUP_BATCH" ? "UP_FROM_IDLE" : "DOWN_ACTIVE_DRAIN",
        });
      });
      database.prepare(
        childKind === "STARTUP_BATCH"
          ? "UPDATE route_batches SET state = 'active' WHERE batch_id = ?"
          : "UPDATE scope_drains SET state = 'retired' WHERE drain_id = ?",
      ).run(childId);
      expectFailure(
        () => database.prepare(
          `UPDATE fleet_scope_command_claim
           SET state = 'RELEASED', release_reason = 'CHILD_TERMINAL', released_at_ms = 200
           WHERE claim_id = ?`,
        ).run(claimId),
        /linked lifecycle child is not terminal/,
      );
      assert.equal(
        database.prepare(
          "SELECT state FROM fleet_scope_command_claim WHERE claim_id = ?",
        ).get(claimId)!.state,
        "RUNNING",
      );
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  }
});

test("the mutation-link lifecycle-child parent key is exact ordered BINARY authority", () => {
  const exactUnique =
    "UNIQUE (scope_claim_id, scope_claim_epoch, scope_id, child_ordinal)";
  const expected = /fleet_scope_lifecycle_child_ref lacks unique \(scope_claim_id, scope_claim_epoch, scope_id, child_ordinal\)/;
  const cases = [
    {
      name: "missing",
      transform: (sql: string) => sql.replace(`,\n    ${exactUnique}`, ""),
    },
    {
      name: "wrong order",
      transform: (sql: string) => sql.replace(
        exactUnique,
        "UNIQUE (scope_claim_id, scope_id, scope_claim_epoch, child_ordinal)",
      ),
    },
    {
      name: "NOCASE",
      transform: (sql: string) => sql.replace(
        "scope_id TEXT NOT NULL,",
        "scope_id TEXT COLLATE NOCASE NOT NULL,",
      ),
    },
  ] as const;

  for (const redControl of cases) {
    const database = openFixture();
    try {
      replaceLifecycleChildRefTable(database, redControl.transform);
      expectFailure(
        () => assertScopeCommandAuthoritySchemaV12(database),
        expected,
      );
    } catch (error) {
      assert.fail(`${redControl.name} red control failed unexpectedly: ${String(error)}`);
    } finally {
      database.close();
    }
  }
});

test("all five claim shapes commit only with their exact mandatory authority graph", () => {
  const database = openFixture();
  try {
    const upScope = scope(1);
    const ensureScope = scope(2);
    const drainScope = scope(3);
    const waitScope = scope(4);
    const rotateScope = scope(5);
    insertScope(database, upScope, "IDLE");
    insertScope(database, ensureScope, "ACTIVE");
    insertScope(database, drainScope, "ACTIVE");
    insertScope(database, waitScope, "ACTIVE");
    insertScope(database, rotateScope, "ACTIVE");

    const upClaim = uuid(1);
    const upBatch = uuid(101);
    transaction(database, () => {
      insertClaim(database, ordinaryClaim({
        claimId: upClaim,
        scopeId: upScope,
        kind: "UP",
        shape: "UP_FROM_IDLE",
        childId: upBatch,
      }));
      insertBatch(database, { claimId: upClaim, scopeId: upScope, batchId: upBatch });
      insertLifecycleRef(database, {
        claimId: upClaim,
        scopeId: upScope,
        childId: upBatch,
        childKind: "STARTUP_BATCH",
        shape: "UP_FROM_IDLE",
      });
    });

    insertClaim(database, ordinaryClaim({
      claimId: uuid(2),
      scopeId: ensureScope,
      kind: "UP",
      shape: "UP_ACTIVE_ENSURE",
    }));

    const downClaim = uuid(3);
    const drain = uuid(103);
    transaction(database, () => {
      insertClaim(database, ordinaryClaim({
        claimId: downClaim,
        scopeId: drainScope,
        kind: "DOWN",
        shape: "DOWN_ACTIVE_DRAIN",
        childId: drain,
      }));
      insertDrain(database, { claimId: downClaim, scopeId: drainScope, drainId: drain });
      insertLifecycleRef(database, {
        claimId: downClaim,
        scopeId: drainScope,
        childId: drain,
        childKind: "DRAIN",
        shape: "DOWN_ACTIVE_DRAIN",
      });
    });

    insertClaim(database, ordinaryClaim({
      claimId: uuid(4),
      scopeId: waitScope,
      kind: "DOWN",
      shape: "DOWN_ACTIVE_WAIT",
    }));

    const rotateOperation = uuid(205);
    const rotateClaimId = uuid(5);
    transaction(database, () => {
      insertRotateOperation(database, {
        operationId: rotateOperation,
        claimId: rotateClaimId,
        scopeId: rotateScope,
      });
      insertClaim(database, rotateClaim({
        operationId: rotateOperation,
        claimId: rotateClaimId,
        scopeId: rotateScope,
      }));
      insertRotateChildRef(database, {
        operationId: rotateOperation,
        claimId: rotateClaimId,
        scopeId: rotateScope,
        ordinal: 1,
        kind: "SCOPE_CLAIM",
        childId: rotateClaimId,
      });
    });

    assert.deepEqual(
      database.prepare(
        "SELECT claim_shape FROM fleet_scope_command_claim ORDER BY scope_id",
      ).all().map((row) => row.claim_shape),
      [
        "UP_FROM_IDLE",
        "UP_ACTIVE_ENSURE",
        "DOWN_ACTIVE_DRAIN",
        "DOWN_ACTIVE_WAIT",
        "ROTATE_ACTIVE",
      ],
    );
    assert.deepEqual(
      database.prepare(
        `SELECT DISTINCT typeof(lease_verifier) AS storage_class,
                length(lease_verifier) AS byte_length
         FROM fleet_scope_command_claim`,
      ).all().map((row) => ({ ...row })),
      [{ storage_class: "blob", byte_length: 32 }],
      "the SQLite narrowing keeps every verifier an exact opaque 256-bit BLOB",
    );
    const textVerifierScope = scope(305);
    insertScope(database, textVerifierScope, "ACTIVE");
    expectFailure(() => insertClaim(database, ordinaryClaim({
      claimId: uuid(305),
      scopeId: textVerifierScope,
      kind: "UP",
      shape: "UP_ACTIVE_ENSURE",
    }), { leaseVerifier: "z".repeat(32) }),
    /CHECK constraint failed|cannot store TEXT value in BLOB column/);
    assert.equal(SCOPE_COMMAND_AUTHORITY_SCHEMA_V12_OBJECT_NAMES.length, 15);
    assertScopeCommandAuthoritySchemaV12(database);
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("canonical ASCII scope-command fields reject an embedded-NUL suffix", () => {
  const database = openFixture();
  try {
    const claimIdScope = scope(40_001);
    insertScope(database, claimIdScope, "ACTIVE");
    expectFailure(
      () => insertClaim(database, {
        ...ordinaryClaim({
          claimId: uuid(40_001),
          scopeId: claimIdScope,
          kind: "UP",
          shape: "UP_ACTIVE_ENSURE",
        }),
        claimId: `${uuid(40_001)}\0suffix`,
      }),
      /CHECK constraint failed/,
    );

    const commandIdScope = scope(40_002);
    insertScope(database, commandIdScope, "ACTIVE");
    expectFailure(
      () => insertClaim(database, {
        ...ordinaryClaim({
          claimId: uuid(40_002),
          scopeId: commandIdScope,
          kind: "UP",
          shape: "UP_ACTIVE_ENSURE",
        }),
        commandId: `${uuid(50_002)}\0suffix`,
      }),
      /CHECK constraint failed/,
    );

    const nulScopeId = `${scope(40_003)}\0suffix`;
    insertScope(database, nulScopeId, "ACTIVE");
    expectFailure(
      () => insertClaim(database, ordinaryClaim({
        claimId: uuid(40_003),
        scopeId: nulScopeId,
        kind: "UP",
        shape: "UP_ACTIVE_ENSURE",
      })),
      /CHECK constraint failed/,
    );

    const digestScope = scope(40_004);
    insertScope(database, digestScope, "ACTIVE");
    expectFailure(
      () => insertClaim(database, ordinaryClaim({
        claimId: uuid(40_004),
        scopeId: digestScope,
        kind: "UP",
        shape: "UP_ACTIVE_ENSURE",
      }), { immutableRequestDigest: `${DIGEST_A}\0suffix` }),
      /CHECK constraint failed/,
    );

    const acceptedBatchScope = scope(40_005);
    insertScope(database, acceptedBatchScope, "ACTIVE");
    expectFailure(
      () => insertClaim(database, {
        ...ordinaryClaim({
          claimId: uuid(40_005),
          scopeId: acceptedBatchScope,
          kind: "UP",
          shape: "UP_ACTIVE_ENSURE",
        }),
        acceptedBatchId: `${uuid(900_000)}\0suffix`,
      }),
      /CHECK constraint failed/,
    );

    const immediateScope = scope(40_006);
    const immediateClaimId = uuid(40_006);
    const nulChildId = `${uuid(50_006)}\0suffix`;
    insertScope(database, immediateScope, "IDLE");
    expectFailure(
      () => transaction(database, () => {
        insertClaim(database, ordinaryClaim({
          claimId: immediateClaimId,
          scopeId: immediateScope,
          kind: "UP",
          shape: "UP_FROM_IDLE",
          childId: nulChildId,
        }));
        insertBatch(database, {
          claimId: immediateClaimId,
          scopeId: immediateScope,
          batchId: nulChildId,
        });
        insertLifecycleRef(database, {
          claimId: immediateClaimId,
          scopeId: immediateScope,
          childId: nulChildId,
          childKind: "STARTUP_BATCH",
          shape: "UP_FROM_IDLE",
        });
      }),
      /CHECK constraint failed/,
    );

    const rotateScopeId = scope(40_007);
    const rotateClaimId = uuid(40_007);
    const rotateOperationId = uuid(50_007);
    insertScope(database, rotateScopeId, "ACTIVE");
    expectFailure(
      () => transaction(database, () => {
        insertRotateOperation(database, {
          operationId: rotateOperationId,
          claimId: rotateClaimId,
          scopeId: rotateScopeId,
        });
        insertClaim(database, {
          ...rotateClaim({
            claimId: rotateClaimId,
            scopeId: rotateScopeId,
            operationId: rotateOperationId,
          }),
          rotateImmutableChildDigest: `${DIGEST_B}\0suffix`,
        });
        insertRotateChildRef(database, {
          operationId: rotateOperationId,
          claimId: rotateClaimId,
          scopeId: rotateScopeId,
          ordinal: 1,
          kind: "SCOPE_CLAIM",
          childId: rotateClaimId,
          childDigest: `${DIGEST_B}\0suffix`,
        });
      }),
      /CHECK constraint failed/,
    );

    assert.equal(
      database.prepare("SELECT count(*) AS count FROM fleet_scope_command_claim").get()!.count,
      0,
    );
    assert.equal(
      database.prepare("SELECT count(*) AS count FROM fleet_scope_lifecycle_child_ref").get()!.count,
      0,
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("the claim matrix rejects invalid kind, snapshot, mode, and ownership combinations", () => {
  const database = openFixture();
  try {
    const downIdleScope = scope(6);
    const upWaitingScope = scope(7);
    const rotateWaitingScope = scope(8);
    const partialOwnershipScope = scope(9);
    insertScope(database, downIdleScope, "IDLE");
    insertScope(database, upWaitingScope, "ACTIVE");
    insertScope(database, rotateWaitingScope, "ACTIVE");
    insertScope(database, partialOwnershipScope, "ACTIVE");

    expectFailure(() => insertClaim(database, {
      ...ordinaryClaim({
        claimId: uuid(6),
        scopeId: downIdleScope,
        kind: "DOWN",
        shape: "DOWN_ACTIVE_WAIT",
      }),
      acceptedScopeState: "IDLE",
      acceptedBatchId: null,
    }), /CHECK constraint failed/);

    expectFailure(() => insertClaim(database, {
      ...ordinaryClaim({
        claimId: uuid(7),
        scopeId: upWaitingScope,
        kind: "UP",
        shape: "UP_ACTIVE_ENSURE",
      }),
      noLifecycleChildMode: "WAITING_FOR_MUTATIONS",
    }), /CHECK constraint failed/);

    expectFailure(() => insertClaim(database, {
      ...rotateClaim({
        claimId: uuid(8),
        scopeId: rotateWaitingScope,
        operationId: uuid(208),
      }),
      noLifecycleChildMode: "WAITING_FOR_MUTATIONS",
    }), /CHECK constraint failed/);

    expectFailure(() => insertClaim(database, {
      ...ordinaryClaim({
        claimId: uuid(9),
        scopeId: partialOwnershipScope,
        kind: "UP",
        shape: "UP_ACTIVE_ENSURE",
      }),
      rotateStepOrdinal: 1,
    }), /CHECK constraint failed/);

    assert.equal(database.prepare("SELECT count(*) AS count FROM fleet_scope_command_claim").get()!.count, 0);
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("all five shapes reject NULL-poisoned mandatory nullable fields", () => {
  const database = openFixture();
  try {
    const upImmediateScope = scope(10_001);
    const upEnsureScope = scope(10_002);
    const downImmediateScope = scope(10_003);
    const downWaitScope = scope(10_004);
    const rotateScope = scope(10_005);
    insertScope(database, upImmediateScope, "IDLE");
    insertScope(database, upEnsureScope, "ACTIVE");
    insertScope(database, downImmediateScope, "ACTIVE");
    insertScope(database, downWaitScope, "ACTIVE");
    insertScope(database, rotateScope, "ACTIVE");

    const upImmediate = ordinaryClaim({
      claimId: uuid(10_001),
      scopeId: upImmediateScope,
      kind: "UP",
      shape: "UP_FROM_IDLE",
      childId: uuid(20_001),
    });
    for (const field of [
      "initialChildOrdinal",
      "initialChildKind",
      "initialChildAuthorityId",
    ] as const) {
      expectFailure(
        () => insertClaim(database, { ...upImmediate, [field]: null }),
        /CHECK constraint failed/,
      );
    }

    expectFailure(() => insertClaim(database, {
      ...ordinaryClaim({
        claimId: uuid(10_002),
        scopeId: upEnsureScope,
        kind: "UP",
        shape: "UP_ACTIVE_ENSURE",
      }),
      noLifecycleChildMode: null,
    }), /CHECK constraint failed/);

    const downImmediate = ordinaryClaim({
      claimId: uuid(10_003),
      scopeId: downImmediateScope,
      kind: "DOWN",
      shape: "DOWN_ACTIVE_DRAIN",
      childId: uuid(20_003),
    });
    for (const field of [
      "initialChildOrdinal",
      "initialChildKind",
      "initialChildAuthorityId",
    ] as const) {
      expectFailure(
        () => insertClaim(database, { ...downImmediate, [field]: null }),
        /CHECK constraint failed/,
      );
    }

    expectFailure(() => insertClaim(database, {
      ...ordinaryClaim({
        claimId: uuid(10_004),
        scopeId: downWaitScope,
        kind: "DOWN",
        shape: "DOWN_ACTIVE_WAIT",
      }),
      noLifecycleChildMode: null,
    }), /CHECK constraint failed/);

    const allNullRotate = rotateClaim({
      claimId: uuid(10_005),
      scopeId: rotateScope,
      operationId: uuid(20_005),
    });
    expectFailure(() => insertClaim(database, {
      ...allNullRotate,
      rotateOperationId: null,
      rotateStepOrdinal: null,
      rotateScopeClaimId: null,
      rotateScopeClaimEpoch: null,
      rotateScopeId: null,
      rotateScopeClaimKind: null,
      rotateScopeClaimShape: null,
      rotateImmutableRequestDigest: null,
      rotateChildKind: null,
      rotateChildAuthorityId: null,
      rotateCreatorExecutorEpoch: null,
      rotateCreatorDeploymentEpoch: null,
      rotateImmutableChildDigest: null,
    }), /CHECK constraint failed/);

    assert.equal(
      database.prepare("SELECT count(*) AS count FROM fleet_scope_command_claim").get()!.count,
      0,
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("ordinary claims reject each singly populated ROTATE ownership column", () => {
  const database = openFixture();
  try {
    const ownershipPoisons = [
      ["rotateOperationId", uuid(31_001)],
      ["rotateStepOrdinal", 1],
      ["rotateScopeClaimId", uuid(31_002)],
      ["rotateScopeClaimEpoch", 1],
      ["rotateScopeId", scope(31_003)],
      ["rotateScopeClaimKind", "ROTATE"],
      ["rotateScopeClaimShape", "ROTATE_ACTIVE"],
      ["rotateImmutableRequestDigest", DIGEST_A],
      ["rotateChildKind", "SCOPE_CLAIM"],
      ["rotateChildAuthorityId", uuid(31_004)],
      ["rotateCreatorExecutorEpoch", 1],
      ["rotateCreatorDeploymentEpoch", 1],
      ["rotateImmutableChildDigest", DIGEST_B],
    ] as const satisfies readonly (readonly [keyof ClaimSeed, ClaimSeed[keyof ClaimSeed]])[];

    for (const [index, [field, value]] of ownershipPoisons.entries()) {
      const scopeId = scope(32_000 + index);
      insertScope(database, scopeId, "ACTIVE");
      const seed = ordinaryClaim({
        claimId: uuid(32_000 + index),
        scopeId,
        kind: "UP",
        shape: "UP_ACTIVE_ENSURE",
      });
      expectFailure(
        () => insertClaim(database, { ...seed, [field]: value } as ClaimSeed),
        /CHECK constraint failed/,
      );
    }

    assert.equal(
      database.prepare("SELECT count(*) AS count FROM fleet_scope_command_claim").get()!.count,
      0,
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("claims are born RUNNING and database-time fields reject impossible values", () => {
  const database = openFixture();
  try {
    const releasedScope = scope(33_001);
    const deadlineScope = scope(33_002);
    const releaseOrderScope = scope(33_003);
    insertScope(database, releasedScope, "ACTIVE");
    insertScope(database, deadlineScope, "ACTIVE");
    insertScope(database, releaseOrderScope, "ACTIVE");

    expectFailure(
      () => insertClaim(database, ordinaryClaim({
        claimId: uuid(33_001),
        scopeId: releasedScope,
        kind: "UP",
        shape: "UP_ACTIVE_ENSURE",
      }), {
        state: "RELEASED",
        releaseReason: "SUCCEEDED",
        releasedAtMs: 200,
      }),
      /scope claim must begin running/,
    );

    expectFailure(
      () => insertClaim(database, ordinaryClaim({
        claimId: uuid(33_002),
        scopeId: deadlineScope,
        kind: "UP",
        shape: "UP_ACTIVE_ENSURE",
      }), { leaseDeadlineAtMs: -1 }),
      /CHECK constraint failed/,
    );

    const releaseOrderClaim = ordinaryClaim({
      claimId: uuid(33_003),
      scopeId: releaseOrderScope,
      kind: "UP",
      shape: "UP_ACTIVE_ENSURE",
    });
    insertClaim(database, releaseOrderClaim, { createdAtMs: 100 });
    expectFailure(
      () => database.prepare(
        `UPDATE fleet_scope_command_claim
         SET state = 'RELEASED', release_reason = 'SUCCEEDED', released_at_ms = 99
         WHERE claim_id = ?`,
      ).run(releaseOrderClaim.claimId),
      /CHECK constraint failed/,
    );
    assert.deepEqual(
      { ...database.prepare(
        `SELECT state, release_reason, released_at_ms
         FROM fleet_scope_command_claim WHERE claim_id = ?`,
      ).get(releaseOrderClaim.claimId) },
      { state: "RUNNING", release_reason: null, released_at_ms: null },
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("ROTATE ownership is exactly all-or-none for every one of its thirteen columns", () => {
  const database = openFixture();
  try {
    const ownershipFields = [
      "rotateOperationId",
      "rotateStepOrdinal",
      "rotateScopeClaimId",
      "rotateScopeClaimEpoch",
      "rotateScopeId",
      "rotateScopeClaimKind",
      "rotateScopeClaimShape",
      "rotateImmutableRequestDigest",
      "rotateChildKind",
      "rotateChildAuthorityId",
      "rotateCreatorExecutorEpoch",
      "rotateCreatorDeploymentEpoch",
      "rotateImmutableChildDigest",
    ] as const satisfies readonly (keyof ClaimSeed)[];

    for (const [index, field] of ownershipFields.entries()) {
      const scopeId = scope(30 + index);
      insertScope(database, scopeId, "ACTIVE");
      const seed = rotateClaim({
        claimId: uuid(30 + index),
        scopeId,
        operationId: uuid(230 + index),
      });

      expectFailure(
        () => insertClaim(database, { ...seed, [field]: null }),
        /CHECK constraint failed/,
      );
    }

    assert.equal(
      database.prepare("SELECT count(*) AS count FROM fleet_scope_command_claim").get()!.count,
      0,
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("mandatory initial children and this fragment's declared deferred FKs fail atomically", () => {
  const database = openFixture();
  try {
    const upScope = scope(11);
    const missingParentScope = scope(12);
    const rotateScope = scope(13);
    insertScope(database, upScope, "IDLE");
    insertScope(database, missingParentScope, "IDLE");
    insertScope(database, rotateScope, "ACTIVE");

    const upClaim = uuid(11);
    const upBatch = uuid(111);
    expectCommitFailure(database, () => insertClaim(database, ordinaryClaim({
      claimId: upClaim,
      scopeId: upScope,
      kind: "UP",
      shape: "UP_FROM_IDLE",
      childId: upBatch,
    })));
    assert.equal(
      database.prepare("SELECT count(*) AS count FROM fleet_scope_command_claim WHERE claim_id = ?")
        .get(upClaim)!.count,
      0,
    );

    expectCommitFailure(database, () => insertBatch(database, {
      claimId: uuid(12),
      scopeId: missingParentScope,
      batchId: uuid(112),
    }));

    database.exec("BEGIN IMMEDIATE");
    try {
      const batch = uuid(113);
      insertBatch(database, { claimId: uuid(13), scopeId: missingParentScope, batchId: batch });
      expectFailure(() => insertLifecycleRef(database, {
        claimId: uuid(13),
        scopeId: missingParentScope,
        childId: batch,
        childKind: "STARTUP_BATCH",
        shape: "UP_FROM_IDLE",
      }), /parent claim is not running/);
    } finally {
      database.exec("ROLLBACK");
    }

    const operation = uuid(213);
    const rotateClaimId = uuid(14);
    expectCommitFailure(database, () => {
      insertRotateOperation(database, {
        operationId: operation,
        claimId: rotateClaimId,
        scopeId: rotateScope,
      });
      insertClaim(database, rotateClaim({
        operationId: operation,
        claimId: rotateClaimId,
        scopeId: rotateScope,
      }));
    });

    const requestMismatchOperation = uuid(214);
    const requestMismatchClaim = uuid(15);
    expectCommitFailure(database, () => {
      insertRotateOperation(database, {
        operationId: requestMismatchOperation,
        claimId: requestMismatchClaim,
        scopeId: rotateScope,
        requestDigest: DIGEST_B,
      });
      insertClaim(database, rotateClaim({
        operationId: requestMismatchOperation,
        claimId: requestMismatchClaim,
        scopeId: rotateScope,
      }));
      insertRotateChildRef(database, {
        operationId: requestMismatchOperation,
        claimId: requestMismatchClaim,
        scopeId: rotateScope,
        ordinal: 1,
        kind: "SCOPE_CLAIM",
        childId: requestMismatchClaim,
      });
    });

    const ownerMismatchOperation = uuid(215);
    const ownerMismatchClaim = uuid(16);
    expectCommitFailure(database, () => {
      insertRotateOperation(database, {
        operationId: ownerMismatchOperation,
        claimId: ownerMismatchClaim,
        scopeId: rotateScope,
        deadlineAtMs: 9_000,
      });
      insertClaim(database, rotateClaim({
        operationId: ownerMismatchOperation,
        claimId: ownerMismatchClaim,
        scopeId: rotateScope,
      }));
      insertRotateChildRef(database, {
        operationId: ownerMismatchOperation,
        claimId: ownerMismatchClaim,
        scopeId: rotateScope,
        ordinal: 1,
        kind: "SCOPE_CLAIM",
        childId: ownerMismatchClaim,
      });
    });

    const childMismatchOperation = uuid(216);
    const childMismatchClaim = uuid(17);
    expectCommitFailure(database, () => {
      insertRotateOperation(database, {
        operationId: childMismatchOperation,
        claimId: childMismatchClaim,
        scopeId: rotateScope,
      });
      insertClaim(database, rotateClaim({
        operationId: childMismatchOperation,
        claimId: childMismatchClaim,
        scopeId: rotateScope,
      }));
      insertRotateChildRef(database, {
        operationId: childMismatchOperation,
        claimId: childMismatchClaim,
        scopeId: rotateScope,
        ordinal: 1,
        kind: "SCOPE_CLAIM",
        childId: childMismatchClaim,
        childDigest: DIGEST_A,
      });
    });

    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("one lifecycle ordinal is shared across child kinds for a rotate claim", () => {
  const database = openFixture();
  try {
    const scopeId = scope(21);
    const claimId = uuid(21);
    const operationId = uuid(221);
    insertScope(database, scopeId, "ACTIVE");
    transaction(database, () => {
      insertRotateOperation(database, { operationId, claimId, scopeId });
      insertClaim(database, rotateClaim({ operationId, claimId, scopeId }));
      insertRotateChildRef(database, {
        operationId,
        claimId,
        scopeId,
        ordinal: 1,
        kind: "SCOPE_CLAIM",
        childId: claimId,
      });
    });

    const drainId = uuid(321);
    transaction(database, () => {
      insertDrain(database, { claimId, scopeId, drainId, ordinal: 2, rotate: true });
      insertLifecycleRef(database, {
        claimId,
        scopeId,
        childId: drainId,
        childKind: "DRAIN",
        shape: "ROTATE_ACTIVE",
        ordinal: 2,
        operationId,
      });
      insertRotateChildRef(database, {
        operationId,
        claimId,
        scopeId,
        ordinal: 2,
        kind: "DRAIN",
        childId: drainId,
      });
    });

    database.exec("BEGIN IMMEDIATE");
    try {
      const batchId = uuid(421);
      insertBatch(database, { claimId, scopeId, batchId, ordinal: 2, rotate: true });
      expectFailure(() => insertLifecycleRef(database, {
        claimId,
        scopeId,
        childId: batchId,
        childKind: "STARTUP_BATCH",
        shape: "ROTATE_ACTIVE",
        ordinal: 2,
        operationId,
      }), /UNIQUE constraint failed/);
    } finally {
      database.exec("ROLLBACK");
    }

    const batchId = uuid(422);
    transaction(database, () => {
      insertBatch(database, { claimId, scopeId, batchId, ordinal: 3, rotate: true });
      insertLifecycleRef(database, {
        claimId,
        scopeId,
        childId: batchId,
        childKind: "STARTUP_BATCH",
        shape: "ROTATE_ACTIVE",
        ordinal: 3,
        operationId,
      });
      insertRotateChildRef(database, {
        operationId,
        claimId,
        scopeId,
        ordinal: 3,
        kind: "STARTUP_BATCH",
        childId: batchId,
      });
    });

    assert.deepEqual(
      database.prepare(
        `SELECT child_ordinal, child_kind FROM fleet_scope_lifecycle_child_ref
         WHERE scope_claim_id = ? ORDER BY child_ordinal`,
      ).all(claimId).map((row) => ({ ...row })),
      [
        { child_ordinal: 2, child_kind: "DRAIN" },
        { child_ordinal: 3, child_kind: "STARTUP_BATCH" },
      ],
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("a lifecycle child cannot be attached after its parent claim is released", () => {
  const database = openFixture();
  try {
    const scopeId = scope(31);
    const claimId = uuid(31);
    insertScope(database, scopeId, "ACTIVE");
    insertClaim(database, ordinaryClaim({
      claimId,
      scopeId,
      kind: "DOWN",
      shape: "DOWN_ACTIVE_WAIT",
    }));
    database.prepare(
      `UPDATE fleet_scope_command_claim
       SET state = 'RELEASED', release_reason = 'SUCCEEDED', released_at_ms = 200
       WHERE claim_id = ?`,
    ).run(claimId);

    database.exec("BEGIN IMMEDIATE");
    try {
      const drainId = uuid(331);
      insertDrain(database, { claimId, scopeId, drainId, waiting: true });
      expectFailure(() => insertLifecycleRef(database, {
        claimId,
        scopeId,
        childId: drainId,
        childKind: "DRAIN",
        shape: "DOWN_ACTIVE_WAIT",
      }), /parent claim is not running/);
    } finally {
      database.exec("ROLLBACK");
    }

    assert.equal(database.prepare("SELECT count(*) AS count FROM scope_drains").get()!.count, 0);
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("claim, lifecycle ref, batch, and drain identity and retention are structural", () => {
  const database = openFixture();
  try {
    const scopeId = scope(41);
    const claimId = uuid(41);
    const batchId = uuid(441);
    insertScope(database, scopeId, "IDLE");
    transaction(database, () => {
      insertClaim(database, ordinaryClaim({
        claimId,
        scopeId,
        kind: "UP",
        shape: "UP_FROM_IDLE",
        childId: batchId,
      }));
      insertBatch(database, { claimId, scopeId, batchId });
      insertLifecycleRef(database, {
        claimId,
        scopeId,
        childId: batchId,
        childKind: "STARTUP_BATCH",
        shape: "UP_FROM_IDLE",
      });
    });

    expectFailure(
      () => database.prepare("UPDATE fleet_scope_command_claim SET command_id = ? WHERE claim_id = ?")
        .run(uuid(999_041), claimId),
      /identity is immutable/,
    );
    expectFailure(
      () => database.prepare(
        "UPDATE fleet_scope_lifecycle_child_ref SET child_ordinal = 2 WHERE scope_claim_id = ?",
      ).run(claimId),
      /child ref is immutable/,
    );
    expectFailure(
      () => database.prepare("UPDATE route_batches SET scope_claim_epoch = 2 WHERE batch_id = ?")
        .run(batchId),
      /claim link is immutable/,
    );
    expectFailure(
      () => database.prepare("DELETE FROM fleet_scope_lifecycle_child_ref WHERE scope_claim_id = ?")
        .run(claimId),
      /child ref is retained/,
    );
    expectFailure(
      () => database.prepare("DELETE FROM route_batches WHERE batch_id = ?").run(batchId),
      /route batches are retained/,
    );
    expectFailure(
      () => database.prepare("DELETE FROM fleet_scope_command_claim WHERE claim_id = ?").run(claimId),
      /scope claim is retained/,
    );

    expectFailure(
      () => database.prepare(
        `UPDATE fleet_scope_command_claim
         SET state = 'RELEASED', release_reason = 'CHILD_TERMINAL', released_at_ms = 200
         WHERE claim_id = ?`,
      ).run(claimId),
      /linked lifecycle child is not terminal/,
    );
    database.prepare("UPDATE route_batches SET state = 'ACTIVE' WHERE batch_id = ?").run(batchId);
    database.prepare(
      `UPDATE fleet_scope_command_claim
       SET state = 'RELEASED', release_reason = 'CHILD_TERMINAL', released_at_ms = 200
       WHERE claim_id = ?`,
    ).run(claimId);
    expectFailure(
      () => database.prepare(
        "UPDATE fleet_scope_command_claim SET lease_deadline_at_ms = 20000 WHERE claim_id = ?",
      ).run(claimId),
      /released scope claim is frozen/,
    );

    const drainScope = scope(42);
    const drainClaim = uuid(42);
    const drainId = uuid(442);
    insertScope(database, drainScope, "ACTIVE");
    transaction(database, () => {
      insertClaim(database, ordinaryClaim({
        claimId: drainClaim,
        scopeId: drainScope,
        kind: "DOWN",
        shape: "DOWN_ACTIVE_DRAIN",
        childId: drainId,
      }));
      insertDrain(database, { claimId: drainClaim, scopeId: drainScope, drainId });
      insertLifecycleRef(database, {
        claimId: drainClaim,
        scopeId: drainScope,
        childId: drainId,
        childKind: "DRAIN",
        shape: "DOWN_ACTIVE_DRAIN",
      });
    });
    expectFailure(
      () => database.prepare("UPDATE scope_drains SET scope_claim_epoch = 2 WHERE drain_id = ?")
        .run(drainId),
      /claim link is immutable/,
    );
    expectFailure(
      () => database.prepare("DELETE FROM scope_drains WHERE drain_id = ?").run(drainId),
      /scope drains are retained/,
    );
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("one scope admits only one RUNNING claim while a released claim permits the next epoch", () => {
  const database = openFixture();
  try {
    const scopeId = scope(51);
    insertScope(database, scopeId, "ACTIVE");
    const first = ordinaryClaim({
      claimId: uuid(51),
      scopeId,
      kind: "UP",
      shape: "UP_ACTIVE_ENSURE",
    });
    insertClaim(database, first);
    const second = { ...ordinaryClaim({
      claimId: uuid(52),
      scopeId,
      kind: "DOWN",
      shape: "DOWN_ACTIVE_WAIT",
    }), claimEpoch: 2 };
    expectFailure(() => insertClaim(database, second), /UNIQUE constraint failed/);
    database.prepare(
      `UPDATE fleet_scope_command_claim
       SET state = 'RELEASED', release_reason = 'SUCCEEDED', released_at_ms = 200
       WHERE claim_id = ?`,
    ).run(first.claimId);
    insertClaim(database, second);
    assert.equal(
      database.prepare(
        "SELECT count(*) AS count FROM fleet_scope_command_claim WHERE scope_id = ?",
      ).get(scopeId)!.count,
      2,
    );
  } finally {
    database.close();
  }
});

test("recursive triggers make every replacement spelling preserve retained claim authority", () => {
  const database = openFixture();
  try {
    const firstScope = scope(61);
    const secondScope = scope(62);
    const first = ordinaryClaim({
      claimId: uuid(61),
      scopeId: firstScope,
      kind: "UP",
      shape: "UP_ACTIVE_ENSURE",
    });
    const second = ordinaryClaim({
      claimId: uuid(62),
      scopeId: secondScope,
      kind: "DOWN",
      shape: "DOWN_ACTIVE_WAIT",
    });
    insertScope(database, firstScope, "ACTIVE");
    insertScope(database, secondScope, "ACTIVE");
    insertClaim(database, first);
    insertClaim(database, second);
    const before = database.prepare(
      `SELECT claim_id, scope_id, command_id, hex(lease_verifier) AS lease_verifier
       FROM fleet_scope_command_claim ORDER BY claim_id`,
    ).all();

    for (const prefix of ["REPLACE", "INSERT OR REPLACE"] as const) {
      expectFailure(
        () => database.prepare(
          `${prefix} INTO fleet_scope_command_claim
           SELECT * FROM fleet_scope_command_claim WHERE claim_id = ?`,
        ).run(first.claimId),
        /scope claim is retained/,
      );
      assert.deepEqual(database.prepare(
        `SELECT claim_id, scope_id, command_id, hex(lease_verifier) AS lease_verifier
         FROM fleet_scope_command_claim ORDER BY claim_id`,
      ).all(), before);
      assertNoForeignKeyViolations(database);
    }

    expectFailure(
      () => database.prepare(
        "UPDATE OR REPLACE fleet_scope_command_claim SET command_id = ? WHERE claim_id = ?",
      ).run(second.commandId, first.claimId),
      /identity is immutable/,
    );
    expectFailure(
      () => database.prepare(
        `INSERT INTO fleet_scope_command_claim
         SELECT * FROM fleet_scope_command_claim WHERE claim_id = ?
         ON CONFLICT(claim_id) DO UPDATE SET command_id = ?`,
      ).run(first.claimId, uuid(999_061)),
      /identity is immutable/,
    );
    assert.deepEqual(database.prepare(
      `SELECT claim_id, scope_id, command_id, hex(lease_verifier) AS lease_verifier
       FROM fleet_scope_command_claim ORDER BY claim_id`,
    ).all(), before);

    const upScope = scope(63);
    const upClaim = uuid(63);
    const batchId = uuid(463);
    insertScope(database, upScope, "IDLE");
    transaction(database, () => {
      insertClaim(database, ordinaryClaim({
        claimId: upClaim,
        scopeId: upScope,
        kind: "UP",
        shape: "UP_FROM_IDLE",
        childId: batchId,
      }));
      insertBatch(database, { claimId: upClaim, scopeId: upScope, batchId });
      insertLifecycleRef(database, {
        claimId: upClaim,
        scopeId: upScope,
        childId: batchId,
        childKind: "STARTUP_BATCH",
        shape: "UP_FROM_IDLE",
      });
    });
    for (const [table, keyColumn, key, expected] of [
      ["fleet_scope_lifecycle_child_ref", "scope_claim_id", upClaim, /child ref is retained/],
      ["route_batches", "batch_id", batchId, /route batches are retained/],
    ] as const) {
      for (const prefix of ["REPLACE", "INSERT OR REPLACE"] as const) {
        expectFailure(
          () => database.prepare(
            `${prefix} INTO ${table} SELECT * FROM ${table} WHERE ${keyColumn} = ?`,
          ).run(key),
          expected,
        );
      }
    }
    expectFailure(
      () => database.prepare(
        `UPDATE OR REPLACE fleet_scope_lifecycle_child_ref
         SET created_at_ms = created_at_ms WHERE scope_claim_id = ?`,
      ).run(upClaim),
      /scope lifecycle child ref is immutable/i,
    );
    expectFailure(
      () => database.prepare(
        `INSERT INTO fleet_scope_lifecycle_child_ref
         SELECT * FROM fleet_scope_lifecycle_child_ref WHERE scope_claim_id = ?
         ON CONFLICT(scope_claim_id, scope_claim_epoch, child_ordinal)
         DO UPDATE SET created_at_ms = excluded.created_at_ms`,
      ).run(upClaim),
      /scope lifecycle child ref is immutable/i,
    );

    const downScope = scope(64);
    const downClaim = uuid(64);
    const drainId = uuid(464);
    insertScope(database, downScope, "ACTIVE");
    transaction(database, () => {
      insertClaim(database, ordinaryClaim({
        claimId: downClaim,
        scopeId: downScope,
        kind: "DOWN",
        shape: "DOWN_ACTIVE_DRAIN",
        childId: drainId,
      }));
      insertDrain(database, { claimId: downClaim, scopeId: downScope, drainId });
      insertLifecycleRef(database, {
        claimId: downClaim,
        scopeId: downScope,
        childId: drainId,
        childKind: "DRAIN",
        shape: "DOWN_ACTIVE_DRAIN",
      });
    });
    for (const prefix of ["REPLACE", "INSERT OR REPLACE"] as const) {
      expectFailure(
        () => database.prepare(
          `${prefix} INTO scope_drains SELECT * FROM scope_drains WHERE drain_id = ?`,
        ).run(drainId),
        /scope drains are retained/,
      );
    }
    assertNoForeignKeyViolations(database);
  } finally {
    database.close();
  }
});

test("the sacrificial recursive-triggers-off control proves REPLACE can bypass retention", () => {
  const database = openFixture();
  try {
    const scopeId = scope(71);
    const claim = ordinaryClaim({
      claimId: uuid(71),
      scopeId,
      kind: "UP",
      shape: "UP_ACTIVE_ENSURE",
    });
    insertScope(database, scopeId, "ACTIVE");
    insertClaim(database, claim);
    database.exec("PRAGMA recursive_triggers = OFF");
    database.prepare(
      `INSERT OR REPLACE INTO fleet_scope_command_claim
       SELECT * FROM fleet_scope_command_claim WHERE claim_id = ?`,
    ).run(claim.claimId);
    assert.equal(
      database.prepare("SELECT count(*) AS count FROM fleet_scope_command_claim WHERE claim_id = ?")
        .get(claim.claimId)!.count,
      1,
    );
    assertNoForeignKeyViolations(database);
    database.exec("PRAGMA recursive_triggers = ON");
  } finally {
    database.close();
  }
});

test("a mid-install collision rolls back only the fragment savepoint", () => {
  const database = openFixture({ install: false });
  try {
    database.exec(`
      CREATE TABLE fleet_scope_lifecycle_child_ref (sentinel INTEGER) STRICT;
      CREATE TABLE outer_marker (value TEXT PRIMARY KEY) STRICT;
      BEGIN IMMEDIATE;
      INSERT INTO outer_marker(value) VALUES ('survives');
    `);
    expectFailure(
      () => installScopeCommandAuthoritySchemaV12(database),
      /fleet_scope_lifecycle_child_ref already exists/i,
    );
    assert.equal(database.isTransaction, true);
    assert.deepEqual(
      database.prepare("SELECT value FROM outer_marker").all().map((row) => ({ ...row })),
      [{ value: "survives" }],
    );
    const objects = database.prepare(
      `SELECT type, name FROM sqlite_schema
       WHERE name IN (${SCOPE_COMMAND_AUTHORITY_SCHEMA_V12_OBJECT_NAMES.map(() => "?").join(", ")})
       ORDER BY type, name`,
    ).all(...SCOPE_COMMAND_AUTHORITY_SCHEMA_V12_OBJECT_NAMES).map((row) => ({ ...row }));
    assert.deepEqual(objects, [
      { type: "table", name: "fleet_scope_lifecycle_child_ref" },
    ]);
    database.exec("COMMIT");
    assert.deepEqual(
      database.prepare("SELECT value FROM outer_marker").all().map((row) => ({ ...row })),
      [{ value: "survives" }],
    );
  } finally {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
  }
});
