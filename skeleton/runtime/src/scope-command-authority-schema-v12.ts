/**
 * The logical v12 contract says only that a scope-claim lease verifier is
 * non-null. This SQLite fragment deliberately narrows that boundary to an
 * exact 32-byte BLOB: it is a 256-bit opaque proof, never normalized as text,
 * projected outside owner-only authority, or written to logs.
 */

/** Schema installation only. Never passed to a B1/B2/B3 operational role. */
export interface AuthoritySchemaSqlV12 {
  exec(sql: string): void;
  prepare(sql: string): {
    all(...bindings: string[]): Array<Record<string, null | number | bigint | string | Uint8Array>>;
    get(...bindings: string[]): Record<string, null | number | bigint | string | Uint8Array> | undefined;
  };
}

import {
  ROTATE_SCOPE_COMMAND_AUXILIARY_OBJECT,
  SCOPE_CLAIM_RECOVERY_SCOPE_COMMAND_AUXILIARY_OBJECTS,
} from "./scope-command-rotate-composition-schema-v12.ts";
import {
  compactSqlStructure,
  normalizeSqlStructure,
} from "./sqlite-schema-sql.ts";
import { SESSION_ROUTE_V12_SCHEMA_OBJECTS } from "./platform/session-route-v12-schema.ts";

type SqlRow = Record<string, null | number | bigint | string | Uint8Array>;

type SchemaObject = Readonly<{
  type: "table" | "index" | "trigger";
  name: string;
  tableName: string;
  sql: string;
}>;

const SCOPE_COMMAND_CLAIM_TABLE_SQL = `
  CREATE TABLE fleet_scope_command_claim (
    claim_id TEXT COLLATE BINARY PRIMARY KEY NOT NULL
      CHECK (
        length(CAST(claim_id AS BLOB)) = 36
        AND instr(claim_id, char(0)) = 0
        AND substr(claim_id, 9, 1) = '-'
        AND substr(claim_id, 14, 1) = '-'
        AND substr(claim_id, 19, 1) = '-'
        AND substr(claim_id, 24, 1) = '-'
        AND length(CAST(replace(claim_id, '-', '') AS BLOB)) = 32
        AND replace(claim_id, '-', '') NOT GLOB '*[^0-9a-f]*'
      ),
    scope_id TEXT NOT NULL
      CHECK (length(CAST(scope_id AS BLOB)) = 32
        AND instr(scope_id, char(0)) = 0
        AND scope_id NOT GLOB '*[^0-9a-f]*'),
    claim_epoch INTEGER NOT NULL CHECK (claim_epoch > 0),
    kind TEXT NOT NULL CHECK (kind IN ('UP', 'DOWN', 'ROTATE')),
    claim_shape TEXT NOT NULL CHECK (claim_shape IN (
      'UP_FROM_IDLE', 'UP_ACTIVE_ENSURE', 'DOWN_ACTIVE_DRAIN',
      'DOWN_ACTIVE_WAIT', 'ROTATE_ACTIVE'
    )),
    command_id TEXT NOT NULL
      CHECK (
        length(CAST(command_id AS BLOB)) = 36
        AND instr(command_id, char(0)) = 0
        AND substr(command_id, 9, 1) = '-'
        AND substr(command_id, 14, 1) = '-'
        AND substr(command_id, 19, 1) = '-'
        AND substr(command_id, 24, 1) = '-'
        AND length(CAST(replace(command_id, '-', '') AS BLOB)) = 32
        AND replace(command_id, '-', '') NOT GLOB '*[^0-9a-f]*'
      ),
    immutable_request_digest TEXT NOT NULL
      CHECK (length(CAST(immutable_request_digest AS BLOB)) = 64
        AND instr(immutable_request_digest, char(0)) = 0
        AND immutable_request_digest NOT GLOB '*[^0-9a-f]*'),
    accepted_scope_state TEXT NOT NULL CHECK (accepted_scope_state IN ('IDLE', 'ACTIVE')),
    accepted_scope_epoch INTEGER NOT NULL CHECK (accepted_scope_epoch >= 0),
    accepted_batch_id TEXT
      CHECK (accepted_batch_id IS NULL OR (
        length(CAST(accepted_batch_id AS BLOB)) = 36
        AND instr(accepted_batch_id, char(0)) = 0
        AND substr(accepted_batch_id, 9, 1) = '-'
        AND substr(accepted_batch_id, 14, 1) = '-'
        AND substr(accepted_batch_id, 19, 1) = '-'
        AND substr(accepted_batch_id, 24, 1) = '-'
        AND length(CAST(replace(accepted_batch_id, '-', '') AS BLOB)) = 32
        AND replace(accepted_batch_id, '-', '') NOT GLOB '*[^0-9a-f]*'
      )),
    no_lifecycle_child_mode TEXT
      CHECK (no_lifecycle_child_mode IS NULL
        OR no_lifecycle_child_mode IN ('ACTIVE_ENSURE', 'WAITING_FOR_MUTATIONS')),
    initial_child_ordinal INTEGER CHECK (initial_child_ordinal IS NULL OR initial_child_ordinal > 0),
    initial_child_kind TEXT
      CHECK (initial_child_kind IS NULL OR initial_child_kind IN ('STARTUP_BATCH', 'DRAIN')),
    initial_child_authority_id TEXT
      CHECK (initial_child_authority_id IS NULL OR (
        length(CAST(initial_child_authority_id AS BLOB)) = 36
        AND instr(initial_child_authority_id, char(0)) = 0
        AND substr(initial_child_authority_id, 9, 1) = '-'
        AND substr(initial_child_authority_id, 14, 1) = '-'
        AND substr(initial_child_authority_id, 19, 1) = '-'
        AND substr(initial_child_authority_id, 24, 1) = '-'
        AND length(CAST(replace(initial_child_authority_id, '-', '') AS BLOB)) = 32
        AND replace(initial_child_authority_id, '-', '') NOT GLOB '*[^0-9a-f]*'
      )),
    rotate_operation_id TEXT,
    rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal > 0),
    rotate_scope_claim_id TEXT,
    rotate_scope_claim_epoch INTEGER
      CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch > 0),
    rotate_scope_id TEXT,
    rotate_scope_claim_kind TEXT,
    rotate_scope_claim_shape TEXT,
    rotate_immutable_request_digest TEXT,
    rotate_child_kind TEXT,
    rotate_child_authority_id TEXT,
    rotate_creator_executor_epoch INTEGER
      CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch > 0),
    rotate_creator_deployment_epoch INTEGER
      CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch > 0),
    rotate_immutable_child_digest TEXT,
    created_deployment_epoch INTEGER NOT NULL CHECK (created_deployment_epoch > 0),
    owner_epoch INTEGER NOT NULL CHECK (owner_epoch > 0),
    owner_deployment_epoch INTEGER NOT NULL CHECK (owner_deployment_epoch > 0),
    close_turn_admission INTEGER NOT NULL CHECK (close_turn_admission = 1),
    close_non_lifecycle_admin_admission INTEGER NOT NULL
      CHECK (close_non_lifecycle_admin_admission = 1),
    lease_owner_id TEXT NOT NULL
      CHECK (length(CAST(lease_owner_id AS BLOB)) BETWEEN 1 AND 1024
        AND instr(lease_owner_id, char(0)) = 0),
    lease_verifier BLOB NOT NULL
      CHECK (typeof(lease_verifier) = 'blob' AND length(lease_verifier) = 32),
    lease_deadline_at_ms INTEGER NOT NULL CHECK (lease_deadline_at_ms >= 0),
    state TEXT NOT NULL CHECK (state IN ('RUNNING', 'RELEASED')),
    release_reason TEXT CHECK (release_reason IS NULL OR release_reason IN (
      'SUCCEEDED', 'FAILED', 'EXPIRED_NO_EFFECT', 'CHILD_TERMINAL'
    )),
    created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
    released_at_ms INTEGER CHECK (released_at_ms IS NULL OR released_at_ms >= created_at_ms),
    released_claim_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
      CASE WHEN state='RELEASED' THEN claim_id END
    ) VIRTUAL,
    UNIQUE (released_claim_id),
    UNIQUE (scope_id, claim_epoch),
    UNIQUE (claim_id, claim_epoch),
    UNIQUE (claim_id, claim_epoch, kind),
    UNIQUE (claim_id, claim_epoch, scope_id, kind, claim_shape),
    UNIQUE (claim_id, claim_epoch, kind, command_id, immutable_request_digest, claim_shape),
    UNIQUE (
      rotate_operation_id, claim_id, claim_epoch, scope_id, kind, claim_shape,
      immutable_request_digest
    ),
    UNIQUE (
      rotate_operation_id, claim_id, claim_epoch, owner_epoch,
      owner_deployment_epoch, lease_owner_id, lease_deadline_at_ms
    ),
    UNIQUE (kind, command_id),
    CHECK (
      (claim_shape = 'UP_FROM_IDLE' AND kind = 'UP'
        AND accepted_scope_state = 'IDLE' AND accepted_batch_id IS NULL
        AND no_lifecycle_child_mode IS NULL
        AND initial_child_ordinal IS NOT NULL AND initial_child_ordinal = 1
        AND initial_child_kind IS NOT NULL AND initial_child_kind = 'STARTUP_BATCH'
        AND initial_child_authority_id IS NOT NULL AND rotate_operation_id IS NULL)
      OR
      (claim_shape = 'UP_ACTIVE_ENSURE' AND kind = 'UP'
        AND accepted_scope_state = 'ACTIVE' AND accepted_batch_id IS NOT NULL
        AND no_lifecycle_child_mode IS NOT NULL
        AND no_lifecycle_child_mode = 'ACTIVE_ENSURE'
        AND initial_child_ordinal IS NULL AND initial_child_kind IS NULL
        AND initial_child_authority_id IS NULL AND rotate_operation_id IS NULL)
      OR
      (claim_shape = 'DOWN_ACTIVE_DRAIN' AND kind = 'DOWN'
        AND accepted_scope_state = 'ACTIVE' AND accepted_batch_id IS NOT NULL
        AND no_lifecycle_child_mode IS NULL
        AND initial_child_ordinal IS NOT NULL AND initial_child_ordinal = 1
        AND initial_child_kind IS NOT NULL AND initial_child_kind = 'DRAIN'
        AND initial_child_authority_id IS NOT NULL AND rotate_operation_id IS NULL)
      OR
      (claim_shape = 'DOWN_ACTIVE_WAIT' AND kind = 'DOWN'
        AND accepted_scope_state = 'ACTIVE' AND accepted_batch_id IS NOT NULL
        AND no_lifecycle_child_mode IS NOT NULL
        AND no_lifecycle_child_mode = 'WAITING_FOR_MUTATIONS'
        AND initial_child_ordinal IS NULL AND initial_child_kind IS NULL
        AND initial_child_authority_id IS NULL AND rotate_operation_id IS NULL)
      OR
      (claim_shape = 'ROTATE_ACTIVE' AND kind = 'ROTATE'
        AND accepted_scope_state = 'ACTIVE' AND accepted_batch_id IS NOT NULL
        AND no_lifecycle_child_mode IS NULL
        AND initial_child_ordinal IS NULL AND initial_child_kind IS NULL
        AND initial_child_authority_id IS NULL
        AND rotate_operation_id IS NOT NULL AND rotate_operation_id = command_id)
    ),
    CHECK (
      (rotate_operation_id IS NULL
        AND rotate_step_ordinal IS NULL
        AND rotate_scope_claim_id IS NULL
        AND rotate_scope_claim_epoch IS NULL
        AND rotate_scope_id IS NULL
        AND rotate_scope_claim_kind IS NULL
        AND rotate_scope_claim_shape IS NULL
        AND rotate_immutable_request_digest IS NULL
        AND rotate_child_kind IS NULL
        AND rotate_child_authority_id IS NULL
        AND rotate_creator_executor_epoch IS NULL
        AND rotate_creator_deployment_epoch IS NULL
        AND rotate_immutable_child_digest IS NULL)
      OR
      (rotate_operation_id IS NOT NULL
        AND rotate_step_ordinal IS NOT NULL
        AND rotate_scope_claim_id IS NOT NULL
        AND rotate_scope_claim_epoch IS NOT NULL
        AND rotate_scope_id IS NOT NULL
        AND rotate_scope_claim_kind IS NOT NULL
        AND rotate_scope_claim_shape IS NOT NULL
        AND rotate_immutable_request_digest IS NOT NULL
        AND rotate_child_kind IS NOT NULL
        AND rotate_child_authority_id IS NOT NULL
        AND rotate_creator_executor_epoch IS NOT NULL
        AND rotate_creator_deployment_epoch IS NOT NULL
        AND rotate_immutable_child_digest IS NOT NULL
        AND rotate_step_ordinal = 1
        AND rotate_scope_claim_id = claim_id
        AND rotate_scope_claim_epoch = claim_epoch
        AND rotate_scope_id = scope_id
        AND rotate_scope_claim_kind = kind
        AND rotate_scope_claim_shape = claim_shape
        AND rotate_immutable_request_digest = immutable_request_digest
        AND rotate_child_kind = 'SCOPE_CLAIM'
        AND rotate_child_authority_id = claim_id
        AND length(CAST(rotate_immutable_child_digest AS BLOB)) = 64
        AND instr(rotate_immutable_child_digest, char(0)) = 0
        AND rotate_immutable_child_digest NOT GLOB '*[^0-9a-f]*')
    ),
    CHECK (
      (state = 'RUNNING' AND release_reason IS NULL AND released_at_ms IS NULL)
      OR
      (state = 'RELEASED' AND release_reason IS NOT NULL AND released_at_ms IS NOT NULL
        AND (
          (claim_shape IN ('UP_FROM_IDLE', 'DOWN_ACTIVE_DRAIN')
            AND release_reason = 'CHILD_TERMINAL')
          OR (claim_shape = 'DOWN_ACTIVE_WAIT'
            AND release_reason IN ('SUCCEEDED', 'FAILED', 'EXPIRED_NO_EFFECT', 'CHILD_TERMINAL'))
          OR (claim_shape = 'UP_ACTIVE_ENSURE'
            AND release_reason IN ('SUCCEEDED', 'FAILED', 'EXPIRED_NO_EFFECT'))
          OR (claim_shape = 'ROTATE_ACTIVE' AND release_reason IN ('SUCCEEDED', 'FAILED'))
        ))
    ),
    FOREIGN KEY (scope_id) REFERENCES route_scopes(scope_id),
    FOREIGN KEY (
      claim_id, claim_epoch, scope_id, kind, claim_shape,
      initial_child_ordinal, initial_child_kind, initial_child_authority_id
    ) REFERENCES fleet_scope_lifecycle_child_ref (
      scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape,
      child_ordinal, child_kind, child_authority_id
    ) DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (
      rotate_operation_id, claim_id, claim_epoch, scope_id, kind, claim_shape,
      immutable_request_digest
    ) REFERENCES fleet_rotate_operation (
      operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
      scope_claim_shape, immutable_request_digest
    ) DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (
      rotate_operation_id, claim_id, claim_epoch, owner_epoch,
      owner_deployment_epoch, lease_owner_id, lease_deadline_at_ms
    ) REFERENCES fleet_rotate_operation (
      operation_id, scope_claim_id, scope_claim_epoch, executor_epoch,
      executor_deployment_epoch, executor_lease_owner_id,
      executor_lease_deadline_at_ms
    ) DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (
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
    ) DEFERRABLE INITIALLY DEFERRED
  ) STRICT
`;

const SCOPE_LIFECYCLE_CHILD_REF_TABLE_SQL = `
  CREATE TABLE fleet_scope_lifecycle_child_ref (
    scope_claim_id TEXT NOT NULL,
    scope_claim_epoch INTEGER NOT NULL CHECK (scope_claim_epoch > 0),
    scope_id TEXT NOT NULL,
    scope_claim_kind TEXT NOT NULL CHECK (scope_claim_kind IN ('UP', 'DOWN', 'ROTATE')),
    scope_claim_shape TEXT NOT NULL CHECK (scope_claim_shape IN (
      'UP_FROM_IDLE', 'DOWN_ACTIVE_DRAIN', 'DOWN_ACTIVE_WAIT', 'ROTATE_ACTIVE'
    )),
    child_ordinal INTEGER NOT NULL CHECK (child_ordinal > 0),
    child_kind TEXT NOT NULL CHECK (child_kind IN ('STARTUP_BATCH', 'DRAIN')),
    child_authority_id TEXT NOT NULL
      CHECK (
        length(CAST(child_authority_id AS BLOB)) = 36
        AND instr(child_authority_id, char(0)) = 0
        AND substr(child_authority_id, 9, 1) = '-'
        AND substr(child_authority_id, 14, 1) = '-'
        AND substr(child_authority_id, 19, 1) = '-'
        AND substr(child_authority_id, 24, 1) = '-'
        AND length(CAST(replace(child_authority_id, '-', '') AS BLOB)) = 32
        AND replace(child_authority_id, '-', '') NOT GLOB '*[^0-9a-f]*'
      ),
    rotate_operation_id TEXT,
    batch_id TEXT,
    drain_id TEXT,
    created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
    PRIMARY KEY (scope_claim_id, scope_claim_epoch, child_ordinal),
    UNIQUE (scope_claim_id, scope_claim_epoch, scope_id, child_ordinal),
    UNIQUE (child_kind, child_authority_id),
    UNIQUE (
      scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
      scope_claim_shape, child_ordinal, child_kind, child_authority_id
    ),
    CHECK (
      (child_kind = 'STARTUP_BATCH' AND batch_id IS NOT NULL
        AND batch_id = child_authority_id AND drain_id IS NULL)
      OR
      (child_kind = 'DRAIN' AND drain_id IS NOT NULL
        AND drain_id = child_authority_id AND batch_id IS NULL)
    ),
    CHECK (
      (scope_claim_shape = 'UP_FROM_IDLE' AND scope_claim_kind = 'UP'
        AND child_kind = 'STARTUP_BATCH' AND child_ordinal = 1
        AND rotate_operation_id IS NULL)
      OR
      (scope_claim_shape IN ('DOWN_ACTIVE_DRAIN', 'DOWN_ACTIVE_WAIT')
        AND scope_claim_kind = 'DOWN' AND child_kind = 'DRAIN' AND child_ordinal = 1
        AND rotate_operation_id IS NULL)
      OR
      (scope_claim_shape = 'ROTATE_ACTIVE' AND scope_claim_kind = 'ROTATE'
        AND rotate_operation_id IS NOT NULL)
    ),
    FOREIGN KEY (
      scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape
    ) REFERENCES fleet_scope_command_claim (
      claim_id, claim_epoch, scope_id, kind, claim_shape
    ) DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (
      rotate_operation_id, scope_claim_id, scope_claim_epoch, scope_id,
      scope_claim_kind, scope_claim_shape, child_ordinal, child_kind, child_authority_id
    ) REFERENCES fleet_rotate_child_ref (
      operation_id, scope_claim_id, scope_claim_epoch, scope_id,
      scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id
    ) DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (
      batch_id, scope_id, scope_claim_id, scope_claim_epoch, scope_claim_kind,
      scope_claim_shape, child_ordinal, child_kind
    ) REFERENCES route_batches (
      batch_id, scope_id, scope_claim_id, scope_claim_epoch, scope_claim_kind,
      scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind
    ) DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (
      drain_id, scope_id, scope_claim_id, scope_claim_epoch, scope_claim_kind,
      scope_claim_shape, child_ordinal, child_kind
    ) REFERENCES scope_drains (
      drain_id, scope_id, scope_claim_id, scope_claim_epoch, scope_claim_kind,
      scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind
    ) DEFERRABLE INITIALLY DEFERRED
  ) STRICT
`;

const ONE_RUNNING_CLAIM_INDEX_SQL = `
  CREATE UNIQUE INDEX fleet_scope_one_running_claim
  ON fleet_scope_command_claim(scope_id) WHERE state = 'RUNNING'
`;

const TRIGGER_SQL = Object.freeze({
  fleet_scope_command_claim_born_running: `
    CREATE TRIGGER fleet_scope_command_claim_born_running
    BEFORE INSERT ON fleet_scope_command_claim
    WHEN NEW.state IS NOT 'RUNNING'
    BEGIN
      SELECT RAISE(ABORT, 'scope claim must begin running');
    END
  `,
  fleet_scope_command_claim_birth_authority: `
    CREATE TRIGGER fleet_scope_command_claim_birth_authority
    BEFORE INSERT ON fleet_scope_command_claim
    WHEN NEW.owner_epoch IS NOT 1
      OR NEW.created_at_ms IS NOT CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
      OR NEW.lease_deadline_at_ms <= CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
      OR NOT EXISTS (
        SELECT 1 FROM route_scopes AS scope
        JOIN platform_authority_state AS authority ON authority.singleton = 1
        WHERE scope.scope_id COLLATE BINARY IS NEW.scope_id COLLATE BINARY
          AND scope.scope_kind COLLATE BINARY IS 'FLEET'
          AND scope.next_command_claim_epoch > 1
          AND NEW.claim_epoch IS scope.next_command_claim_epoch - 1
          AND scope.state COLLATE BINARY IS NEW.accepted_scope_state COLLATE BINARY
          AND scope.epoch IS NEW.accepted_scope_epoch
          AND scope.current_batch_id COLLATE BINARY IS NEW.accepted_batch_id COLLATE BINARY
          AND NEW.created_deployment_epoch IS authority.deployment_epoch
          AND NEW.owner_deployment_epoch IS authority.deployment_epoch
      )
    BEGIN
      SELECT RAISE(ABORT, 'scope claim birth authority is not exact');
    END
  `,
  fleet_scope_command_claim_no_replace: `
    CREATE TRIGGER fleet_scope_command_claim_no_replace
    BEFORE INSERT ON fleet_scope_command_claim
    WHEN EXISTS (
      SELECT 1 FROM fleet_scope_command_claim AS occupied
      WHERE occupied.rowid IS NEW.rowid
        OR occupied.claim_id COLLATE BINARY IS NEW.claim_id COLLATE BINARY
        OR (occupied.scope_id COLLATE BINARY IS NEW.scope_id COLLATE BINARY
          AND occupied.claim_epoch IS NEW.claim_epoch)
        OR (occupied.kind COLLATE BINARY IS NEW.kind COLLATE BINARY
          AND occupied.command_id COLLATE BINARY IS NEW.command_id COLLATE BINARY)
        OR (NEW.state = 'RUNNING' AND occupied.state = 'RUNNING'
          AND occupied.scope_id COLLATE BINARY IS NEW.scope_id COLLATE BINARY)
    )
    BEGIN
      SELECT RAISE(ABORT, 'scope claim replacement is forbidden');
    END
  `,
  fleet_scope_command_claim_storage_positive: `
    CREATE TRIGGER fleet_scope_command_claim_storage_positive
    AFTER INSERT ON fleet_scope_command_claim WHEN NEW.rowid <= 0
    BEGIN
      SELECT RAISE(ABORT, 'scope claim storage rowid must be positive');
    END
  `,
  fleet_scope_lifecycle_child_ref_no_replace: `
    CREATE TRIGGER fleet_scope_lifecycle_child_ref_no_replace
    BEFORE INSERT ON fleet_scope_lifecycle_child_ref
    WHEN EXISTS (
      SELECT 1 FROM fleet_scope_lifecycle_child_ref AS occupied
      WHERE occupied.rowid IS NEW.rowid
        OR (occupied.scope_claim_id COLLATE BINARY IS NEW.scope_claim_id COLLATE BINARY
          AND occupied.scope_claim_epoch IS NEW.scope_claim_epoch
          AND occupied.child_ordinal IS NEW.child_ordinal)
        OR (occupied.child_kind COLLATE BINARY IS NEW.child_kind COLLATE BINARY
          AND occupied.child_authority_id COLLATE BINARY IS NEW.child_authority_id COLLATE BINARY)
    )
    BEGIN
      SELECT RAISE(ABORT, 'scope lifecycle child replacement is forbidden');
    END
  `,
  fleet_scope_lifecycle_child_ref_storage_positive: `
    CREATE TRIGGER fleet_scope_lifecycle_child_ref_storage_positive
    AFTER INSERT ON fleet_scope_lifecycle_child_ref WHEN NEW.rowid <= 0
    BEGIN
      SELECT RAISE(ABORT, 'scope child storage rowid must be positive');
    END
  `,
  fleet_scope_lifecycle_child_ref_parent_running: `
    CREATE TRIGGER fleet_scope_lifecycle_child_ref_parent_running
    BEFORE INSERT ON fleet_scope_lifecycle_child_ref
    WHEN NOT EXISTS (
      SELECT 1 FROM fleet_scope_command_claim c
      WHERE c.claim_id = NEW.scope_claim_id
        AND c.claim_epoch = NEW.scope_claim_epoch
        AND c.scope_id = NEW.scope_id
        AND c.kind = NEW.scope_claim_kind
        AND c.claim_shape = NEW.scope_claim_shape
        AND c.state = 'RUNNING'
    )
    BEGIN
      SELECT RAISE(ABORT, 'lifecycle child parent claim is not running');
    END
  `,
  fleet_scope_command_claim_identity_immutable: `
    CREATE TRIGGER fleet_scope_command_claim_identity_immutable
    BEFORE UPDATE ON fleet_scope_command_claim
    WHEN NEW.rowid IS NOT OLD.rowid
      OR NEW.claim_id IS NOT OLD.claim_id
      OR NEW.scope_id IS NOT OLD.scope_id
      OR NEW.claim_epoch IS NOT OLD.claim_epoch
      OR NEW.kind IS NOT OLD.kind
      OR NEW.claim_shape IS NOT OLD.claim_shape
      OR NEW.command_id IS NOT OLD.command_id
      OR NEW.immutable_request_digest IS NOT OLD.immutable_request_digest
      OR NEW.accepted_scope_state IS NOT OLD.accepted_scope_state
      OR NEW.accepted_scope_epoch IS NOT OLD.accepted_scope_epoch
      OR NEW.accepted_batch_id IS NOT OLD.accepted_batch_id
      OR NEW.no_lifecycle_child_mode IS NOT OLD.no_lifecycle_child_mode
      OR NEW.initial_child_ordinal IS NOT OLD.initial_child_ordinal
      OR NEW.initial_child_kind IS NOT OLD.initial_child_kind
      OR NEW.initial_child_authority_id IS NOT OLD.initial_child_authority_id
      OR NEW.rotate_operation_id IS NOT OLD.rotate_operation_id
      OR NEW.rotate_step_ordinal IS NOT OLD.rotate_step_ordinal
      OR NEW.rotate_scope_claim_id IS NOT OLD.rotate_scope_claim_id
      OR NEW.rotate_scope_claim_epoch IS NOT OLD.rotate_scope_claim_epoch
      OR NEW.rotate_scope_id IS NOT OLD.rotate_scope_id
      OR NEW.rotate_scope_claim_kind IS NOT OLD.rotate_scope_claim_kind
      OR NEW.rotate_scope_claim_shape IS NOT OLD.rotate_scope_claim_shape
      OR NEW.rotate_immutable_request_digest IS NOT OLD.rotate_immutable_request_digest
      OR NEW.rotate_child_kind IS NOT OLD.rotate_child_kind
      OR NEW.rotate_child_authority_id IS NOT OLD.rotate_child_authority_id
      OR NEW.rotate_creator_executor_epoch IS NOT OLD.rotate_creator_executor_epoch
      OR NEW.rotate_creator_deployment_epoch IS NOT OLD.rotate_creator_deployment_epoch
      OR NEW.rotate_immutable_child_digest IS NOT OLD.rotate_immutable_child_digest
      OR NEW.created_deployment_epoch IS NOT OLD.created_deployment_epoch
      OR NEW.close_turn_admission IS NOT OLD.close_turn_admission
      OR NEW.close_non_lifecycle_admin_admission IS NOT OLD.close_non_lifecycle_admin_admission
      OR NEW.created_at_ms IS NOT OLD.created_at_ms
    BEGIN
      SELECT RAISE(ABORT, 'scope claim identity is immutable');
    END
  `,
  fleet_scope_command_claim_released_frozen: `
    CREATE TRIGGER fleet_scope_command_claim_released_frozen
    BEFORE UPDATE ON fleet_scope_command_claim
    WHEN OLD.state = 'RELEASED'
    BEGIN
      SELECT RAISE(ABORT, 'released scope claim is frozen');
    END
  `,
  fleet_scope_command_claim_retained: `
    CREATE TRIGGER fleet_scope_command_claim_retained
    BEFORE DELETE ON fleet_scope_command_claim
    BEGIN
      SELECT RAISE(ABORT, 'scope claim is retained');
    END
  `,
  fleet_scope_lifecycle_child_ref_immutable: `
    CREATE TRIGGER fleet_scope_lifecycle_child_ref_immutable
    BEFORE UPDATE ON fleet_scope_lifecycle_child_ref
    BEGIN
      SELECT RAISE(ABORT, 'scope lifecycle child ref is immutable');
    END
  `,
  fleet_scope_lifecycle_child_ref_retained: `
    CREATE TRIGGER fleet_scope_lifecycle_child_ref_retained
    BEFORE DELETE ON fleet_scope_lifecycle_child_ref
    BEGIN
      SELECT RAISE(ABORT, 'scope lifecycle child ref is retained');
    END
  `,
  route_batches_scope_claim_link_immutable: `
    CREATE TRIGGER route_batches_scope_claim_link_immutable
    BEFORE UPDATE OF scope_claim_id, scope_claim_epoch, scope_claim_kind,
                     scope_claim_shape, scope_claim_child_ordinal,
                     scope_claim_child_kind
    ON route_batches
    WHEN NEW.scope_claim_id COLLATE BINARY IS NOT OLD.scope_claim_id COLLATE BINARY
      OR NEW.scope_claim_epoch IS NOT OLD.scope_claim_epoch
      OR NEW.scope_claim_kind COLLATE BINARY IS NOT OLD.scope_claim_kind COLLATE BINARY
      OR NEW.scope_claim_shape COLLATE BINARY IS NOT OLD.scope_claim_shape COLLATE BINARY
      OR NEW.scope_claim_child_ordinal IS NOT OLD.scope_claim_child_ordinal
      OR NEW.scope_claim_child_kind COLLATE BINARY
         IS NOT OLD.scope_claim_child_kind COLLATE BINARY
    BEGIN
      SELECT RAISE(ABORT, 'route batch scope claim link is immutable');
    END
  `,
  route_batches_retained: `
    CREATE TRIGGER route_batches_retained
    BEFORE DELETE ON route_batches
    BEGIN
      SELECT RAISE(ABORT, 'route batches are retained');
    END
  `,
  scope_drains_scope_claim_link_immutable: `
    CREATE TRIGGER scope_drains_scope_claim_link_immutable
    BEFORE UPDATE OF scope_claim_id, scope_claim_epoch, scope_claim_kind,
                     scope_claim_shape, scope_claim_child_ordinal,
                     scope_claim_child_kind
    ON scope_drains
    WHEN NEW.scope_claim_id COLLATE BINARY IS NOT OLD.scope_claim_id COLLATE BINARY
      OR NEW.scope_claim_epoch IS NOT OLD.scope_claim_epoch
      OR NEW.scope_claim_kind COLLATE BINARY IS NOT OLD.scope_claim_kind COLLATE BINARY
      OR NEW.scope_claim_shape COLLATE BINARY IS NOT OLD.scope_claim_shape COLLATE BINARY
      OR NEW.scope_claim_child_ordinal IS NOT OLD.scope_claim_child_ordinal
      OR NEW.scope_claim_child_kind COLLATE BINARY
         IS NOT OLD.scope_claim_child_kind COLLATE BINARY
    BEGIN
      SELECT RAISE(ABORT, 'scope drain claim link is immutable');
    END
  `,
  scope_drains_retained: `
    CREATE TRIGGER scope_drains_retained
    BEFORE DELETE ON scope_drains
    BEGIN
      SELECT RAISE(ABORT, 'scope drains are retained');
    END
  `,
  fleet_scope_claim_child_terminal_release: `
    CREATE TRIGGER fleet_scope_claim_child_terminal_release
    BEFORE UPDATE OF state ON fleet_scope_command_claim
    WHEN OLD.state COLLATE BINARY = 'RUNNING'
      AND NEW.state COLLATE BINARY = 'RELEASED'
      AND NEW.release_reason COLLATE BINARY = 'CHILD_TERMINAL'
      AND NOT (
        (NEW.claim_shape COLLATE BINARY = 'UP_FROM_IDLE' AND EXISTS (
          SELECT 1 FROM fleet_scope_lifecycle_child_ref l
          JOIN route_batches b
            ON b.batch_id COLLATE BINARY = l.child_authority_id COLLATE BINARY
          WHERE l.scope_claim_id COLLATE BINARY = NEW.claim_id COLLATE BINARY
            AND l.scope_claim_epoch = NEW.claim_epoch
            AND l.child_kind COLLATE BINARY = 'STARTUP_BATCH'
            AND b.state COLLATE BINARY IN ('ACTIVE', 'ABORTED')
        ))
        OR
        (NEW.claim_shape COLLATE BINARY IN ('DOWN_ACTIVE_DRAIN', 'DOWN_ACTIVE_WAIT')
          AND EXISTS (
          SELECT 1 FROM fleet_scope_lifecycle_child_ref l
          JOIN scope_drains d
            ON d.drain_id COLLATE BINARY = l.child_authority_id COLLATE BINARY
          WHERE l.scope_claim_id COLLATE BINARY = NEW.claim_id COLLATE BINARY
            AND l.scope_claim_epoch = NEW.claim_epoch
            AND l.child_kind COLLATE BINARY = 'DRAIN'
            AND d.state COLLATE BINARY = 'RETIRED'
        ))
      )
    BEGIN
      SELECT RAISE(ABORT, 'linked lifecycle child is not terminal');
    END
  `,
} as const);

const SCHEMA_OBJECTS: readonly SchemaObject[] = Object.freeze([
  {
    type: "table",
    name: "fleet_scope_command_claim",
    tableName: "fleet_scope_command_claim",
    sql: SCOPE_COMMAND_CLAIM_TABLE_SQL,
  },
  {
    type: "table",
    name: "fleet_scope_lifecycle_child_ref",
    tableName: "fleet_scope_lifecycle_child_ref",
    sql: SCOPE_LIFECYCLE_CHILD_REF_TABLE_SQL,
  },
  {
    type: "index",
    name: "fleet_scope_one_running_claim",
    tableName: "fleet_scope_command_claim",
    sql: ONE_RUNNING_CLAIM_INDEX_SQL,
  },
  ...Object.entries(TRIGGER_SQL).map(([name, sql]) => Object.freeze({
    type: "trigger" as const,
    name,
    tableName: name.startsWith("route_batches_")
      ? "route_batches"
      : name.startsWith("scope_drains_")
        ? "scope_drains"
        : name === "fleet_scope_lifecycle_child_ref_parent_running" ||
            name.startsWith("fleet_scope_lifecycle_child_ref_")
          ? "fleet_scope_lifecycle_child_ref"
          : "fleet_scope_command_claim",
    sql,
  })),
]);

export const SCOPE_COMMAND_AUTHORITY_SCHEMA_V12_OBJECT_NAMES = Object.freeze(
  SCHEMA_OBJECTS.map((object) => object.name),
);

const LIFECYCLE_CHILD_MUTATION_PARENT_COLUMNS = Object.freeze([
  "scope_claim_id",
  "scope_claim_epoch",
  "scope_id",
  "child_ordinal",
] as const);

const PROTECTED_TEMP_TABLE_NAMES = Object.freeze([
  "route_scopes",
  "route_batches",
  "scope_drains",
  "fleet_rotate_operation",
  "fleet_rotate_child_ref",
  "fleet_rotate_recovery",
  "fleet_scope_claim_recovery",
  "fleet_scope_command_claim",
  "fleet_scope_lifecycle_child_ref",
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
    throw new Error("schema-v12 scope-command authority requires PRAGMA foreign_keys = 1");
  }
  if (pragmaInteger(database, "recursive_triggers") !== 1) {
    throw new Error("schema-v12 scope-command authority requires PRAGMA recursive_triggers = 1");
  }
  if (pragmaInteger(database, "ignore_check_constraints") !== 0) {
    throw new Error("schema-v12 scope-command authority requires PRAGMA ignore_check_constraints = 0");
  }
  if (pragmaInteger(database, "defer_foreign_keys") !== 0) {
    throw new Error("schema-v12 authority requires PRAGMA defer_foreign_keys = 0");
  }
  if (pragmaInteger(database, "trusted_schema") !== 0) {
    throw new Error("schema-v12 authority requires PRAGMA trusted_schema = 0");
  }
  if (requireWriter && pragmaInteger(database, "query_only") !== 0) {
    throw new Error("schema-v12 scope-command authority installer requires a writer connection");
  }
}

type RequiredColumn = readonly [name: string, type: "TEXT" | "INTEGER" | "BLOB", notNull: 0 | 1];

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
      throw new Error(`schema-v12 scope-command parent ${tableName}.${name} is incompatible`);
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
    throw new Error(`schema-v12 scope-command parent ${tableName} must be STRICT`);
  }
}

function hasUniqueColumns(database: AuthoritySchemaSqlV12, tableName: string, columns: readonly string[]): boolean {
  const indexes = database.prepare(
    `PRAGMA main.index_list(${JSON.stringify(tableName)})`,
  ).all() as Array<{
    readonly name: string;
    readonly unique: number;
    readonly partial: number;
  }>;
  const expectedSet = [...columns].sort();
  let hasExactOrderedBinaryKey = false;
  for (const index of indexes) {
    if (index.unique !== 1 || index.partial !== 0) continue;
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
    const actualSet = keyColumns.map((column) => column.name).sort();
    const hasSameColumnSet = actualSet.length === expectedSet.length &&
      actualSet.every((name, offset) => name === expectedSet[offset]);
    if (!hasSameColumnSet) continue;
    if (keyColumns.some((column) => column.coll?.toUpperCase() !== "BINARY")) {
      return false;
    }
    if (keyColumns.every((column, offset) => column.name === columns[offset])) {
      hasExactOrderedBinaryKey = true;
    }
  }
  return hasExactOrderedBinaryKey;
}

function assertUniqueColumns(
  database: AuthoritySchemaSqlV12,
  tableName: string,
  columns: readonly string[],
): void {
  if (!hasUniqueColumns(database, tableName, columns)) {
    throw new Error(
      `schema-v12 scope-command parent ${tableName} lacks unique (${columns.join(", ")})`,
    );
  }
}

function assertDeferredForeignKeyText(
  database: AuthoritySchemaSqlV12,
  tableName: string,
  expectedSqlFragment: string,
): void {
  const row = database.prepare(
    "SELECT sql FROM sqlite_schema WHERE type = 'table' AND name = ?",
  ).get(tableName) as { readonly sql?: unknown } | undefined;
  if (
    typeof row?.sql !== "string" ||
    !compactSqlStructure(row.sql).includes(compactSqlStructure(expectedSqlFragment))
  ) {
    throw new Error(`schema-v12 scope-command parent ${tableName} lacks its deferred lifecycle FK`);
  }
}

function assertExactForeignKey(
  database: AuthoritySchemaSqlV12,
  tableName: string,
  parentTable: string,
  mappings: readonly (readonly [from: string, to: string])[],
): void {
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
  const groups = new Map<number, typeof rows>();
  for (const row of rows) {
    if (row.table !== parentTable) continue;
    const group = groups.get(row.id) ?? [];
    group.push(row);
    groups.set(row.id, group);
  }
  const found = [...groups.values()].some((group) => {
    group.sort((left, right) => left.seq - right.seq);
    return group.length === mappings.length && group.every((row, offset) => {
      const expected = mappings[offset];
      return expected !== undefined && row.from === expected[0] && row.to === expected[1] &&
        row.on_update === "NO ACTION" && row.on_delete === "NO ACTION";
    });
  });
  if (!found) {
    throw new Error(`schema-v12 scope-command parent ${tableName} lacks its exact lifecycle FK`);
  }
}

function assertParentContracts(database: AuthoritySchemaSqlV12): void {
  assertRequiredColumns(database, "route_scopes", [
    ["scope_id", "TEXT", 1],
    ["next_command_claim_epoch", "INTEGER", 1],
  ]);
  assertUniqueColumns(database, "route_scopes", ["scope_id"]);

  // The complete owner encodes Fleet's mandatory common-child link and both
  // Session-local typed-owner arms. Nullable PRAGMA columns alone prove neither.
  const expectedBatch = SESSION_ROUTE_V12_SCHEMA_OBJECTS.find(
    (object) => object.type === "table" && object.name === "route_batches",
  );
  const actualBatch = database.prepare(
    "SELECT sql FROM main.sqlite_schema WHERE type = 'table' AND name = ?",
  ).get("route_batches");
  if (expectedBatch === undefined || typeof actualBatch?.sql !== "string" ||
      normalizeSqlStructure(actualBatch.sql) !== normalizeSqlStructure(expectedBatch.sql)) {
    throw new Error("schema-v12 scope-command route batch branch contract is not exact");
  }

  const lifecycleColumns: readonly RequiredColumn[] = [
    ["scope_id", "TEXT", 1],
    ["scope_claim_id", "TEXT", 1],
    ["scope_claim_epoch", "INTEGER", 1],
    ["scope_claim_kind", "TEXT", 1],
    ["scope_claim_shape", "TEXT", 1],
    ["scope_claim_child_ordinal", "INTEGER", 1],
    ["scope_claim_child_kind", "TEXT", 1],
    ["state", "TEXT", 1],
  ];
  assertRequiredColumns(database, "route_batches", [
    ["batch_id", "TEXT", 1],
    ["scope_id", "TEXT", 1],
    ["scope_claim_id", "TEXT", 0],
    ["scope_claim_epoch", "INTEGER", 0],
    ["scope_claim_kind", "TEXT", 0],
    ["scope_claim_shape", "TEXT", 0],
    ["scope_claim_child_ordinal", "INTEGER", 0],
    ["scope_claim_child_kind", "TEXT", 0],
    ["state", "TEXT", 1],
  ]);
  assertUniqueColumns(database, "route_batches", [
    "batch_id", "scope_id", "scope_claim_id", "scope_claim_epoch", "scope_claim_kind",
    "scope_claim_shape", "scope_claim_child_ordinal", "scope_claim_child_kind",
  ]);
  assertExactForeignKey(database, "route_batches", "fleet_scope_lifecycle_child_ref", [
    ["scope_claim_id", "scope_claim_id"],
    ["scope_claim_epoch", "scope_claim_epoch"],
    ["scope_id", "scope_id"],
    ["scope_claim_kind", "scope_claim_kind"],
    ["scope_claim_shape", "scope_claim_shape"],
    ["scope_claim_child_ordinal", "child_ordinal"],
    ["scope_claim_child_kind", "child_kind"],
    ["batch_id", "child_authority_id"],
  ]);
  assertDeferredForeignKeyText(
    database,
    "route_batches",
    `FOREIGN KEY (
       scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
       scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind, batch_id
     ) REFERENCES fleet_scope_lifecycle_child_ref (
       scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
       scope_claim_shape, child_ordinal, child_kind, child_authority_id
     ) DEFERRABLE INITIALLY DEFERRED`,
  );

  assertRequiredColumns(database, "scope_drains", [
    ["drain_id", "TEXT", 1],
    ...lifecycleColumns,
  ]);
  assertUniqueColumns(database, "scope_drains", [
    "drain_id", "scope_id", "scope_claim_id", "scope_claim_epoch", "scope_claim_kind",
    "scope_claim_shape", "scope_claim_child_ordinal", "scope_claim_child_kind",
  ]);
  assertExactForeignKey(database, "scope_drains", "fleet_scope_lifecycle_child_ref", [
    ["scope_claim_id", "scope_claim_id"],
    ["scope_claim_epoch", "scope_claim_epoch"],
    ["scope_id", "scope_id"],
    ["scope_claim_kind", "scope_claim_kind"],
    ["scope_claim_shape", "scope_claim_shape"],
    ["scope_claim_child_ordinal", "child_ordinal"],
    ["scope_claim_child_kind", "child_kind"],
    ["drain_id", "child_authority_id"],
  ]);
  assertDeferredForeignKeyText(
    database,
    "scope_drains",
    `FOREIGN KEY (
       scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
       scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind, drain_id
     ) REFERENCES fleet_scope_lifecycle_child_ref (
       scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
       scope_claim_shape, child_ordinal, child_kind, child_authority_id
     ) DEFERRABLE INITIALLY DEFERRED`,
  );

  assertRequiredColumns(database, "fleet_rotate_operation", [
    ["operation_id", "TEXT", 1],
    ["scope_claim_id", "TEXT", 1],
    ["scope_claim_epoch", "INTEGER", 1],
    ["scope_id", "TEXT", 1],
    ["scope_claim_kind", "TEXT", 1],
    ["scope_claim_shape", "TEXT", 1],
    ["immutable_request_digest", "TEXT", 1],
    ["executor_epoch", "INTEGER", 1],
    ["executor_deployment_epoch", "INTEGER", 1],
    ["executor_lease_owner_id", "TEXT", 1],
    ["executor_lease_deadline_at_ms", "INTEGER", 1],
  ]);
  assertUniqueColumns(database, "fleet_rotate_operation", [
    "operation_id", "scope_claim_id", "scope_claim_epoch", "scope_id", "scope_claim_kind",
    "scope_claim_shape", "immutable_request_digest",
  ]);
  assertUniqueColumns(database, "fleet_rotate_operation", [
    "operation_id", "scope_claim_id", "scope_claim_epoch", "executor_epoch",
    "executor_deployment_epoch", "executor_lease_owner_id", "executor_lease_deadline_at_ms",
  ]);

  assertRequiredColumns(database, "fleet_rotate_child_ref", [
    ["operation_id", "TEXT", 1],
    ["scope_claim_id", "TEXT", 1],
    ["scope_claim_epoch", "INTEGER", 1],
    ["scope_id", "TEXT", 1],
    ["scope_claim_kind", "TEXT", 1],
    ["scope_claim_shape", "TEXT", 1],
    ["step_ordinal", "INTEGER", 1],
    ["child_kind", "TEXT", 1],
    ["child_authority_id", "TEXT", 1],
    ["immutable_request_digest", "TEXT", 1],
    ["creator_executor_epoch", "INTEGER", 1],
    ["creator_deployment_epoch", "INTEGER", 1],
    ["immutable_child_digest", "TEXT", 1],
  ]);
  assertUniqueColumns(database, "fleet_rotate_child_ref", [
    "operation_id", "scope_claim_id", "scope_claim_epoch", "scope_id", "scope_claim_kind",
    "scope_claim_shape", "step_ordinal", "child_kind", "child_authority_id",
  ]);
  assertUniqueColumns(database, "fleet_rotate_child_ref", [
    "operation_id", "scope_claim_id", "scope_claim_epoch", "scope_id", "scope_claim_kind",
    "scope_claim_shape", "step_ordinal", "child_kind", "child_authority_id",
    "immutable_request_digest", "creator_executor_epoch", "creator_deployment_epoch",
    "immutable_child_digest",
  ]);
}

function assertSchemaObjects(
  database: AuthoritySchemaSqlV12,
  composition: "standalone" | "rotate" | "full",
): void {
  // This owned table is the structural parent of the final-v12 claim-owned
  // mutation link. Inspect the real SQLite key rather than trusting DDL text:
  // order and BINARY collation are part of the FK identity.
  assertUniqueColumns(
    database,
    "fleet_scope_lifecycle_child_ref",
    LIFECYCLE_CHILD_MUTATION_PARENT_COLUMNS,
  );
  const expectedSchemaObjects: readonly SchemaObject[] = composition === "standalone"
    ? SCHEMA_OBJECTS
    : composition === "rotate"
      ? [...SCHEMA_OBJECTS, ROTATE_SCOPE_COMMAND_AUXILIARY_OBJECT]
      : [
        ...SCHEMA_OBJECTS,
        ROTATE_SCOPE_COMMAND_AUXILIARY_OBJECT,
        ...SCOPE_CLAIM_RECOVERY_SCOPE_COMMAND_AUXILIARY_OBJECTS,
      ];
  const rows = database.prepare(
    `SELECT type, name, tbl_name, sql
     FROM sqlite_schema
     WHERE name IN (${expectedSchemaObjects.map(() => "?").join(", ")})
     ORDER BY name`,
  ).all(...expectedSchemaObjects.map((object) => object.name)) as Array<{
    readonly type: string;
    readonly name: string;
    readonly tbl_name: string;
    readonly sql: string | null;
  }>;
  if (rows.length !== expectedSchemaObjects.length) {
    throw new Error("schema-v12 scope-command authority objects are missing");
  }
  const actual = new Map(rows.map((row) => [row.name, row]));
  for (const expected of expectedSchemaObjects) {
    const row = actual.get(expected.name);
    if (
      row === undefined ||
      row.type !== expected.type ||
      row.tbl_name !== expected.tableName ||
      typeof row.sql !== "string" ||
      normalizeSqlStructure(row.sql) !== normalizeSqlStructure(expected.sql)
    ) {
      throw new Error(`schema-v12 scope-command authority object mismatch: ${expected.name}`);
    }
  }

  const ownedTableNames = [
    "fleet_scope_command_claim",
    "fleet_scope_lifecycle_child_ref",
  ] as const;
  const auxiliary = database.prepare(
    `SELECT type, name, tbl_name
     FROM sqlite_schema
     WHERE sql IS NOT NULL
       AND type IN ('index', 'trigger')
       AND tbl_name COLLATE NOCASE IN (${ownedTableNames.map(() => "?").join(", ")})
     ORDER BY type, name`,
  ).all(...ownedTableNames) as Array<{
    readonly type: string;
    readonly name: string;
    readonly tbl_name: string;
  }>;
  const expectedAuxiliary = expectedSchemaObjects
    .filter((object) =>
      (object.type === "index" || object.type === "trigger") &&
      ownedTableNames.some((tableName) => tableName === object.tableName)
    )
    .map((object) => `${object.type}:${object.name}:${object.tableName}`)
    .sort();
  const actualAuxiliary = auxiliary
    .map((object) => `${object.type}:${object.name}:${object.tbl_name}`)
    .sort();
  if (
    actualAuxiliary.length !== expectedAuxiliary.length ||
    actualAuxiliary.some((object, index) => object !== expectedAuxiliary[index])
  ) {
    throw new Error("schema-v12 scope-command authority has unexpected owned auxiliary objects");
  }
}

/**
 * Installs the final table/FK shapes for the schema-v12 scope-command claim and
 * common lifecycle-link slice. The caller owns clean creation of the asserted
 * parent tables. This fragment alone is not a publishable schema-v12 authority:
 * the full installer must also add the separately reviewed recovery owner/release
 * guards, mutation-admission guards, and concrete rotate authority before writing
 * the route-authority v12 migration row.
 */
export function installScopeCommandAuthoritySchemaV12(database: AuthoritySchemaSqlV12): void {
  assertAuthorityConnection(database, true);
  assertNoTemporaryAuthorityObjects(
    database,
    PROTECTED_TEMP_TABLE_NAMES,
    "schema-v12 scope-command authority",
  );
  assertParentContracts(database);
  database.exec("SAVEPOINT install_scope_command_authority_schema_v12");
  try {
    database.exec(`${SCOPE_COMMAND_CLAIM_TABLE_SQL};`);
    database.exec(`${SCOPE_LIFECYCLE_CHILD_REF_TABLE_SQL};`);
    database.exec(`${ONE_RUNNING_CLAIM_INDEX_SQL};`);
    for (const sql of Object.values(TRIGGER_SQL)) database.exec(`${sql};`);
    assertScopeCommandAuthoritySchemaV12(database);
    database.exec("RELEASE install_scope_command_authority_schema_v12");
  } catch (error) {
    try {
      database.exec("ROLLBACK TO install_scope_command_authority_schema_v12");
      database.exec("RELEASE install_scope_command_authority_schema_v12");
    } catch {
      // Preserve the installation failure. A separately terminated outer
      // transaction makes this connection the caller's responsibility.
    }
    throw error;
  }
}

/**
 * Fails closed on a wrong connection, incompatible parents, or changed owned
 * object. The rotate composition admits exactly its shared reverse guard; it
 * is not a caller-supplied auxiliary-object allowlist.
 */
export function assertScopeCommandAuthoritySchemaV12(
  database: AuthoritySchemaSqlV12,
  composition: "standalone" | "rotate" | "full" = "standalone",
): void {
  assertAuthorityConnection(database, false);
  assertNoTemporaryAuthorityObjects(
    database,
    PROTECTED_TEMP_TABLE_NAMES,
    "schema-v12 scope-command authority",
  );
  assertParentContracts(database);
  assertSchemaObjects(database, composition);
  const violations = database.prepare("PRAGMA foreign_key_check").all();
  if (violations.length !== 0) {
    throw new Error("schema-v12 scope-command authority has foreign key violations");
  }
}
