import type { AuthoritySchemaSqlV12 } from "./scope-command-authority-schema-v12.ts";

import { A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT } from "./deployment-binding-authority-v4-schema.ts";
import { SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS } from "./platform/session-authority-v12-cross-guards.ts";
import {
  assertScopeCommandAuthoritySchemaV12,
  installScopeCommandAuthoritySchemaV12,
} from "./scope-command-authority-schema-v12.ts";
import { ROTATE_SCOPE_COMMAND_AUXILIARY_OBJECT } from "./scope-command-rotate-composition-schema-v12.ts";
import {
  compactSqlStructure,
  normalizeSqlStructure,
} from "./sqlite-schema-sql.ts";

type SqlRow = Record<string, null | number | bigint | string | Uint8Array>;

type SchemaObject = Readonly<{
  type: "table" | "view" | "trigger";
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

const SHA256_DIGEST_CHECK = (column: string): string => `
  length(CAST(${column} AS BLOB)) = 71
  AND instr(${column}, char(0)) = 0
  AND substr(${column}, 1, 7) = 'sha256:'
  AND substr(${column}, 8) NOT GLOB '*[^0-9a-f]*'
`;

const SCOPE_ID_CHECK = (column: string): string => `
  length(CAST(${column} AS BLOB)) = 32
  AND instr(${column}, char(0)) = 0
  AND ${column} NOT GLOB '*[^0-9a-f]*'
`;

const BOUNDED_TEXT_CHECK = (column: string): string => `
  length(CAST(${column} AS BLOB)) BETWEEN 1 AND 1024
  AND instr(${column}, char(0)) = 0
`;

const ROTATE_OPERATION_KEY_TABLE_SQL = `
  CREATE TABLE fleet_rotate_operation_key (
    operation_id TEXT PRIMARY KEY CHECK (${UUID_CHECK("operation_id")})
      REFERENCES fleet_rotate_operation(operation_id)
      DEFERRABLE INITIALLY DEFERRED,
    created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0)
  ) STRICT
`;

const ROTATE_OPERATION_TABLE_SQL = `
  CREATE TABLE fleet_rotate_operation (
    operation_id TEXT PRIMARY KEY CHECK (${UUID_CHECK("operation_id")})
      REFERENCES fleet_rotate_operation_key(operation_id)
      DEFERRABLE INITIALLY DEFERRED,
    service_principal_id TEXT NOT NULL CHECK (${BOUNDED_TEXT_CHECK("service_principal_id")}),
    actor_assertion_id TEXT CHECK (
      actor_assertion_id IS NULL OR (${BOUNDED_TEXT_CHECK("actor_assertion_id")})
    ),
    trace_id TEXT NOT NULL CHECK (${BOUNDED_TEXT_CHECK("trace_id")}),
    reason TEXT NOT NULL CHECK (${BOUNDED_TEXT_CHECK("reason")}),
    scope_id TEXT NOT NULL CHECK (${SCOPE_ID_CHECK("scope_id")}),
    expected_scope_state TEXT NOT NULL CHECK (expected_scope_state = 'ACTIVE'),
    expected_scope_epoch INTEGER NOT NULL CHECK (expected_scope_epoch >= 0),
    expected_old_batch_id TEXT NOT NULL CHECK (${UUID_CHECK("expected_old_batch_id")}),
    scope_claim_id TEXT NOT NULL CHECK (${UUID_CHECK("scope_claim_id")}),
    scope_claim_epoch INTEGER NOT NULL CHECK (scope_claim_epoch > 0),
    scope_claim_kind TEXT NOT NULL CHECK (scope_claim_kind = 'ROTATE'),
    scope_claim_shape TEXT NOT NULL CHECK (scope_claim_shape = 'ROTATE_ACTIVE'),
    scope_claim_ref_ordinal INTEGER NOT NULL CHECK (scope_claim_ref_ordinal = 1),
    scope_claim_ref_kind TEXT NOT NULL CHECK (scope_claim_ref_kind = 'SCOPE_CLAIM'),
    scope_claim_ref_authority_id TEXT NOT NULL
      CHECK (scope_claim_ref_authority_id = scope_claim_id),
    created_deployment_epoch INTEGER NOT NULL CHECK (created_deployment_epoch > 0),
    executor_deployment_epoch INTEGER NOT NULL CHECK (executor_deployment_epoch > 0),
    deployment_binding_id TEXT NOT NULL,
    deployment_binding_digest TEXT NOT NULL
      CHECK (${SHA256_DIGEST_CHECK("deployment_binding_digest")}),
    deployment_binding_publication_epoch INTEGER NOT NULL
      CHECK (deployment_binding_publication_epoch > 0),
    ordered_desired_fleet_bytes BLOB NOT NULL
      CHECK (length(ordered_desired_fleet_bytes) BETWEEN 1 AND 8388608),
    immutable_request_digest TEXT NOT NULL
      CHECK (${HEX_DIGEST_CHECK("immutable_request_digest")}),
    state TEXT NOT NULL CHECK (state IN ('RUNNING', 'SUCCEEDED', 'FAILED')),
    executor_epoch INTEGER NOT NULL CHECK (executor_epoch > 0),
    executor_lease_owner_id TEXT NOT NULL
      CHECK (${BOUNDED_TEXT_CHECK("executor_lease_owner_id")}),
    executor_lease_verifier BLOB NOT NULL
      CHECK (typeof(executor_lease_verifier) = 'blob'
        AND length(executor_lease_verifier) = 32),
    executor_lease_deadline_at_ms INTEGER NOT NULL
      CHECK (executor_lease_deadline_at_ms >= 0),
    recovery_eligible_cause TEXT
      CHECK (recovery_eligible_cause IS NULL
        OR recovery_eligible_cause = 'DEPLOYMENT_RESTORED'),
    recovery_eligible_at_ms INTEGER
      CHECK (recovery_eligible_at_ms IS NULL OR recovery_eligible_at_ms >= 0),
    terminal_result_bytes BLOB,
    terminal_result_digest TEXT
      CHECK (terminal_result_digest IS NULL
        OR (${HEX_DIGEST_CHECK("terminal_result_digest")})),
    created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
    completed_at_ms INTEGER
      CHECK (completed_at_ms IS NULL OR completed_at_ms >= created_at_ms),
    recovery_executor_epoch INTEGER GENERATED ALWAYS AS
      (CASE WHEN executor_epoch > 1 THEN executor_epoch END) VIRTUAL,
    terminal_recovery_executor_epoch INTEGER GENERATED ALWAYS AS
      (CASE WHEN executor_epoch > 1 AND state IN ('SUCCEEDED', 'FAILED') THEN executor_epoch END) VIRTUAL,
    UNIQUE (operation_id, recovery_executor_epoch),
    UNIQUE (operation_id, terminal_recovery_executor_epoch),
    FOREIGN KEY (operation_id, recovery_executor_epoch)
      REFERENCES fleet_rotate_recovery(rotate_operation_id, eligible_executor_epoch)
      DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (operation_id, terminal_recovery_executor_epoch)
      REFERENCES fleet_rotate_recovery(rotate_operation_id, completed_executor_epoch)
      DEFERRABLE INITIALLY DEFERRED,
    UNIQUE (scope_claim_id),
    UNIQUE (
      operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
      scope_claim_shape, immutable_request_digest
    ),
    UNIQUE (
      operation_id, scope_claim_id, scope_claim_epoch, executor_epoch,
      executor_deployment_epoch, executor_lease_owner_id,
      executor_lease_deadline_at_ms
    ),
    CHECK (
      (state = 'RUNNING' AND terminal_result_bytes IS NULL
        AND terminal_result_digest IS NULL AND completed_at_ms IS NULL)
      OR
      (state IN ('SUCCEEDED', 'FAILED') AND terminal_result_bytes IS NOT NULL
        AND terminal_result_digest IS NOT NULL AND completed_at_ms IS NOT NULL)
    ),
    CHECK (
      (recovery_eligible_cause IS NULL AND recovery_eligible_at_ms IS NULL)
      OR
      (state = 'RUNNING' AND recovery_eligible_cause = 'DEPLOYMENT_RESTORED'
        AND recovery_eligible_at_ms IS NOT NULL)
    ),
    FOREIGN KEY (
      deployment_binding_id, deployment_binding_digest,
      deployment_binding_publication_epoch
    ) REFERENCES fleet_deployment_bindings (
      binding_id, binding_digest, publication_epoch
    ),
    FOREIGN KEY (
      operation_id, scope_claim_id, scope_claim_epoch, scope_id,
      scope_claim_kind, scope_claim_shape, immutable_request_digest
    ) REFERENCES fleet_scope_command_claim (
      rotate_operation_id, claim_id, claim_epoch, scope_id, kind, claim_shape,
      immutable_request_digest
    ) DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (
      operation_id, scope_claim_id, scope_claim_epoch, executor_epoch,
      executor_deployment_epoch, executor_lease_owner_id,
      executor_lease_deadline_at_ms
    ) REFERENCES fleet_scope_command_claim (
      rotate_operation_id, claim_id, claim_epoch, owner_epoch,
      owner_deployment_epoch, lease_owner_id, lease_deadline_at_ms
    ) DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (
      operation_id, scope_claim_id, scope_claim_epoch, scope_id,
      scope_claim_kind, scope_claim_shape, scope_claim_ref_ordinal,
      scope_claim_ref_kind, scope_claim_ref_authority_id
    ) REFERENCES fleet_rotate_child_ref (
      operation_id, scope_claim_id, scope_claim_epoch, scope_id,
      scope_claim_kind, scope_claim_shape, step_ordinal,
      child_kind, child_authority_id
    ) DEFERRABLE INITIALLY DEFERRED
  ) STRICT
`;

const ROTATE_PREFLIGHT_TABLE_SQL = `
  CREATE TABLE fleet_rotate_preflight_filesystem (
    preflight_id TEXT PRIMARY KEY CHECK (${UUID_CHECK("preflight_id")}),
    rotate_operation_id TEXT NOT NULL,
    rotate_step_ordinal INTEGER NOT NULL CHECK (rotate_step_ordinal > 0),
    rotate_scope_claim_id TEXT NOT NULL CHECK (${UUID_CHECK("rotate_scope_claim_id")}),
    rotate_scope_claim_epoch INTEGER NOT NULL CHECK (rotate_scope_claim_epoch > 0),
    rotate_scope_id TEXT NOT NULL CHECK (${SCOPE_ID_CHECK("rotate_scope_id")}),
    rotate_scope_claim_kind TEXT NOT NULL CHECK (rotate_scope_claim_kind = 'ROTATE'),
    rotate_scope_claim_shape TEXT NOT NULL
      CHECK (rotate_scope_claim_shape = 'ROTATE_ACTIVE'),
    rotate_immutable_request_digest TEXT NOT NULL
      CHECK (${HEX_DIGEST_CHECK("rotate_immutable_request_digest")}),
    rotate_child_kind TEXT NOT NULL CHECK (rotate_child_kind = 'PREFLIGHT_FILESYSTEM'),
    rotate_child_authority_id TEXT NOT NULL
      CHECK (rotate_child_authority_id = preflight_id),
    rotate_creator_executor_epoch INTEGER NOT NULL
      CHECK (rotate_creator_executor_epoch > 0),
    rotate_creator_deployment_epoch INTEGER NOT NULL
      CHECK (rotate_creator_deployment_epoch > 0),
    rotate_immutable_child_digest TEXT NOT NULL
      CHECK (${HEX_DIGEST_CHECK("rotate_immutable_child_digest")}),
    deployment_binding_digest TEXT NOT NULL
      CHECK (${SHA256_DIGEST_CHECK("deployment_binding_digest")}),
    canonical_roots_and_projections_json TEXT NOT NULL,
    immutable_input_digest TEXT NOT NULL CHECK (${HEX_DIGEST_CHECK("immutable_input_digest")}),
    state TEXT NOT NULL CHECK (state IN ('INTENDED', 'VERIFIED', 'FAILED')),
    created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
    completed_at_ms INTEGER
      CHECK (completed_at_ms IS NULL OR completed_at_ms >= created_at_ms),
    CHECK (
      (state = 'INTENDED' AND completed_at_ms IS NULL)
      OR (state IN ('VERIFIED', 'FAILED') AND completed_at_ms IS NOT NULL)
    ),
    FOREIGN KEY (
      rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch,
      rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape,
      rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id,
      rotate_immutable_request_digest, rotate_creator_executor_epoch,
      rotate_creator_deployment_epoch, rotate_immutable_child_digest
    ) REFERENCES fleet_rotate_child_ref (
      operation_id, scope_claim_id, scope_claim_epoch, scope_id,
      scope_claim_kind, scope_claim_shape, step_ordinal,
      child_kind, child_authority_id, immutable_request_digest,
      creator_executor_epoch, creator_deployment_epoch, immutable_child_digest
    ) DEFERRABLE INITIALLY DEFERRED
  ) STRICT
`;

const ROTATE_CHILD_REF_TABLE_SQL = `
  CREATE TABLE fleet_rotate_child_ref (
    operation_id TEXT NOT NULL,
    scope_claim_id TEXT NOT NULL CHECK (${UUID_CHECK("scope_claim_id")}),
    scope_claim_epoch INTEGER NOT NULL CHECK (scope_claim_epoch > 0),
    scope_id TEXT NOT NULL CHECK (${SCOPE_ID_CHECK("scope_id")}),
    scope_claim_kind TEXT NOT NULL CHECK (scope_claim_kind = 'ROTATE'),
    scope_claim_shape TEXT NOT NULL CHECK (scope_claim_shape = 'ROTATE_ACTIVE'),
    step_ordinal INTEGER NOT NULL CHECK (step_ordinal > 0),
    child_kind TEXT NOT NULL CHECK (child_kind IN (
      'SCOPE_CLAIM', 'PREFLIGHT_FILESYSTEM', 'DRAIN', 'RETIREMENT',
      'WORKSPACE_CAPTURE', 'STARTUP_BATCH', 'STARTUP_ROUTE',
      'WORKSPACE_RESTORE', 'RESTORE_RECOVERY', 'PREPARED_CLEANUP',
      'STARTUP_ORPHAN_RECOVERY'
    )),
    child_authority_id TEXT NOT NULL CHECK (${UUID_CHECK("child_authority_id")}),
    lifecycle_ref_authority_id TEXT
      CHECK (lifecycle_ref_authority_id IS NULL
        OR (${UUID_CHECK("lifecycle_ref_authority_id")})),
    creator_executor_epoch INTEGER NOT NULL CHECK (creator_executor_epoch > 0),
    creator_deployment_epoch INTEGER NOT NULL CHECK (creator_deployment_epoch > 0),
    immutable_request_digest TEXT NOT NULL
      CHECK (${HEX_DIGEST_CHECK("immutable_request_digest")}),
    immutable_child_digest TEXT NOT NULL CHECK (${HEX_DIGEST_CHECK("immutable_child_digest")}),
    created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
    PRIMARY KEY (operation_id, step_ordinal),
    UNIQUE (child_kind, child_authority_id),
    UNIQUE (operation_id, child_kind, child_authority_id),
    UNIQUE (
      operation_id, scope_claim_id, scope_claim_epoch, scope_id,
      scope_claim_kind, scope_claim_shape, step_ordinal,
      child_kind, child_authority_id
    ),
    UNIQUE (
      operation_id, scope_claim_id, scope_claim_epoch, scope_id,
      scope_claim_kind, scope_claim_shape, step_ordinal,
      child_kind, child_authority_id, immutable_request_digest,
      creator_executor_epoch, creator_deployment_epoch, immutable_child_digest
    ),
    CHECK (
      (child_kind IN ('DRAIN', 'STARTUP_BATCH')
        AND lifecycle_ref_authority_id IS NOT NULL
        AND lifecycle_ref_authority_id = child_authority_id)
      OR
      (child_kind NOT IN ('DRAIN', 'STARTUP_BATCH')
        AND lifecycle_ref_authority_id IS NULL)
    ),
    FOREIGN KEY (
      operation_id, scope_claim_id, scope_claim_epoch, scope_id,
      scope_claim_kind, scope_claim_shape, immutable_request_digest
    ) REFERENCES fleet_rotate_operation (
      operation_id, scope_claim_id, scope_claim_epoch, scope_id,
      scope_claim_kind, scope_claim_shape, immutable_request_digest
    ) DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (
      scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
      scope_claim_shape, step_ordinal, child_kind, lifecycle_ref_authority_id
    ) REFERENCES fleet_scope_lifecycle_child_ref (
      scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind,
      scope_claim_shape, child_ordinal, child_kind, child_authority_id
    ) DEFERRABLE INITIALLY DEFERRED
  ) STRICT
`;

const ROTATE_RECOVERY_TABLE_SQL = `
  CREATE TABLE fleet_rotate_recovery (
    recovery_operation_id TEXT PRIMARY KEY CHECK (${UUID_CHECK("recovery_operation_id")}),
    rotate_operation_id TEXT NOT NULL,
    service_principal_id TEXT NOT NULL CHECK (${BOUNDED_TEXT_CHECK("service_principal_id")}),
    trace_id TEXT NOT NULL CHECK (${BOUNDED_TEXT_CHECK("trace_id")}),
    reason TEXT NOT NULL CHECK (${BOUNDED_TEXT_CHECK("reason")}),
    expected_request_digest TEXT NOT NULL CHECK (${HEX_DIGEST_CHECK("expected_request_digest")}),
    expected_executor_epoch INTEGER NOT NULL CHECK (expected_executor_epoch > 0),
    expected_executor_deployment_epoch INTEGER NOT NULL
      CHECK (expected_executor_deployment_epoch > 0),
    expected_executor_lease_owner_id TEXT NOT NULL
      CHECK (${BOUNDED_TEXT_CHECK("expected_executor_lease_owner_id")}),
    expected_executor_lease_verifier BLOB NOT NULL
      CHECK (typeof(expected_executor_lease_verifier) = 'blob'
        AND length(expected_executor_lease_verifier) = 32),
    expected_executor_lease_deadline_at_ms INTEGER NOT NULL
      CHECK (expected_executor_lease_deadline_at_ms >= 0),
    expected_recovery_eligible_cause TEXT
      CHECK (expected_recovery_eligible_cause IS NULL
        OR expected_recovery_eligible_cause = 'DEPLOYMENT_RESTORED'),
    expected_recovery_eligible_at_ms INTEGER
      CHECK (expected_recovery_eligible_at_ms IS NULL
        OR expected_recovery_eligible_at_ms >= 0),
    expected_scope_claim_id TEXT NOT NULL CHECK (${UUID_CHECK("expected_scope_claim_id")}),
    expected_scope_claim_epoch INTEGER NOT NULL CHECK (expected_scope_claim_epoch > 0),
    expected_scope_id TEXT NOT NULL CHECK (${SCOPE_ID_CHECK("expected_scope_id")}),
    expected_scope_claim_kind TEXT NOT NULL CHECK (expected_scope_claim_kind = 'ROTATE'),
    expected_scope_claim_shape TEXT NOT NULL
      CHECK (expected_scope_claim_shape = 'ROTATE_ACTIVE'),
    expected_scope_claim_owner_epoch INTEGER NOT NULL
      CHECK (expected_scope_claim_owner_epoch > 0),
    expected_scope_claim_owner_deployment_epoch INTEGER NOT NULL
      CHECK (expected_scope_claim_owner_deployment_epoch > 0),
    expected_scope_claim_lease_owner_id TEXT NOT NULL
      CHECK (${BOUNDED_TEXT_CHECK("expected_scope_claim_lease_owner_id")}),
    expected_scope_claim_lease_verifier BLOB NOT NULL
      CHECK (typeof(expected_scope_claim_lease_verifier) = 'blob'
        AND length(expected_scope_claim_lease_verifier) = 32),
    expected_scope_claim_lease_deadline_at_ms INTEGER NOT NULL
      CHECK (expected_scope_claim_lease_deadline_at_ms >= 0),
    claimed_executor_epoch INTEGER NOT NULL CHECK (claimed_executor_epoch > 0),
    claimed_executor_deployment_epoch INTEGER NOT NULL
      CHECK (claimed_executor_deployment_epoch > 0),
    claimed_executor_lease_owner_id TEXT NOT NULL
      CHECK (${BOUNDED_TEXT_CHECK("claimed_executor_lease_owner_id")}),
    claimed_executor_lease_verifier BLOB NOT NULL
      CHECK (typeof(claimed_executor_lease_verifier) = 'blob'
        AND length(claimed_executor_lease_verifier) = 32),
    claimed_executor_lease_deadline_at_ms INTEGER NOT NULL
      CHECK (claimed_executor_lease_deadline_at_ms >= 0),
    claimed_scope_claim_owner_epoch INTEGER NOT NULL
      CHECK (claimed_scope_claim_owner_epoch > 0),
    claimed_scope_claim_owner_deployment_epoch INTEGER NOT NULL
      CHECK (claimed_scope_claim_owner_deployment_epoch > 0),
    claimed_scope_claim_lease_owner_id TEXT NOT NULL
      CHECK (${BOUNDED_TEXT_CHECK("claimed_scope_claim_lease_owner_id")}),
    claimed_scope_claim_lease_verifier BLOB NOT NULL
      CHECK (typeof(claimed_scope_claim_lease_verifier) = 'blob'
        AND length(claimed_scope_claim_lease_verifier) = 32),
    claimed_scope_claim_lease_deadline_at_ms INTEGER NOT NULL
      CHECK (claimed_scope_claim_lease_deadline_at_ms >= 0),
    immutable_input_digest TEXT NOT NULL CHECK (${HEX_DIGEST_CHECK("immutable_input_digest")}),
    state TEXT NOT NULL CHECK (state IN ('CLAIMED', 'COMPLETED', 'SUPERSEDED')),
    created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
    completed_at_ms INTEGER
      CHECK (completed_at_ms IS NULL OR completed_at_ms >= created_at_ms),
    eligible_executor_epoch INTEGER GENERATED ALWAYS AS
      (CASE WHEN state IN ('CLAIMED', 'COMPLETED') THEN claimed_executor_epoch END) VIRTUAL,
    pending_executor_epoch INTEGER GENERATED ALWAYS AS
      (CASE WHEN state = 'CLAIMED' THEN claimed_executor_epoch END) VIRTUAL,
    completed_executor_epoch INTEGER GENERATED ALWAYS AS
      (CASE WHEN state = 'COMPLETED' THEN claimed_executor_epoch END) VIRTUAL,
    UNIQUE (rotate_operation_id, eligible_executor_epoch),
    UNIQUE (rotate_operation_id, completed_executor_epoch),
    FOREIGN KEY (rotate_operation_id, pending_executor_epoch)
      REFERENCES fleet_rotate_operation(operation_id, recovery_executor_epoch)
      DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (rotate_operation_id, completed_executor_epoch)
      REFERENCES fleet_rotate_operation(operation_id, terminal_recovery_executor_epoch)
      DEFERRABLE INITIALLY DEFERRED,
    UNIQUE (rotate_operation_id, expected_executor_epoch),
    CHECK (
      (state = 'CLAIMED' AND completed_at_ms IS NULL)
      OR (state IN ('COMPLETED', 'SUPERSEDED') AND completed_at_ms IS NOT NULL)
    ),
    CHECK (
      (expected_recovery_eligible_cause IS NULL
        AND expected_recovery_eligible_at_ms IS NULL)
      OR
      (expected_recovery_eligible_cause = 'DEPLOYMENT_RESTORED'
        AND expected_recovery_eligible_at_ms IS NOT NULL)
    ),
    CHECK (expected_executor_epoch = expected_scope_claim_owner_epoch
      AND expected_executor_epoch < 9223372036854775807),
    CHECK (claimed_executor_epoch = expected_executor_epoch + 1
      AND claimed_scope_claim_owner_epoch = claimed_executor_epoch),
    CHECK (expected_executor_deployment_epoch =
      expected_scope_claim_owner_deployment_epoch),
    CHECK (claimed_executor_deployment_epoch =
      claimed_scope_claim_owner_deployment_epoch),
    CHECK (expected_executor_lease_owner_id = expected_scope_claim_lease_owner_id
      AND expected_executor_lease_deadline_at_ms = expected_scope_claim_lease_deadline_at_ms
      AND expected_executor_lease_verifier <> expected_scope_claim_lease_verifier),
    CHECK (claimed_executor_lease_owner_id = claimed_scope_claim_lease_owner_id
      AND claimed_executor_lease_deadline_at_ms = claimed_scope_claim_lease_deadline_at_ms
      AND claimed_executor_lease_verifier <> claimed_scope_claim_lease_verifier),
    FOREIGN KEY (
      rotate_operation_id, expected_scope_claim_id, expected_scope_claim_epoch,
      expected_scope_id, expected_scope_claim_kind, expected_scope_claim_shape,
      expected_request_digest
    ) REFERENCES fleet_rotate_operation (
      operation_id, scope_claim_id, scope_claim_epoch, scope_id,
      scope_claim_kind, scope_claim_shape, immutable_request_digest
    ),
    FOREIGN KEY (
      rotate_operation_id, expected_scope_claim_id, expected_scope_claim_epoch,
      expected_scope_id, expected_scope_claim_kind, expected_scope_claim_shape,
      expected_request_digest
    ) REFERENCES fleet_scope_command_claim (
      rotate_operation_id, claim_id, claim_epoch, scope_id,
      kind, claim_shape, immutable_request_digest
    )
  ) STRICT
`;

const BASE_TRIGGER_SQL = Object.freeze({
  fleet_rotate_operation_key_no_replace: `
    CREATE TRIGGER fleet_rotate_operation_key_no_replace
    BEFORE INSERT ON fleet_rotate_operation_key
    WHEN EXISTS (
      SELECT 1 FROM fleet_rotate_operation_key retained
      WHERE retained.rowid IS NEW.rowid OR retained.operation_id IS NEW.operation_id
    )
    BEGIN
      SELECT RAISE(ABORT, 'rotate operation key replacement is forbidden');
    END
  `,
  fleet_rotate_operation_no_replace: `
    CREATE TRIGGER fleet_rotate_operation_no_replace
    BEFORE INSERT ON fleet_rotate_operation
    WHEN EXISTS (
      SELECT 1 FROM fleet_rotate_operation retained
      WHERE retained.rowid IS NEW.rowid OR retained.operation_id IS NEW.operation_id
        OR retained.scope_claim_id IS NEW.scope_claim_id
    )
    BEGIN
      SELECT RAISE(ABORT, 'rotate operation replacement is forbidden');
    END
  `,
  fleet_rotate_preflight_no_replace: `
    CREATE TRIGGER fleet_rotate_preflight_no_replace
    BEFORE INSERT ON fleet_rotate_preflight_filesystem
    WHEN EXISTS (
      SELECT 1 FROM fleet_rotate_preflight_filesystem retained
      WHERE retained.rowid IS NEW.rowid OR retained.preflight_id IS NEW.preflight_id
    )
    BEGIN
      SELECT RAISE(ABORT, 'rotate preflight replacement is forbidden');
    END
  `,
  fleet_rotate_operation_key_immutable: `
    CREATE TRIGGER fleet_rotate_operation_key_immutable
    BEFORE UPDATE ON fleet_rotate_operation_key
    BEGIN
      SELECT RAISE(ABORT, 'rotate operation key is immutable');
    END
  `,
  fleet_rotate_operation_key_retained: `
    CREATE TRIGGER fleet_rotate_operation_key_retained
    BEFORE DELETE ON fleet_rotate_operation_key
    BEGIN
      SELECT RAISE(ABORT, 'rotate operation key is retained');
    END
  `,
  fleet_rotate_recovery_no_replace: `
    CREATE TRIGGER fleet_rotate_recovery_no_replace
    BEFORE INSERT ON fleet_rotate_recovery
    WHEN EXISTS (
      SELECT 1 FROM fleet_rotate_recovery AS retained
      WHERE retained.rowid IS NEW.rowid
        OR retained.recovery_operation_id IS NEW.recovery_operation_id
        OR (retained.rotate_operation_id IS NEW.rotate_operation_id
          AND retained.expected_executor_epoch IS NEW.expected_executor_epoch)
    )
    BEGIN
      SELECT RAISE(ABORT, 'rotate recovery replacement is forbidden');
    END
  `,
  fleet_rotate_recovery_snapshot_exact: `
    CREATE TRIGGER fleet_rotate_recovery_snapshot_exact
    BEFORE INSERT ON fleet_rotate_recovery
    WHEN NOT EXISTS (
      SELECT 1
      FROM fleet_rotate_operation o
      JOIN fleet_scope_command_claim c
        ON c.claim_id = o.scope_claim_id
       AND c.claim_epoch = o.scope_claim_epoch
      CROSS JOIN platform_authority_state p
      WHERE o.operation_id = NEW.rotate_operation_id
        AND o.immutable_request_digest = NEW.expected_request_digest
        AND o.scope_claim_id = NEW.expected_scope_claim_id
        AND o.scope_claim_epoch = NEW.expected_scope_claim_epoch
        AND o.scope_id = NEW.expected_scope_id
        AND o.scope_claim_kind = NEW.expected_scope_claim_kind
        AND o.scope_claim_shape = NEW.expected_scope_claim_shape
        AND o.state = 'RUNNING'
        AND o.executor_epoch = NEW.expected_executor_epoch
        AND o.executor_deployment_epoch = NEW.expected_executor_deployment_epoch
        AND o.executor_lease_owner_id = NEW.expected_executor_lease_owner_id
        AND o.executor_lease_verifier = NEW.expected_executor_lease_verifier
        AND o.executor_lease_deadline_at_ms = NEW.expected_executor_lease_deadline_at_ms
        AND o.recovery_eligible_cause IS NEW.expected_recovery_eligible_cause
        AND o.recovery_eligible_at_ms IS NEW.expected_recovery_eligible_at_ms
        AND c.rotate_operation_id = NEW.rotate_operation_id
        AND c.scope_id = NEW.expected_scope_id
        AND c.kind = 'ROTATE'
        AND c.claim_shape = 'ROTATE_ACTIVE'
        AND c.immutable_request_digest = NEW.expected_request_digest
        AND c.state = 'RUNNING'
        AND c.owner_epoch = NEW.expected_scope_claim_owner_epoch
        AND c.owner_deployment_epoch = NEW.expected_scope_claim_owner_deployment_epoch
        AND c.lease_owner_id = NEW.expected_scope_claim_lease_owner_id
        AND c.lease_verifier = NEW.expected_scope_claim_lease_verifier
        AND c.lease_deadline_at_ms = NEW.expected_scope_claim_lease_deadline_at_ms
        AND NEW.expected_executor_epoch = NEW.expected_scope_claim_owner_epoch
        AND NEW.expected_executor_deployment_epoch =
            NEW.expected_scope_claim_owner_deployment_epoch
        AND NEW.expected_executor_lease_owner_id = NEW.expected_scope_claim_lease_owner_id
        AND NEW.expected_executor_lease_deadline_at_ms =
            NEW.expected_scope_claim_lease_deadline_at_ms
        AND NEW.expected_executor_lease_verifier <>
            NEW.expected_scope_claim_lease_verifier
        AND NEW.claimed_executor_epoch = NEW.expected_executor_epoch + 1
        AND NEW.claimed_scope_claim_owner_epoch = NEW.claimed_executor_epoch
        AND NEW.claimed_executor_deployment_epoch = p.deployment_epoch
        AND NEW.claimed_scope_claim_owner_deployment_epoch = p.deployment_epoch
        AND NEW.claimed_executor_lease_owner_id = NEW.claimed_scope_claim_lease_owner_id
        AND NEW.claimed_executor_lease_deadline_at_ms =
            NEW.claimed_scope_claim_lease_deadline_at_ms
        AND NEW.claimed_executor_lease_verifier <>
            NEW.claimed_scope_claim_lease_verifier
        AND NEW.claimed_executor_lease_deadline_at_ms >
            CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
        AND (
          NEW.expected_executor_lease_deadline_at_ms <=
            CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
          OR NEW.expected_recovery_eligible_cause = 'DEPLOYMENT_RESTORED'
        )
    )
    BEGIN
      SELECT RAISE(ABORT, 'rotate recovery snapshot mismatch');
    END
  `,
  fleet_rotate_recovery_initial_state: `
    CREATE TRIGGER fleet_rotate_recovery_initial_state
    BEFORE INSERT ON fleet_rotate_recovery
    WHEN NEW.state <> 'CLAIMED' OR NEW.completed_at_ms IS NOT NULL
    BEGIN
      SELECT RAISE(ABORT, 'illegal rotate recovery initial state');
    END
  `,
  fleet_rotate_recovery_dual_owner_cas: `
    CREATE TRIGGER fleet_rotate_recovery_dual_owner_cas
    AFTER INSERT ON fleet_rotate_recovery
    BEGIN
      UPDATE fleet_rotate_operation
      SET executor_epoch = NEW.claimed_executor_epoch,
          executor_deployment_epoch = NEW.claimed_executor_deployment_epoch,
          executor_lease_owner_id = NEW.claimed_executor_lease_owner_id,
          executor_lease_verifier = NEW.claimed_executor_lease_verifier,
          executor_lease_deadline_at_ms = NEW.claimed_executor_lease_deadline_at_ms,
          recovery_eligible_cause = NULL,
          recovery_eligible_at_ms = NULL
      WHERE operation_id = NEW.rotate_operation_id
        AND immutable_request_digest = NEW.expected_request_digest
        AND state = 'RUNNING'
        AND executor_epoch = NEW.expected_executor_epoch
        AND executor_deployment_epoch = NEW.expected_executor_deployment_epoch
        AND executor_lease_owner_id = NEW.expected_executor_lease_owner_id
        AND executor_lease_verifier = NEW.expected_executor_lease_verifier
        AND executor_lease_deadline_at_ms = NEW.expected_executor_lease_deadline_at_ms
        AND recovery_eligible_cause IS NEW.expected_recovery_eligible_cause
        AND recovery_eligible_at_ms IS NEW.expected_recovery_eligible_at_ms;
      SELECT CASE WHEN changes() <> 1
        THEN RAISE(ABORT, 'rotate executor recovery CAS lost') END;

      UPDATE fleet_scope_command_claim
      SET owner_epoch = NEW.claimed_scope_claim_owner_epoch,
          owner_deployment_epoch = NEW.claimed_scope_claim_owner_deployment_epoch,
          lease_owner_id = NEW.claimed_scope_claim_lease_owner_id,
          lease_verifier = NEW.claimed_scope_claim_lease_verifier,
          lease_deadline_at_ms = NEW.claimed_scope_claim_lease_deadline_at_ms
      WHERE claim_id = NEW.expected_scope_claim_id
        AND claim_epoch = NEW.expected_scope_claim_epoch
        AND rotate_operation_id = NEW.rotate_operation_id
        AND scope_id = NEW.expected_scope_id
        AND kind = 'ROTATE'
        AND claim_shape = 'ROTATE_ACTIVE'
        AND immutable_request_digest = NEW.expected_request_digest
        AND state = 'RUNNING'
        AND owner_epoch = NEW.expected_scope_claim_owner_epoch
        AND owner_deployment_epoch = NEW.expected_scope_claim_owner_deployment_epoch
        AND lease_owner_id = NEW.expected_scope_claim_lease_owner_id
        AND lease_verifier = NEW.expected_scope_claim_lease_verifier
        AND lease_deadline_at_ms = NEW.expected_scope_claim_lease_deadline_at_ms;
      SELECT CASE WHEN changes() <> 1
        THEN RAISE(ABORT, 'rotate claim-owner recovery CAS lost') END;
    END
  `,
  fleet_rotate_operation_recovery_reverse_guard: `
    CREATE TRIGGER fleet_rotate_operation_recovery_reverse_guard
    BEFORE UPDATE OF executor_epoch, executor_deployment_epoch,
                     executor_lease_owner_id, executor_lease_verifier,
                     executor_lease_deadline_at_ms
    ON fleet_rotate_operation
    WHEN NOT (
           NEW.executor_epoch = OLD.executor_epoch
           AND NEW.executor_deployment_epoch = OLD.executor_deployment_epoch
           AND NEW.executor_lease_owner_id = OLD.executor_lease_owner_id
           AND NEW.executor_lease_verifier = OLD.executor_lease_verifier
           AND NEW.executor_lease_deadline_at_ms >= OLD.executor_lease_deadline_at_ms
           AND OLD.state = 'RUNNING'
         )
     AND NOT EXISTS (
       SELECT 1 FROM fleet_rotate_recovery r
       WHERE r.state = 'CLAIMED'
         AND r.rotate_operation_id = OLD.operation_id
         AND r.expected_request_digest = OLD.immutable_request_digest
         AND r.expected_executor_epoch = OLD.executor_epoch
         AND r.expected_executor_deployment_epoch = OLD.executor_deployment_epoch
         AND r.expected_executor_lease_owner_id = OLD.executor_lease_owner_id
         AND r.expected_executor_lease_verifier = OLD.executor_lease_verifier
         AND r.expected_executor_lease_deadline_at_ms = OLD.executor_lease_deadline_at_ms
         AND r.claimed_executor_epoch = NEW.executor_epoch
         AND r.claimed_executor_deployment_epoch = NEW.executor_deployment_epoch
         AND r.claimed_executor_lease_owner_id = NEW.executor_lease_owner_id
         AND r.claimed_executor_lease_verifier = NEW.executor_lease_verifier
         AND r.claimed_executor_lease_deadline_at_ms = NEW.executor_lease_deadline_at_ms
     )
    BEGIN
      SELECT RAISE(ABORT, 'rotate executor transition lacks recovery');
    END
  `,
  fleet_rotate_operation_recovery_eligibility_guard: `
    CREATE TRIGGER fleet_rotate_operation_recovery_eligibility_guard
    BEFORE UPDATE OF recovery_eligible_cause, recovery_eligible_at_ms
    ON fleet_rotate_operation
    WHEN NOT (
           NEW.recovery_eligible_cause IS OLD.recovery_eligible_cause
           AND NEW.recovery_eligible_at_ms IS OLD.recovery_eligible_at_ms
         )
     AND NOT (
           OLD.state = 'RUNNING'
           AND OLD.recovery_eligible_cause IS NULL
           AND OLD.recovery_eligible_at_ms IS NULL
           AND NEW.recovery_eligible_cause = 'DEPLOYMENT_RESTORED'
           AND NEW.recovery_eligible_at_ms IS NOT NULL
           AND OLD.executor_deployment_epoch <>
               (SELECT deployment_epoch FROM platform_authority_state)
         )
     AND NOT (
           NEW.recovery_eligible_cause IS NULL
           AND NEW.recovery_eligible_at_ms IS NULL
           AND EXISTS (
             SELECT 1 FROM fleet_rotate_recovery r
             WHERE r.state = 'CLAIMED'
               AND r.rotate_operation_id = OLD.operation_id
               AND r.expected_executor_epoch = OLD.executor_epoch
               AND r.expected_recovery_eligible_cause IS OLD.recovery_eligible_cause
               AND r.expected_recovery_eligible_at_ms IS OLD.recovery_eligible_at_ms
           )
         )
    BEGIN
      SELECT RAISE(ABORT, 'illegal rotate recovery eligibility transition');
    END
  `,
  fleet_rotate_recovery_transition: `
    CREATE TRIGGER fleet_rotate_recovery_transition
    BEFORE UPDATE ON fleet_rotate_recovery
    WHEN NEW.rowid IS NOT OLD.rowid
      OR NEW.recovery_operation_id IS NOT OLD.recovery_operation_id
      OR NEW.rotate_operation_id IS NOT OLD.rotate_operation_id
      OR NEW.service_principal_id IS NOT OLD.service_principal_id
      OR NEW.trace_id IS NOT OLD.trace_id
      OR NEW.reason IS NOT OLD.reason
      OR NEW.expected_request_digest IS NOT OLD.expected_request_digest
      OR NEW.expected_executor_epoch IS NOT OLD.expected_executor_epoch
      OR NEW.expected_executor_deployment_epoch IS NOT OLD.expected_executor_deployment_epoch
      OR NEW.expected_executor_lease_owner_id IS NOT OLD.expected_executor_lease_owner_id
      OR NEW.expected_executor_lease_verifier IS NOT OLD.expected_executor_lease_verifier
      OR NEW.expected_executor_lease_deadline_at_ms IS NOT OLD.expected_executor_lease_deadline_at_ms
      OR NEW.expected_recovery_eligible_cause IS NOT OLD.expected_recovery_eligible_cause
      OR NEW.expected_recovery_eligible_at_ms IS NOT OLD.expected_recovery_eligible_at_ms
      OR NEW.expected_scope_claim_id IS NOT OLD.expected_scope_claim_id
      OR NEW.expected_scope_claim_epoch IS NOT OLD.expected_scope_claim_epoch
      OR NEW.expected_scope_id IS NOT OLD.expected_scope_id
      OR NEW.expected_scope_claim_kind IS NOT OLD.expected_scope_claim_kind
      OR NEW.expected_scope_claim_shape IS NOT OLD.expected_scope_claim_shape
      OR NEW.expected_scope_claim_owner_epoch IS NOT OLD.expected_scope_claim_owner_epoch
      OR NEW.expected_scope_claim_owner_deployment_epoch IS NOT
          OLD.expected_scope_claim_owner_deployment_epoch
      OR NEW.expected_scope_claim_lease_owner_id IS NOT OLD.expected_scope_claim_lease_owner_id
      OR NEW.expected_scope_claim_lease_verifier IS NOT
          OLD.expected_scope_claim_lease_verifier
      OR NEW.expected_scope_claim_lease_deadline_at_ms IS NOT
          OLD.expected_scope_claim_lease_deadline_at_ms
      OR NEW.claimed_executor_epoch IS NOT OLD.claimed_executor_epoch
      OR NEW.claimed_executor_deployment_epoch IS NOT OLD.claimed_executor_deployment_epoch
      OR NEW.claimed_executor_lease_owner_id IS NOT OLD.claimed_executor_lease_owner_id
      OR NEW.claimed_executor_lease_verifier IS NOT OLD.claimed_executor_lease_verifier
      OR NEW.claimed_executor_lease_deadline_at_ms IS NOT OLD.claimed_executor_lease_deadline_at_ms
      OR NEW.claimed_scope_claim_owner_epoch IS NOT OLD.claimed_scope_claim_owner_epoch
      OR NEW.claimed_scope_claim_owner_deployment_epoch IS NOT
          OLD.claimed_scope_claim_owner_deployment_epoch
      OR NEW.claimed_scope_claim_lease_owner_id IS NOT OLD.claimed_scope_claim_lease_owner_id
      OR NEW.claimed_scope_claim_lease_verifier IS NOT
          OLD.claimed_scope_claim_lease_verifier
      OR NEW.claimed_scope_claim_lease_deadline_at_ms IS NOT
          OLD.claimed_scope_claim_lease_deadline_at_ms
      OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
      OR NEW.created_at_ms IS NOT OLD.created_at_ms
      OR NOT (
        OLD.state = 'CLAIMED' AND OLD.completed_at_ms IS NULL
        AND NEW.state IN ('COMPLETED', 'SUPERSEDED')
        AND NEW.completed_at_ms IS NOT NULL
      )
    BEGIN
      SELECT RAISE(ABORT, 'illegal rotate recovery transition');
    END
  `,
  fleet_rotate_recovery_retained: `
    CREATE TRIGGER fleet_rotate_recovery_retained
    BEFORE DELETE ON fleet_rotate_recovery
    BEGIN
      SELECT RAISE(ABORT, 'rotate recovery is retained');
    END
  `,
  fleet_rotate_operation_initial_running: `
    CREATE TRIGGER fleet_rotate_operation_initial_running
    BEFORE INSERT ON fleet_rotate_operation
    WHEN NEW.state <> 'RUNNING'
    BEGIN
      SELECT RAISE(ABORT, 'rotate operation must start running');
    END
  `,
  fleet_rotate_operation_identity_immutable: `
    CREATE TRIGGER fleet_rotate_operation_identity_immutable
    BEFORE UPDATE ON fleet_rotate_operation
    WHEN NEW.rowid IS NOT OLD.rowid
      OR NEW.operation_id IS NOT OLD.operation_id
      OR NEW.service_principal_id IS NOT OLD.service_principal_id
      OR NEW.actor_assertion_id IS NOT OLD.actor_assertion_id
      OR NEW.trace_id IS NOT OLD.trace_id
      OR NEW.reason IS NOT OLD.reason
      OR NEW.scope_id IS NOT OLD.scope_id
      OR NEW.expected_scope_state IS NOT OLD.expected_scope_state
      OR NEW.expected_scope_epoch IS NOT OLD.expected_scope_epoch
      OR NEW.expected_old_batch_id IS NOT OLD.expected_old_batch_id
      OR NEW.scope_claim_id IS NOT OLD.scope_claim_id
      OR NEW.scope_claim_epoch IS NOT OLD.scope_claim_epoch
      OR NEW.scope_claim_kind IS NOT OLD.scope_claim_kind
      OR NEW.scope_claim_shape IS NOT OLD.scope_claim_shape
      OR NEW.scope_claim_ref_ordinal IS NOT OLD.scope_claim_ref_ordinal
      OR NEW.scope_claim_ref_kind IS NOT OLD.scope_claim_ref_kind
      OR NEW.scope_claim_ref_authority_id IS NOT OLD.scope_claim_ref_authority_id
      OR NEW.created_deployment_epoch IS NOT OLD.created_deployment_epoch
      OR NEW.deployment_binding_id IS NOT OLD.deployment_binding_id
      OR NEW.deployment_binding_digest IS NOT OLD.deployment_binding_digest
      OR NEW.deployment_binding_publication_epoch IS NOT
          OLD.deployment_binding_publication_epoch
      OR NEW.ordered_desired_fleet_bytes IS NOT OLD.ordered_desired_fleet_bytes
      OR NEW.immutable_request_digest IS NOT OLD.immutable_request_digest
      OR NEW.created_at_ms IS NOT OLD.created_at_ms
    BEGIN
      SELECT RAISE(ABORT, 'rotate operation identity is immutable');
    END
  `,
  fleet_rotate_operation_terminal_json_exact: `
    CREATE TRIGGER fleet_rotate_operation_terminal_json_exact
    BEFORE UPDATE OF state, terminal_result_bytes, terminal_result_digest, completed_at_ms
    ON fleet_rotate_operation
    WHEN OLD.state = 'RUNNING' AND NEW.state IN ('SUCCEEDED', 'FAILED')
     AND CASE
           WHEN typeof(NEW.terminal_result_bytes) <> 'blob' THEN 1
           WHEN json_valid(CAST(NEW.terminal_result_bytes AS TEXT)) <> 1 THEN 1
           ELSE
             json_type(CAST(NEW.terminal_result_bytes AS TEXT), '$') IS NOT 'object'
             OR (SELECT count(*)
                 FROM json_each(CAST(NEW.terminal_result_bytes AS TEXT))) <> 7
             OR (SELECT count(DISTINCT j.key)
                 FROM json_each(CAST(NEW.terminal_result_bytes AS TEXT)) j) <> 7
             OR EXISTS (
               SELECT 1 FROM json_each(CAST(NEW.terminal_result_bytes AS TEXT)) j
               WHERE j.key NOT IN (
                 'schema_version', 'operation_id', 'request_digest', 'status',
                 'failure', 'scope', 'routes'
               )
             )
             OR json_type(CAST(NEW.terminal_result_bytes AS TEXT),
                          '$.schema_version') IS NOT 'integer'
             OR json_extract(CAST(NEW.terminal_result_bytes AS TEXT),
                             '$.schema_version') IS NOT 2
             OR json_type(CAST(NEW.terminal_result_bytes AS TEXT),
                          '$.operation_id') IS NOT 'text'
             OR json_extract(CAST(NEW.terminal_result_bytes AS TEXT),
                             '$.operation_id') IS NOT NEW.operation_id
             OR json_type(CAST(NEW.terminal_result_bytes AS TEXT),
                          '$.request_digest') IS NOT 'text'
             OR json_extract(CAST(NEW.terminal_result_bytes AS TEXT),
                             '$.request_digest') IS NOT NEW.immutable_request_digest
             OR json_type(CAST(NEW.terminal_result_bytes AS TEXT),
                          '$.status') IS NOT 'text'
             OR json_extract(CAST(NEW.terminal_result_bytes AS TEXT),
                             '$.status') IS NOT NEW.state
             OR (NEW.state = 'SUCCEEDED'
                 AND json_type(CAST(NEW.terminal_result_bytes AS TEXT),
                               '$.failure') IS NOT 'null')
             OR (NEW.state = 'FAILED'
                 AND json_type(CAST(NEW.terminal_result_bytes AS TEXT),
                               '$.failure') IS NOT 'object')
             OR json_type(CAST(NEW.terminal_result_bytes AS TEXT),
                          '$.scope') IS NOT 'object'
             OR json_type(CAST(NEW.terminal_result_bytes AS TEXT),
                          '$.routes') IS NOT 'array'
             OR (SELECT count(*) FROM json_each(CAST(NEW.terminal_result_bytes AS TEXT), '$.scope')) <> 4
             OR (SELECT count(DISTINCT key) FROM json_each(CAST(NEW.terminal_result_bytes AS TEXT), '$.scope')) <> 4
             OR EXISTS (SELECT 1 FROM json_each(CAST(NEW.terminal_result_bytes AS TEXT), '$.scope') WHERE key NOT IN ('batch_id', 'scope_epoch', 'scope_id', 'state'))
             OR json_type(CAST(NEW.terminal_result_bytes AS TEXT), '$.scope.scope_id') IS NOT 'text'
             OR json_type(CAST(NEW.terminal_result_bytes AS TEXT), '$.scope.scope_epoch') IS NOT 'integer'
             OR json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.scope.scope_epoch') NOT BETWEEN 0 AND 9007199254740991
             OR json_type(CAST(NEW.terminal_result_bytes AS TEXT), '$.scope.state') IS NOT 'text'
             OR json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.scope.state') NOT IN ('ACTIVE','IDLE')
             OR (json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.scope.state') = 'ACTIVE' AND (json_type(CAST(NEW.terminal_result_bytes AS TEXT), '$.scope.batch_id') IS NOT 'text' OR json_array_length(CAST(NEW.terminal_result_bytes AS TEXT), '$.routes') = 0))
             OR (json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.scope.state') = 'IDLE' AND (json_type(CAST(NEW.terminal_result_bytes AS TEXT), '$.scope.batch_id') IS NOT 'null' OR json_array_length(CAST(NEW.terminal_result_bytes AS TEXT), '$.routes') <> 0))
             OR (NEW.state = 'SUCCEEDED' AND json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.scope.state') IS NOT 'ACTIVE')
             OR (NEW.state = 'FAILED' AND ((SELECT count(*) FROM json_each(CAST(NEW.terminal_result_bytes AS TEXT), '$.failure')) <> 2
             OR (SELECT count(DISTINCT key) FROM json_each(CAST(NEW.terminal_result_bytes AS TEXT), '$.failure')) <> 2
             OR EXISTS (SELECT 1 FROM json_each(CAST(NEW.terminal_result_bytes AS TEXT), '$.failure') WHERE key NOT IN ('code', 'phase'))
             OR json_type(CAST(NEW.terminal_result_bytes AS TEXT), '$.failure.code') IS NOT 'text' OR json_type(CAST(NEW.terminal_result_bytes AS TEXT), '$.failure.phase') IS NOT 'text'
             OR NOT ((json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.failure.code') IS 'PREFLIGHT_FAILED' AND json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.failure.phase') IS 'PREFLIGHT') OR (json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.failure.code') IS 'OLD_FLEET_RETIRED_NO_REPLACEMENT' AND json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.failure.phase') IS 'OLD_FLEET') OR (json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.failure.code') IS 'NEW_FLEET_START_FAILED' AND json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.failure.phase') IS 'NEW_FLEET') OR (json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.failure.code') IS 'RECOVERY_RECONCILED_FAILURE' AND json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.failure.phase') IS 'RECOVERY') )
             OR (json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.failure.code') IS 'PREFLIGHT_FAILED' AND json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.scope.state') IS NOT 'ACTIVE')
             OR (json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.failure.code') IN ('OLD_FLEET_RETIRED_NO_REPLACEMENT','NEW_FLEET_START_FAILED') AND json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.scope.state') IS NOT 'IDLE')))
             OR EXISTS (SELECT 1 FROM json_each(CAST(NEW.terminal_result_bytes AS TEXT), '$.routes') AS route WHERE CASE WHEN route.type IS NOT 'object' THEN 1 ELSE
             (SELECT count(*) FROM json_each(route.value, '$')) <> 12
             OR (SELECT count(DISTINCT key) FROM json_each(route.value, '$')) <> 12
             OR EXISTS (SELECT 1 FROM json_each(route.value, '$') WHERE key NOT IN ('agent_id', 'configuration_digest', 'container_id', 'image_digest', 'org_id', 'resolved_bundle_digest', 'route_id', 'sandbox_instance_id', 'session_id', 'config_version', 'generation', 'ordinal'))
             OR json_type(route.value, '$.agent_id') IS NOT 'text'
             OR json_type(route.value, '$.configuration_digest') IS NOT 'text'
             OR json_type(route.value, '$.container_id') IS NOT 'text'
             OR json_type(route.value, '$.image_digest') IS NOT 'text'
             OR json_type(route.value, '$.org_id') IS NOT 'text'
             OR json_type(route.value, '$.resolved_bundle_digest') IS NOT 'text'
             OR json_type(route.value, '$.route_id') IS NOT 'text'
             OR json_type(route.value, '$.sandbox_instance_id') IS NOT 'text'
             OR json_type(route.value, '$.session_id') IS NOT 'text'
             OR json_type(route.value, '$.config_version') IS NOT 'integer' OR json_extract(route.value, '$.config_version') NOT BETWEEN 1 AND 9007199254740991
             OR json_type(route.value, '$.generation') IS NOT 'integer' OR json_extract(route.value, '$.generation') NOT BETWEEN 1 AND 9007199254740991
             OR json_type(route.value, '$.ordinal') IS NOT 'integer' OR json_extract(route.value, '$.ordinal') NOT BETWEEN 0 AND 9007199254740991
             OR json_extract(route.value, '$.ordinal') IS NOT route.key END)
         END
    BEGIN
      SELECT RAISE(ABORT, 'rotate terminal result schema/identity mismatch');
    END
  `,
  fleet_rotate_operation_terminal_transition: `
    CREATE TRIGGER fleet_rotate_operation_terminal_transition
    BEFORE UPDATE OF state, terminal_result_bytes, terminal_result_digest, completed_at_ms
    ON fleet_rotate_operation
    WHEN NOT (
           NEW.state IS OLD.state
           AND NEW.terminal_result_bytes IS OLD.terminal_result_bytes
           AND NEW.terminal_result_digest IS OLD.terminal_result_digest
           AND NEW.completed_at_ms IS OLD.completed_at_ms
         )
     AND NOT (
           OLD.state = 'RUNNING' AND NEW.state IN ('SUCCEEDED', 'FAILED')
           AND OLD.terminal_result_bytes IS NULL
           AND OLD.terminal_result_digest IS NULL
           AND OLD.completed_at_ms IS NULL
           AND NEW.terminal_result_bytes IS NOT NULL
           AND NEW.terminal_result_digest IS NOT NULL
           AND NEW.completed_at_ms IS NOT NULL
         )
    BEGIN
      SELECT RAISE(ABORT, 'illegal rotate terminal transition');
    END
  `,
  fleet_rotate_operation_terminal_release_claim: `
    CREATE TRIGGER fleet_rotate_operation_terminal_release_claim
    AFTER UPDATE OF state ON fleet_rotate_operation
    WHEN OLD.state = 'RUNNING' AND NEW.state IN ('SUCCEEDED', 'FAILED')
    BEGIN
      UPDATE fleet_scope_command_claim
      SET state = 'RELEASED',
          release_reason = NEW.state,
          released_at_ms = NEW.completed_at_ms
      WHERE claim_id = NEW.scope_claim_id
        AND claim_epoch = NEW.scope_claim_epoch
        AND rotate_operation_id = NEW.operation_id
        AND scope_id = NEW.scope_id
        AND kind = 'ROTATE'
        AND claim_shape = 'ROTATE_ACTIVE'
        AND immutable_request_digest = NEW.immutable_request_digest
        AND state = 'RUNNING'
        AND owner_epoch = NEW.executor_epoch
        AND owner_deployment_epoch = NEW.executor_deployment_epoch
        AND lease_owner_id = NEW.executor_lease_owner_id
        AND lease_deadline_at_ms = NEW.executor_lease_deadline_at_ms;
      SELECT CASE WHEN changes() <> 1
        THEN RAISE(ABORT, 'rotate terminal claim release CAS lost') END;
    END
  `,
  [ROTATE_SCOPE_COMMAND_AUXILIARY_OBJECT.name]: ROTATE_SCOPE_COMMAND_AUXILIARY_OBJECT.sql,
  fleet_rotate_operation_terminal_frozen: `
    CREATE TRIGGER fleet_rotate_operation_terminal_frozen
    BEFORE UPDATE ON fleet_rotate_operation
    WHEN OLD.state IN ('SUCCEEDED', 'FAILED')
    BEGIN
      SELECT RAISE(ABORT, 'terminal rotate operation is frozen');
    END
  `,
  fleet_rotate_operation_retained: `
    CREATE TRIGGER fleet_rotate_operation_retained
    BEFORE DELETE ON fleet_rotate_operation
    BEGIN
      SELECT RAISE(ABORT, 'rotate operation is retained');
    END
  `,
  fleet_rotate_preflight_initial_intended: `
    CREATE TRIGGER fleet_rotate_preflight_initial_intended
    BEFORE INSERT ON fleet_rotate_preflight_filesystem
    WHEN NEW.state IS NOT 'INTENDED'
    BEGIN
      SELECT RAISE(ABORT, 'rotate preflight must start intended');
    END
  `,
  fleet_rotate_preflight_ownership_immutable: `
    CREATE TRIGGER fleet_rotate_preflight_ownership_immutable
    BEFORE UPDATE OF rotate_operation_id, rotate_step_ordinal,
                     rotate_scope_claim_id, rotate_scope_claim_epoch,
                     rotate_scope_id, rotate_scope_claim_kind,
                     rotate_scope_claim_shape, rotate_immutable_request_digest,
                     rotate_child_kind, rotate_child_authority_id,
                     rotate_creator_executor_epoch, rotate_creator_deployment_epoch,
                     rotate_immutable_child_digest
    ON fleet_rotate_preflight_filesystem
    WHEN NEW.rotate_operation_id IS NOT OLD.rotate_operation_id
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
    BEGIN
      SELECT RAISE(ABORT, 'rotate preflight ownership is immutable');
    END
  `,
  fleet_rotate_preflight_transition: `
    CREATE TRIGGER fleet_rotate_preflight_transition
    BEFORE UPDATE ON fleet_rotate_preflight_filesystem
    WHEN NEW.rowid IS NOT OLD.rowid
      OR NEW.preflight_id IS NOT OLD.preflight_id
      OR NEW.deployment_binding_digest IS NOT OLD.deployment_binding_digest
      OR NEW.canonical_roots_and_projections_json IS NOT
          OLD.canonical_roots_and_projections_json
      OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
      OR NEW.created_at_ms IS NOT OLD.created_at_ms
      OR NOT (
        OLD.state = 'INTENDED' AND OLD.completed_at_ms IS NULL
        AND NEW.state IN ('VERIFIED', 'FAILED')
        AND NEW.completed_at_ms IS NOT NULL
      )
    BEGIN
      SELECT RAISE(ABORT, 'illegal rotate preflight transition');
    END
  `,
  fleet_rotate_preflight_retained: `
    CREATE TRIGGER fleet_rotate_preflight_retained
    BEFORE DELETE ON fleet_rotate_preflight_filesystem
    BEGIN
      SELECT RAISE(ABORT, 'rotate preflight is retained');
    END
  `,
  fleet_rotate_child_ref_parent_running: `
    CREATE TRIGGER fleet_rotate_child_ref_parent_running
    BEFORE INSERT ON fleet_rotate_child_ref
    WHEN NOT EXISTS (
      SELECT 1
      FROM fleet_rotate_operation o
      JOIN fleet_scope_command_claim c
        ON c.rotate_operation_id = o.operation_id
       AND c.claim_id = o.scope_claim_id
       AND c.claim_epoch = o.scope_claim_epoch
      WHERE o.operation_id = NEW.operation_id
        AND o.scope_claim_id = NEW.scope_claim_id
        AND o.scope_claim_epoch = NEW.scope_claim_epoch
        AND o.scope_id = NEW.scope_id
        AND o.scope_claim_kind = NEW.scope_claim_kind
        AND o.scope_claim_shape = NEW.scope_claim_shape
        AND o.immutable_request_digest = NEW.immutable_request_digest
        AND o.state = 'RUNNING'
        AND c.state = 'RUNNING'
        AND NEW.creator_executor_epoch = o.executor_epoch
        AND NEW.creator_deployment_epoch = o.executor_deployment_epoch
        AND o.executor_epoch = c.owner_epoch
        AND o.executor_deployment_epoch = c.owner_deployment_epoch
        AND o.executor_lease_owner_id = c.lease_owner_id
        AND o.executor_lease_deadline_at_ms = c.lease_deadline_at_ms
        AND o.executor_lease_verifier <> c.lease_verifier
        AND (
          NEW.child_kind <> 'PREFLIGHT_FILESYSTEM'
          OR EXISTS (
            SELECT 1 FROM fleet_rotate_preflight_filesystem p
            WHERE p.preflight_id = NEW.child_authority_id
              AND p.rotate_operation_id = NEW.operation_id
              AND p.rotate_scope_claim_id = NEW.scope_claim_id
              AND p.rotate_scope_claim_epoch = NEW.scope_claim_epoch
              AND p.rotate_scope_id = NEW.scope_id
              AND p.rotate_scope_claim_kind = NEW.scope_claim_kind
              AND p.rotate_scope_claim_shape = NEW.scope_claim_shape
              AND p.rotate_step_ordinal = NEW.step_ordinal
              AND p.rotate_child_kind = NEW.child_kind
              AND p.rotate_child_authority_id = NEW.child_authority_id
              AND p.rotate_immutable_request_digest = NEW.immutable_request_digest
              AND p.rotate_creator_executor_epoch = NEW.creator_executor_epoch
              AND p.rotate_creator_deployment_epoch = NEW.creator_deployment_epoch
              AND p.rotate_immutable_child_digest = NEW.immutable_child_digest
              AND p.deployment_binding_digest = o.deployment_binding_digest
          )
        )
    )
    BEGIN
      SELECT RAISE(ABORT, 'rotate child parent is not running');
    END
  `,
  fleet_rotate_child_ref_concrete_exact: `
    CREATE TRIGGER fleet_rotate_child_ref_concrete_exact
    BEFORE INSERT ON fleet_rotate_child_ref
    WHEN NOT EXISTS (
      SELECT 1 FROM fleet_rotate_concrete_child c
      WHERE c.operation_id COLLATE BINARY = NEW.operation_id COLLATE BINARY
        AND c.scope_claim_id COLLATE BINARY = NEW.scope_claim_id COLLATE BINARY
        AND c.scope_claim_epoch = NEW.scope_claim_epoch
        AND c.scope_id COLLATE BINARY = NEW.scope_id COLLATE BINARY
        AND c.scope_claim_kind COLLATE BINARY = NEW.scope_claim_kind COLLATE BINARY
        AND c.scope_claim_shape COLLATE BINARY = NEW.scope_claim_shape COLLATE BINARY
        AND c.step_ordinal = NEW.step_ordinal
        AND c.child_kind COLLATE BINARY = NEW.child_kind COLLATE BINARY
        AND c.child_authority_id COLLATE BINARY = NEW.child_authority_id COLLATE BINARY
        AND c.immutable_request_digest COLLATE BINARY =
            NEW.immutable_request_digest COLLATE BINARY
        AND c.creator_executor_epoch = NEW.creator_executor_epoch
        AND c.creator_deployment_epoch = NEW.creator_deployment_epoch
        AND c.immutable_child_digest COLLATE BINARY =
            NEW.immutable_child_digest COLLATE BINARY
    )
    BEGIN
      SELECT RAISE(ABORT, 'rotate concrete child missing or mismatched');
    END
  `,
  fleet_rotate_child_ref_strictly_increasing: `
    CREATE TRIGGER fleet_rotate_child_ref_strictly_increasing
    BEFORE INSERT ON fleet_rotate_child_ref
    WHEN EXISTS (
      SELECT 1 FROM fleet_rotate_child_ref r
      WHERE r.operation_id = NEW.operation_id
        AND r.step_ordinal >= NEW.step_ordinal
    )
    BEGIN
      SELECT RAISE(ABORT, 'rotate child ordinal must increase');
    END
  `,
  fleet_rotate_child_ref_immutable: `
    CREATE TRIGGER fleet_rotate_child_ref_immutable
    BEFORE UPDATE ON fleet_rotate_child_ref
    BEGIN
      SELECT RAISE(ABORT, 'rotate child ref is immutable');
    END
  `,
  fleet_rotate_child_ref_retained: `
    CREATE TRIGGER fleet_rotate_child_ref_retained
    BEFORE DELETE ON fleet_rotate_child_ref
    BEGIN
      SELECT RAISE(ABORT, 'rotate child ref is retained');
    END
  `,
} as const);

const ROTATE_CONCRETE_CHILD_VIEW_SQL = `
  CREATE VIEW fleet_rotate_concrete_child AS
    SELECT rotate_operation_id AS operation_id,
           rotate_scope_claim_id AS scope_claim_id,
           rotate_scope_claim_epoch AS scope_claim_epoch,
           rotate_scope_id AS scope_id,
           rotate_scope_claim_kind AS scope_claim_kind,
           rotate_scope_claim_shape AS scope_claim_shape,
           rotate_step_ordinal AS step_ordinal,
           rotate_child_kind AS child_kind,
           rotate_child_authority_id AS child_authority_id,
           rotate_immutable_request_digest AS immutable_request_digest,
           rotate_creator_executor_epoch AS creator_executor_epoch,
           rotate_creator_deployment_epoch AS creator_deployment_epoch,
           rotate_immutable_child_digest AS immutable_child_digest
    FROM fleet_scope_command_claim
    WHERE rotate_operation_id IS NOT NULL
  UNION ALL
    SELECT rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch,
           rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape,
           rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id,
           rotate_immutable_request_digest, rotate_creator_executor_epoch,
           rotate_creator_deployment_epoch, rotate_immutable_child_digest
    FROM fleet_rotate_preflight_filesystem
  UNION ALL
    SELECT rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch,
           rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape,
           rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id,
           rotate_immutable_request_digest, rotate_creator_executor_epoch,
           rotate_creator_deployment_epoch, rotate_immutable_child_digest
    FROM scope_drains
    WHERE rotate_operation_id IS NOT NULL
  UNION ALL
    SELECT rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch,
           rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape,
           rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id,
           rotate_immutable_request_digest, rotate_creator_executor_epoch,
           rotate_creator_deployment_epoch, rotate_immutable_child_digest
    FROM route_retirements
    WHERE rotate_operation_id IS NOT NULL
  UNION ALL
    SELECT rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch,
           rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape,
           rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id,
           rotate_immutable_request_digest, rotate_creator_executor_epoch,
           rotate_creator_deployment_epoch, rotate_immutable_child_digest
    FROM workspace_operations
    WHERE rotate_operation_id IS NOT NULL
  UNION ALL
    SELECT rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch,
           rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape,
           rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id,
           rotate_immutable_request_digest, rotate_creator_executor_epoch,
           rotate_creator_deployment_epoch, rotate_immutable_child_digest
    FROM route_batches
    WHERE rotate_operation_id IS NOT NULL
  UNION ALL
    SELECT rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch,
           rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape,
           rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id,
           rotate_immutable_request_digest, rotate_creator_executor_epoch,
           rotate_creator_deployment_epoch, rotate_immutable_child_digest
    FROM prepared_route_startups
    WHERE rotate_operation_id IS NOT NULL
  UNION ALL
    SELECT rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch,
           rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape,
           rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id,
           rotate_immutable_request_digest, rotate_creator_executor_epoch,
           rotate_creator_deployment_epoch, rotate_immutable_child_digest
    FROM prepared_restore_crash_recoveries
    WHERE rotate_operation_id IS NOT NULL
  UNION ALL
    SELECT rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch,
           rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape,
           rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id,
           rotate_immutable_request_digest, rotate_creator_executor_epoch,
           rotate_creator_deployment_epoch, rotate_immutable_child_digest
    FROM prepared_route_startup_cleanup_operations
    WHERE rotate_operation_id IS NOT NULL
  UNION ALL
    SELECT rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch,
           rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape,
           rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id,
           rotate_immutable_request_digest, rotate_creator_executor_epoch,
           rotate_creator_deployment_epoch, rotate_immutable_child_digest
    FROM startup_orphan_recovery
    WHERE rotate_operation_id IS NOT NULL
`;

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

const ROTATE_OWNERSHIP_INTEGER_COLUMNS = new Set<
  (typeof ROTATE_OWNERSHIP_COLUMNS)[number]
>([
  "rotate_step_ordinal",
  "rotate_scope_claim_epoch",
  "rotate_creator_executor_epoch",
  "rotate_creator_deployment_epoch",
]);

type SharedConcreteSpec = Readonly<{
  tableName: string;
  authorityIdColumn: string;
  childKind: string;
  ownershipTriggerName: string;
  retentionTriggerName: string;
  workspaceKinds?: true;
}>;

const SHARED_CONCRETE_SPECS: readonly SharedConcreteSpec[] = Object.freeze([
  {
    tableName: "scope_drains",
    authorityIdColumn: "drain_id",
    childKind: "DRAIN",
    ownershipTriggerName: "scope_drains_rotate_ownership_immutable",
    retentionTriggerName: "scope_drains_rotate_owned_retained",
  },
  {
    tableName: "route_retirements",
    authorityIdColumn: "retirement_id",
    childKind: "RETIREMENT",
    ownershipTriggerName: "route_retirements_rotate_ownership_immutable",
    retentionTriggerName: "route_retirements_rotate_owned_retained",
  },
  {
    tableName: "workspace_operations",
    authorityIdColumn: "operation_id",
    childKind: "WORKSPACE_CAPTURE|WORKSPACE_RESTORE",
    ownershipTriggerName: "workspace_operations_rotate_ownership_immutable",
    retentionTriggerName: "workspace_operations_rotate_owned_retained",
    workspaceKinds: true,
  },
  {
    tableName: "route_batches",
    authorityIdColumn: "batch_id",
    childKind: "STARTUP_BATCH",
    ownershipTriggerName: "route_batches_rotate_ownership_immutable",
    retentionTriggerName: "route_batches_rotate_owned_retained",
  },
  {
    tableName: "prepared_route_startups",
    authorityIdColumn: "route_id",
    childKind: "STARTUP_ROUTE",
    ownershipTriggerName: "prepared_route_startups_rotate_ownership_immutable",
    retentionTriggerName: "prepared_route_startups_rotate_owned_retained",
  },
  {
    tableName: "prepared_restore_crash_recoveries",
    authorityIdColumn: "restore_recovery_operation_id",
    childKind: "RESTORE_RECOVERY",
    ownershipTriggerName: "prepared_restore_crash_recoveries_rotate_ownership_immutable",
    retentionTriggerName: "prepared_restore_crash_recoveries_rotate_owned_retained",
  },
  {
    tableName: "prepared_route_startup_cleanup_operations",
    authorityIdColumn: "recovery_operation_id",
    childKind: "PREPARED_CLEANUP",
    ownershipTriggerName: "prepared_route_startup_cleanup_operations_rotate_ownership_immutable",
    retentionTriggerName: "prepared_route_startup_cleanup_operations_rotate_owned_retained",
  },
  {
    tableName: "startup_orphan_recovery",
    authorityIdColumn: "orphan_recovery_operation_id",
    childKind: "STARTUP_ORPHAN_RECOVERY",
    ownershipTriggerName: "startup_orphan_recovery_rotate_ownership_immutable",
    retentionTriggerName: "startup_orphan_recovery_rotate_owned_retained",
  },
]);

function sharedOwnershipCheckSql(spec: SharedConcreteSpec): string {
  const allNull = ROTATE_OWNERSHIP_COLUMNS.map((column) => `${column} IS NULL`).join("\n      AND ");
  const allNonNull = ROTATE_OWNERSHIP_COLUMNS.map((column) => `${column} IS NOT NULL`).join("\n      AND ");
  const discriminator = spec.workspaceKinds === true
    ? `CAST(rotate_child_authority_id AS BLOB) = CAST(operation_id AS BLOB)
      AND (
        (kind COLLATE BINARY = 'CAPTURE'
          AND rotate_child_kind COLLATE BINARY = 'WORKSPACE_CAPTURE')
        OR (kind COLLATE BINARY = 'RESTORE'
          AND rotate_child_kind COLLATE BINARY = 'WORKSPACE_RESTORE')
      )`
    : `rotate_child_kind COLLATE BINARY = '${spec.childKind}'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(${spec.authorityIdColumn} AS BLOB)`;
  return `
    CHECK (
      (${allNull})
      OR
      (${allNonNull}
      AND rotate_scope_claim_kind COLLATE BINARY = 'ROTATE'
      AND rotate_scope_claim_shape COLLATE BINARY = 'ROTATE_ACTIVE'
      AND ${discriminator})
    )
  `;
}

function sharedOwnershipTriggerSql(spec: SharedConcreteSpec): string {
  const comparisons = ROTATE_OWNERSHIP_COLUMNS
    .map((column) => ROTATE_OWNERSHIP_INTEGER_COLUMNS.has(column)
      ? `NEW.${column} IS NOT OLD.${column}`
      : `NEW.${column} COLLATE BINARY IS NOT OLD.${column} COLLATE BINARY`)
    .join("\n      OR ");
  return `
    CREATE TRIGGER ${spec.ownershipTriggerName}
    BEFORE UPDATE OF rotate_operation_id, rotate_step_ordinal,
                     rotate_scope_claim_id, rotate_scope_claim_epoch,
                     rotate_scope_id, rotate_scope_claim_kind,
                     rotate_scope_claim_shape, rotate_immutable_request_digest,
                     rotate_child_kind, rotate_child_authority_id,
                     rotate_creator_executor_epoch, rotate_creator_deployment_epoch,
                     rotate_immutable_child_digest
    ON ${spec.tableName}
    WHEN ${comparisons}
    BEGIN
      SELECT RAISE(ABORT, 'rotate ownership is immutable');
    END
  `;
}

function sharedRetentionTriggerSql(spec: SharedConcreteSpec): string {
  return `
    CREATE TRIGGER ${spec.retentionTriggerName}
    BEFORE DELETE ON ${spec.tableName}
    WHEN OLD.rotate_operation_id IS NOT NULL
    BEGIN
      SELECT RAISE(ABORT, 'rotate-owned row is retained');
    END
  `;
}

const SHARED_TRIGGER_SQL: Readonly<Record<string, string>> = Object.freeze(
  Object.fromEntries(SHARED_CONCRETE_SPECS.flatMap((spec) => [
    [spec.ownershipTriggerName, sharedOwnershipTriggerSql(spec)],
    [spec.retentionTriggerName, sharedRetentionTriggerSql(spec)],
  ])),
);

const OWNED_TABLE_SQL = Object.freeze({
  fleet_rotate_operation_key: ROTATE_OPERATION_KEY_TABLE_SQL,
  fleet_rotate_operation: ROTATE_OPERATION_TABLE_SQL,
  fleet_rotate_preflight_filesystem: ROTATE_PREFLIGHT_TABLE_SQL,
  fleet_rotate_child_ref: ROTATE_CHILD_REF_TABLE_SQL,
  fleet_rotate_recovery: ROTATE_RECOVERY_TABLE_SQL,
} as const);

function baseTriggerTableName(name: string): string {
  if (name.startsWith("fleet_rotate_operation_key_")) return "fleet_rotate_operation_key";
  if (name.startsWith("fleet_rotate_recovery_")) return "fleet_rotate_recovery";
  if (name.startsWith("fleet_rotate_preflight_")) return "fleet_rotate_preflight_filesystem";
  if (name.startsWith("fleet_rotate_child_ref_")) return "fleet_rotate_child_ref";
  if (name === ROTATE_SCOPE_COMMAND_AUXILIARY_OBJECT.name) {
    return ROTATE_SCOPE_COMMAND_AUXILIARY_OBJECT.tableName;
  }
  return "fleet_rotate_operation";
}

const SCHEMA_OBJECTS: readonly SchemaObject[] = Object.freeze([
  ...Object.entries(OWNED_TABLE_SQL).map(([name, sql]) => Object.freeze({
    type: "table" as const,
    name,
    tableName: name,
    sql,
  })),
  Object.freeze({
    type: "view" as const,
    name: "fleet_rotate_concrete_child",
    tableName: "fleet_rotate_concrete_child",
    sql: ROTATE_CONCRETE_CHILD_VIEW_SQL,
  }),
  ...Object.entries(BASE_TRIGGER_SQL).map(([name, sql]) => Object.freeze({
    type: "trigger" as const,
    name,
    tableName: baseTriggerTableName(name),
    sql,
  })),
  ...SHARED_CONCRETE_SPECS.flatMap((spec) => [
    Object.freeze({
      type: "trigger" as const,
      name: spec.ownershipTriggerName,
      tableName: spec.tableName,
      sql: SHARED_TRIGGER_SQL[spec.ownershipTriggerName]!,
    }),
    Object.freeze({
      type: "trigger" as const,
      name: spec.retentionTriggerName,
      tableName: spec.tableName,
      sql: SHARED_TRIGGER_SQL[spec.retentionTriggerName]!,
    }),
  ]),
]);

export const ROTATE_AUTHORITY_SCHEMA_V12_OBJECT_NAMES = Object.freeze(
  SCHEMA_OBJECTS.map((object) => object.name),
);

const PROTECTED_TEMP_TABLE_NAMES = Object.freeze([
  ...Object.keys(OWNED_TABLE_SQL),
  "fleet_rotate_concrete_child",
  ...SHARED_CONCRETE_SPECS.map((spec) => spec.tableName),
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
    throw new Error("schema-v12 rotate authority requires PRAGMA foreign_keys = 1");
  }
  if (pragmaInteger(database, "recursive_triggers") !== 1) {
    throw new Error("schema-v12 rotate authority requires PRAGMA recursive_triggers = 1");
  }
  if (pragmaInteger(database, "ignore_check_constraints") !== 0) {
    throw new Error("schema-v12 rotate authority requires PRAGMA ignore_check_constraints = 0");
  }
  if (pragmaInteger(database, "defer_foreign_keys") !== 0) {
    throw new Error("schema-v12 authority requires PRAGMA defer_foreign_keys = 0");
  }
  if (pragmaInteger(database, "trusted_schema") !== 0) {
    throw new Error("schema-v12 authority requires PRAGMA trusted_schema = 0");
  }
  if (requireWriter && pragmaInteger(database, "query_only") !== 0) {
    throw new Error("schema-v12 rotate authority installer requires a writer connection");
  }
}

function assertFrozenALocalBindingV4(database: AuthoritySchemaSqlV12): void {
  for (const expected of A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT) {
    const match = /^CREATE (TABLE|TRIGGER) ([a-z0-9_]+)/u.exec(expected);
    if (match === null) throw new Error("invalid frozen v4 schema inventory");
    const row = database.prepare(
      "SELECT type, sql FROM main.sqlite_schema WHERE name = ?",
    ).get(match[2]!);
    if (row === undefined || row.type !== match[1]!.toLowerCase() ||
        typeof row.sql !== "string" ||
        normalizeSqlStructure(row.sql) !== normalizeSqlStructure(expected)) {
      throw new Error("schema-v12 rotate authority requires exact frozen A-local v4: " + match[2]);
    }
  }
}

function tableSchemaSql(database: AuthoritySchemaSqlV12, tableName: string): string {
  const row = database.prepare(
    "SELECT sql FROM sqlite_schema WHERE type = 'table' AND name = ?",
  ).get(tableName) as { readonly sql?: unknown } | undefined;
  if (typeof row?.sql !== "string") {
    throw new Error(`schema-v12 rotate authority parent table is missing: ${tableName}`);
  }
  return row.sql;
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
      throw new Error(
        `schema-v12 rotate authority parent ${tableName}.${name} is incompatible`,
      );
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
    throw new Error(`schema-v12 rotate authority parent ${tableName} must be STRICT`);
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
    throw new Error(
      `schema-v12 rotate authority parent ${tableName} lacks its exact concrete-child FK`,
    );
  }
}

const SHARED_OWNERSHIP_REQUIRED_COLUMNS: readonly RequiredColumn[] = Object.freeze([
  ["rotate_operation_id", "TEXT", 0],
  ["rotate_step_ordinal", "INTEGER", 0],
  ["rotate_scope_claim_id", "TEXT", 0],
  ["rotate_scope_claim_epoch", "INTEGER", 0],
  ["rotate_scope_id", "TEXT", 0],
  ["rotate_scope_claim_kind", "TEXT", 0],
  ["rotate_scope_claim_shape", "TEXT", 0],
  ["rotate_immutable_request_digest", "TEXT", 0],
  ["rotate_child_kind", "TEXT", 0],
  ["rotate_child_authority_id", "TEXT", 0],
  ["rotate_creator_executor_epoch", "INTEGER", 0],
  ["rotate_creator_deployment_epoch", "INTEGER", 0],
  ["rotate_immutable_child_digest", "TEXT", 0],
]);

const CONCRETE_CHILD_FK_MAPPINGS = Object.freeze([
  ["rotate_operation_id", "operation_id"],
  ["rotate_scope_claim_id", "scope_claim_id"],
  ["rotate_scope_claim_epoch", "scope_claim_epoch"],
  ["rotate_scope_id", "scope_id"],
  ["rotate_scope_claim_kind", "scope_claim_kind"],
  ["rotate_scope_claim_shape", "scope_claim_shape"],
  ["rotate_step_ordinal", "step_ordinal"],
  ["rotate_child_kind", "child_kind"],
  ["rotate_child_authority_id", "child_authority_id"],
  ["rotate_immutable_request_digest", "immutable_request_digest"],
  ["rotate_creator_executor_epoch", "creator_executor_epoch"],
  ["rotate_creator_deployment_epoch", "creator_deployment_epoch"],
  ["rotate_immutable_child_digest", "immutable_child_digest"],
] as const);

function assertSharedConcreteFragments(database: AuthoritySchemaSqlV12): void {
  const fkFrom = CONCRETE_CHILD_FK_MAPPINGS.map(([from]) => from).join(",");
  const fkTo = CONCRETE_CHILD_FK_MAPPINGS.map(([, to]) => to).join(",");
  const deferredForeignKey = compactSqlStructure(
    `FOREIGN KEY (${fkFrom}) REFERENCES fleet_rotate_child_ref (${fkTo}) ` +
      "DEFERRABLE INITIALLY DEFERRED",
  );
  for (const spec of SHARED_CONCRETE_SPECS) {
    assertRequiredColumns(database, spec.tableName, SHARED_OWNERSHIP_REQUIRED_COLUMNS);
    const compact = compactSqlStructure(tableSchemaSql(database, spec.tableName));
    if (!compact.includes(compactSqlStructure(sharedOwnershipCheckSql(spec)))) {
      throw new Error(
        `schema-v12 rotate authority parent ${spec.tableName} lacks its exact ownership CHECK`,
      );
    }
    assertExactForeignKey(
      database,
      spec.tableName,
      "fleet_rotate_child_ref",
      CONCRETE_CHILD_FK_MAPPINGS,
    );
    if (!compact.includes(deferredForeignKey)) {
      throw new Error(
        `schema-v12 rotate authority parent ${spec.tableName} lacks its deferred concrete-child FK`,
      );
    }
  }
}

function assertSchemaObjects(database: AuthoritySchemaSqlV12, sessionComposition: boolean): void {
  const triggerObjects = SCHEMA_OBJECTS.filter((object) => object.type === "trigger");
  const triggerCount = triggerObjects.length;
  if (SCHEMA_OBJECTS.length !== 52 || triggerCount !== 46) {
    throw new Error("schema-v12 rotate authority internal object taxonomy is not 5+1+46");
  }
  const triggerTargetCounts = new Map<string, number>();
  for (const object of triggerObjects) {
    triggerTargetCounts.set(object.tableName, (triggerTargetCounts.get(object.tableName) ?? 0) + 1);
  }
  const expectedTriggerTargetCounts = new Map<string, number>([
    ["fleet_rotate_operation_key", 3],
    ["fleet_rotate_operation", 10],
    ["fleet_rotate_preflight_filesystem", 5],
    ["fleet_rotate_child_ref", 5],
    ["fleet_rotate_recovery", 6],
    ["fleet_scope_command_claim", 1],
    ...SHARED_CONCRETE_SPECS.map((spec) => [spec.tableName, 2] as const),
  ]);
  if (
    triggerTargetCounts.size !== expectedTriggerTargetCounts.size ||
    [...expectedTriggerTargetCounts].some(([tableName, count]) =>
      triggerTargetCounts.get(tableName) !== count)
  ) {
    throw new Error("schema-v12 rotate authority internal trigger taxonomy is not 3+10+5+5+6+1+16");
  }
  // The local rotate/recovery subassembly precedes cross-owner installation. A completed
  // Session composition must include every exact cross-owner guard targeting this owner;
  // neither presence-based optionality nor a caller-supplied auxiliary allowlist is accepted.
  const ownedTableNames = Object.keys(OWNED_TABLE_SQL);
  const expectedObjects: readonly SchemaObject[] = sessionComposition ? [
    ...SCHEMA_OBJECTS,
    ...SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS
      .filter(object => [...ownedTableNames, "fleet_rotate_concrete_child"].includes(object.table))
      .map(object => ({ type: object.type, name: object.name, tableName: object.table, sql: object.sql })),
  ] : SCHEMA_OBJECTS;
  const names = expectedObjects.map((object) => object.name);
  if (new Set(names).size !== names.length) {
    throw new Error("schema-v12 rotate authority internal object names are not unique");
  }
  const rows = database.prepare(
    `SELECT type, name, tbl_name, sql
     FROM sqlite_schema
     WHERE name IN (${expectedObjects.map(() => "?").join(", ")})
     ORDER BY name`,
  ).all(...names) as Array<{
    readonly type: string;
    readonly name: string;
    readonly tbl_name: string;
    readonly sql: string | null;
  }>;
  if (rows.length !== expectedObjects.length) {
    throw new Error("schema-v12 rotate authority objects are missing");
  }
  const actual = new Map(rows.map((row) => [row.name, row]));
  for (const expected of expectedObjects) {
    const row = actual.get(expected.name);
    if (
      row === undefined ||
      row.type !== expected.type ||
      row.tbl_name !== expected.tableName ||
      typeof row.sql !== "string" ||
      normalizeSqlStructure(row.sql) !== normalizeSqlStructure(expected.sql)
    ) {
      throw new Error(`schema-v12 rotate authority object mismatch: ${expected.name}`);
    }
  }

  const auxiliary = database.prepare(
    `SELECT type, name, tbl_name
     FROM sqlite_schema
     WHERE sql IS NOT NULL
       AND type IN ('index', 'trigger', 'view')
       AND (tbl_name COLLATE NOCASE IN (${ownedTableNames.map(() => "?").join(", ")})
            OR name COLLATE NOCASE = 'fleet_rotate_concrete_child'
            OR tbl_name COLLATE NOCASE = 'fleet_rotate_concrete_child')
     ORDER BY type, name`,
  ).all(...ownedTableNames) as Array<{
    readonly type: string;
    readonly name: string;
    readonly tbl_name: string;
  }>;
  const expectedAuxiliary = expectedObjects
    .filter((object) => object.type === "view" ||
      (object.type === "trigger" && ownedTableNames.includes(object.tableName)))
    .map((object) => `${object.type}:${object.name}:${object.tableName}`)
    .sort();
  const actualAuxiliary = auxiliary
    .map((object) => `${object.type}:${object.name}:${object.tbl_name}`)
    .sort();
  if (
    actualAuxiliary.length !== expectedAuxiliary.length ||
    actualAuxiliary.some((object, index) => object !== expectedAuxiliary[index])
  ) {
    throw new Error("schema-v12 rotate authority has unexpected owned auxiliary objects");
  }
}

/**
 * Installs the isolated schema-v12 rotate structural fragment on a clean v12
 * database. The caller owns the deployment-binding/platform authority and all
 * eight final shared concrete tables. This installer deliberately creates the
 * five forward-FK rotate tables before invoking the scope-command fragment in a
 * nested savepoint, then installs the view and exactly 46 rotate-owned triggers.
 * It does not publish a v12 migration marker and does not implement a controller,
 * CLI, recovery command, or compatibility migration.
 */
export function installRotateAuthoritySchemaV12(database: AuthoritySchemaSqlV12): void {
  assertAuthorityConnection(database, true);
  assertNoTemporaryAuthorityObjects(
    database,
    PROTECTED_TEMP_TABLE_NAMES,
    "schema-v12 rotate authority",
  );
  assertFrozenALocalBindingV4(database);
  assertSharedConcreteFragments(database);

  database.exec("SAVEPOINT install_rotate_authority_schema_v12");
  try {
    for (const sql of Object.values(OWNED_TABLE_SQL)) database.exec(`${sql};`);
    installScopeCommandAuthoritySchemaV12(database);
    database.exec(`${ROTATE_CONCRETE_CHILD_VIEW_SQL};`);
    for (const sql of Object.values(BASE_TRIGGER_SQL)) database.exec(`${sql};`);
    for (const sql of Object.values(SHARED_TRIGGER_SQL)) database.exec(`${sql};`);
    assertRotateAuthoritySchemaV12(database);
    database.exec("RELEASE install_rotate_authority_schema_v12");
  } catch (error) {
    try {
      database.exec("ROLLBACK TO install_rotate_authority_schema_v12");
      database.exec("RELEASE install_rotate_authority_schema_v12");
    } catch {
      // Preserve the first failure. The caller must discard a connection whose
      // surrounding transaction was independently terminated.
    }
    throw error;
  }
}

/** Exact local rotate objects; session additionally requires the existing rotate-targeted
 * cross-owner guards. This is not the Stage-6 global publication/reopen classifier. */
export function assertRotateAuthoritySchemaV12(
  database: AuthoritySchemaSqlV12,
  composition: "rotate" | "full" | "session" = "rotate",
): void {
  assertAuthorityConnection(database, false);
  assertNoTemporaryAuthorityObjects(
    database,
    PROTECTED_TEMP_TABLE_NAMES,
    "schema-v12 rotate authority",
  );
  assertFrozenALocalBindingV4(database);
  assertSharedConcreteFragments(database);
  assertScopeCommandAuthoritySchemaV12(database, composition === "session" ? "full" : composition);
  assertSchemaObjects(database, composition === "session");
  const violations = database.prepare("PRAGMA foreign_key_check").all();
  if (violations.length !== 0) {
    throw new Error("schema-v12 rotate authority has foreign key violations");
  }
}
