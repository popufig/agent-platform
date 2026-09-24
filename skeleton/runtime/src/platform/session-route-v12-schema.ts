/**
 * Isolated Stage-4 route-owner draft. Complete scope/batch/generation declarations;
 * coupled lifecycle, state and cross-owner guards must join the final annex.
 * No operational authority, connection, workflow or publisher is exported.
 */
import type { PublicationFragment, PublicationMutationSql } from "./control-plane-publication-kernel.ts";

export interface SessionRouteSchemaObjectV12 {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

function object(type: SessionRouteSchemaObjectV12["type"], name: string, table: string,
  sql: string): SessionRouteSchemaObjectV12 {
  return Object.freeze({ type, name, table, sql });
}

// Both birth checks see the already-owned claim, not a not-yet-born concrete-child ref.
// This preserves rotate's concrete-first/ref-second order and UP's deferred common-link cycle.
function currentFleetClaim(extraIdentity: string): string {
  return `EXISTS (
    SELECT 1 FROM fleet_scope_command_claim AS c
    JOIN platform_authority_state AS a ON a.singleton = 1
    WHERE c.scope_id IS NEW.scope_id AND c.state IS 'RUNNING'
      AND c.owner_deployment_epoch IS a.deployment_epoch
      AND c.lease_deadline_at_ms > CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
      ${extraIdentity}
      AND ((c.kind IS 'UP' AND c.claim_shape IS 'UP_FROM_IDLE'
        AND c.initial_child_kind IS 'STARTUP_BATCH' AND c.initial_child_ordinal IS 1
        AND c.initial_child_authority_id IS NEW.batch_id
        AND c.accepted_scope_epoch < 9223372036854775807
        AND NEW.scope_epoch IS c.accepted_scope_epoch + 1)
      OR (c.kind IS 'ROTATE' AND c.claim_shape IS 'ROTATE_ACTIVE' AND EXISTS (
        SELECT 1 FROM fleet_rotate_operation AS o
        WHERE o.operation_id IS c.rotate_operation_id AND o.scope_claim_id IS c.claim_id
          AND o.scope_claim_epoch IS c.claim_epoch AND o.scope_id IS c.scope_id
          AND o.scope_claim_kind IS c.kind AND o.scope_claim_shape IS c.claim_shape
          AND o.state IS 'RUNNING' AND o.executor_epoch IS c.owner_epoch
          AND o.executor_deployment_epoch IS c.owner_deployment_epoch
          AND o.executor_lease_owner_id IS c.lease_owner_id
          AND o.executor_lease_deadline_at_ms IS c.lease_deadline_at_ms
          AND o.executor_lease_verifier IS NOT c.lease_verifier
          AND o.deployment_binding_id IS NEW.binding_id
          AND o.deployment_binding_digest IS NEW.binding_digest
          AND o.deployment_binding_publication_epoch IS NEW.binding_publication_epoch
      )))
  )`;
}

// Literal, injective byte framing; B1 derives the same id, never a caller-supplied id.
// Colons cannot occur in HEX output. Fleet's existing 32-lowercase-hex namespace is disjoint.
const SESSION_SCOPE_ID = "'session-lazy:' || hex(CAST(org_id AS BLOB)) || ':' || " +
  "hex(CAST(agent_id AS BLOB)) || ':' || hex(CAST(session_id AS BLOB))";

const SCOPE_TABLE = object("table", "route_scopes", "route_scopes", `CREATE TABLE route_scopes (
  scope_id TEXT COLLATE BINARY PRIMARY KEY NOT NULL CHECK (
    length(CAST(scope_id AS BLOB)) BETWEEN 1 AND 4096 AND instr(scope_id, char(0)) = 0
  ),
  scope_kind TEXT COLLATE BINARY NOT NULL CHECK (scope_kind IN ('FLEET', 'SESSION_LAZY')),
  org_id TEXT COLLATE BINARY,
  agent_id TEXT COLLATE BINARY,
  session_id TEXT COLLATE BINARY,
  epoch INTEGER NOT NULL CHECK (epoch >= 0),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('IDLE', 'PREPARING', 'ACTIVE', 'DRAINING')),
  current_batch_id TEXT COLLATE BINARY,
  next_command_claim_epoch INTEGER NOT NULL CHECK (next_command_claim_epoch > 0),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= created_at_ms),
  published_batch_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state IN ('ACTIVE','DRAINING') THEN current_batch_id END
  ) VIRTUAL,
  UNIQUE (scope_id, epoch, published_batch_id),
  UNIQUE (scope_id, epoch, current_batch_id),
  UNIQUE (scope_id, scope_kind),
  UNIQUE (scope_id, scope_kind, org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (scope_id, scope_kind, epoch, current_batch_id)
    REFERENCES route_batches(scope_id, scope_kind, scope_epoch, batch_id)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
    (scope_kind = 'FLEET' AND org_id IS NULL AND agent_id IS NULL AND session_id IS NULL
      AND length(CAST(scope_id AS BLOB)) = 32 AND scope_id NOT GLOB '*[^0-9a-f]*')
    OR (scope_kind = 'SESSION_LAZY' AND org_id IS NOT NULL AND agent_id IS NOT NULL AND session_id IS NOT NULL
      AND scope_id = ${SESSION_SCOPE_ID} AND next_command_claim_epoch = 1)
  ),
  CHECK ((state = 'IDLE' AND current_batch_id IS NULL)
    OR (state IN ('PREPARING', 'ACTIVE', 'DRAINING') AND current_batch_id IS NOT NULL))
) STRICT`);

const SCOPE_OBJECTS = Object.freeze([
  SCOPE_TABLE,
  object("index", "one_session_local_scope", "route_scopes", `CREATE UNIQUE INDEX one_session_local_scope
ON route_scopes(org_id COLLATE BINARY, agent_id COLLATE BINARY, session_id COLLATE BINARY)
WHERE scope_kind = 'SESSION_LAZY'`),
  object("trigger", "route_scopes_birth_exact", "route_scopes", `CREATE TRIGGER route_scopes_birth_exact
BEFORE INSERT ON route_scopes
WHEN NEW.state COLLATE BINARY IS NOT 'IDLE' OR NEW.epoch IS NOT 0
  OR NEW.current_batch_id IS NOT NULL OR NEW.next_command_claim_epoch IS NOT 1
  OR NEW.updated_at_ms IS NOT NEW.created_at_ms
BEGIN SELECT RAISE(ABORT, 'scope birth must be IDLE epoch zero with counter one'); END`),
  object("trigger", "route_scopes_no_replace", "route_scopes", `CREATE TRIGGER route_scopes_no_replace
BEFORE INSERT ON route_scopes
WHEN EXISTS (
  SELECT 1 FROM route_scopes AS existing
  WHERE existing.rowid IS NEW.rowid OR existing.scope_id COLLATE BINARY IS NEW.scope_id COLLATE BINARY
    OR (NEW.scope_kind COLLATE BINARY IS 'SESSION_LAZY'
      AND existing.scope_kind COLLATE BINARY IS 'SESSION_LAZY'
      AND existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY)
)
BEGIN SELECT RAISE(ABORT, 'scope occupied identity cannot be replaced'); END`),
  object("trigger", "route_scopes_storage_positive", "route_scopes", `CREATE TRIGGER route_scopes_storage_positive
AFTER INSERT ON route_scopes WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'scope private storage rowid must be positive'); END`),
  object("trigger", "route_scopes_identity_immutable", "route_scopes", `CREATE TRIGGER route_scopes_identity_immutable
BEFORE UPDATE ON route_scopes
WHEN NEW.rowid IS NOT OLD.rowid OR NEW.scope_id COLLATE BINARY IS NOT OLD.scope_id COLLATE BINARY
  OR NEW.scope_kind COLLATE BINARY IS NOT OLD.scope_kind COLLATE BINARY
  OR NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
  OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
  OR NEW.session_id COLLATE BINARY IS NOT OLD.session_id COLLATE BINARY
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
BEGIN SELECT RAISE(ABORT, 'scope identity is immutable'); END`),
  object("trigger", "route_scopes_state_epoch_exact", "route_scopes", `CREATE TRIGGER route_scopes_state_epoch_exact
BEFORE UPDATE ON route_scopes
WHEN NOT (
  (NEW.state COLLATE BINARY IS OLD.state COLLATE BINARY AND NEW.epoch IS OLD.epoch
    AND NEW.current_batch_id COLLATE BINARY IS OLD.current_batch_id COLLATE BINARY)
  OR (OLD.state COLLATE BINARY IS 'IDLE' AND NEW.state COLLATE BINARY IS 'PREPARING'
    AND OLD.epoch < 9223372036854775807 AND NEW.epoch IS OLD.epoch + 1
    AND OLD.current_batch_id IS NULL AND NEW.current_batch_id IS NOT NULL)
  OR (NEW.epoch IS OLD.epoch AND (
    (OLD.state COLLATE BINARY IS 'PREPARING' AND NEW.state COLLATE BINARY IS 'ACTIVE'
      AND NEW.current_batch_id COLLATE BINARY IS OLD.current_batch_id COLLATE BINARY)
    OR (OLD.state COLLATE BINARY IS 'ACTIVE' AND NEW.state COLLATE BINARY IS 'DRAINING'
      AND NEW.current_batch_id COLLATE BINARY IS OLD.current_batch_id COLLATE BINARY)
  ))
  OR (OLD.scope_kind='SESSION_LAZY' AND OLD.state='DRAINING' AND NEW.state='ACTIVE' AND NEW.epoch IS OLD.epoch
    AND NEW.current_batch_id IS OLD.current_batch_id AND EXISTS (
      SELECT 1 FROM platform_session_route_retirement_recoveries q
    JOIN platform_session_route_retirements r ON r.retirement_id IS q.retirement_id AND r.selected_recovery_id IS q.recovery_operation_id
    JOIN platform_session_execution p ON p.org_id IS r.org_id AND p.agent_id IS r.agent_id AND p.session_id IS r.session_id
    JOIN mutations m ON m.turn_id IS q.admin_operation_id
    JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS m.admission_deployment_epoch
    JOIN route_generations g ON g.route_id IS r.route_id
      JOIN route_batches batch ON batch.batch_id IS r.batch_id
      WHERE r.scope_id IS OLD.scope_id AND r.scope_epoch IS OLD.epoch AND r.batch_id IS OLD.current_batch_id
        AND batch.state='ACTIVE' AND batch.declared_member_count=1 AND r.state='RECOVERING' AND q.state='OBSERVED' AND q.outcome='HOT' AND g.state='ACTIVE'
      AND p.lifecycle_state='HOT' AND p.current_route_id IS r.route_id AND p.current_generation IS r.generation
      AND p.current_turn_id IS NULL AND p.prepared_route_id IS NULL AND p.current_admin_operation_id IS q.admin_operation_id AND p.admission_state='DRAINING'
      AND p.workspace_version IS q.source_workspace_version AND p.workspace_manifest_id IS q.source_workspace_manifest_id
      AND p.transcript_version IS r.base_transcript_version AND p.committed_transcript_head IS r.base_transcript_head
      AND p.cwd IS r.source_cwd AND p.agent_env_json IS r.source_agent_env_json
      AND m.status='RUNNING' AND m.purpose='ROUTE_RETIRE' AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS q.creator_deployment_epoch
      AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
    ))
  OR (OLD.state COLLATE BINARY IN ('PREPARING', 'ACTIVE', 'DRAINING')
    AND NEW.state COLLATE BINARY IS 'IDLE' AND NEW.current_batch_id IS NULL
    AND OLD.epoch < 9223372036854775807 AND NEW.epoch IS OLD.epoch + 1)
)
BEGIN SELECT RAISE(ABORT, 'scope state epoch or batch transition is not exact'); END`),
  object("trigger", "route_scopes_claim_counter_monotonic", "route_scopes", `CREATE TRIGGER route_scopes_claim_counter_monotonic
BEFORE UPDATE ON route_scopes
WHEN NEW.next_command_claim_epoch IS NOT OLD.next_command_claim_epoch AND (
  OLD.scope_kind COLLATE BINARY IS NOT 'FLEET'
  OR NEW.next_command_claim_epoch <= OLD.next_command_claim_epoch
)
BEGIN SELECT RAISE(ABORT, 'scope claim counter cannot rewind or advance a Session scope'); END`),
  object("trigger", "route_scopes_time_monotonic", "route_scopes", `CREATE TRIGGER route_scopes_time_monotonic
BEFORE UPDATE ON route_scopes WHEN NEW.updated_at_ms < OLD.updated_at_ms
BEGIN SELECT RAISE(ABORT, 'scope timestamp cannot rewind'); END`),
  object("trigger", "route_scopes_retained", "route_scopes", `CREATE TRIGGER route_scopes_retained
BEFORE DELETE ON route_scopes
BEGIN SELECT RAISE(ABORT, 'scope authority is retained'); END`),
  object("trigger", "route_scopes_activation_batch", "route_scopes", `CREATE TRIGGER route_scopes_activation_batch
BEFORE UPDATE ON route_scopes
WHEN NEW.state IS 'ACTIVE' AND OLD.state IS NOT 'ACTIVE' AND NOT EXISTS (
  SELECT 1 FROM route_batches AS b WHERE b.batch_id IS NEW.current_batch_id
    AND b.scope_id IS NEW.scope_id AND b.scope_kind IS NEW.scope_kind AND b.scope_epoch IS NEW.epoch
    AND b.state IS 'ACTIVE'
)
BEGIN SELECT RAISE(ABORT, 'scope activation requires its complete active batch'); END`),
]);

// Full table declarations; coupled lifecycle/currentness/state guards remain annex work.
// Scope-command owns batch claim-link immutability/retention; rotate owns the two batch X guards.
const BATCH_OBJECTS = Object.freeze([
  object("table", "route_batches", "route_batches", `CREATE TABLE route_batches (
  batch_id TEXT COLLATE BINARY PRIMARY KEY NOT NULL CHECK (length(CAST(batch_id AS BLOB)) = 36 AND batch_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_kind TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch > 0),
  batch_kind TEXT COLLATE BINARY NOT NULL CHECK (batch_kind IN ('FLEET', 'SESSION_LAZY', 'FAILED_RECOVERY', 'SESSION_ADMIN')),
  declared_member_count INTEGER NOT NULL CHECK (declared_member_count > 0),
  org_id TEXT COLLATE BINARY,
  agent_id TEXT COLLATE BINARY,
  session_id TEXT COLLATE BINARY,
  session_lazy_startup_id TEXT COLLATE BINARY,
  failed_recovery_operation_id TEXT COLLATE BINARY,
  session_admin_startup_id TEXT COLLATE BINARY,
  binding_id TEXT COLLATE BINARY,
  binding_digest TEXT COLLATE BINARY,
  binding_publication_epoch INTEGER CHECK (binding_publication_epoch IS NULL OR binding_publication_epoch > 0),
  batch_secret_hash BLOB NOT NULL CHECK (length(batch_secret_hash) = 32),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('PREPARED', 'CLEANING', 'ACTIVE', 'DRAINING', 'RETIRED', 'SUPERSEDED', 'ABORTED')),
  prepare_expires_at_ms INTEGER NOT NULL CHECK (prepare_expires_at_ms > created_at_ms),
  route_ttl_ms INTEGER NOT NULL CHECK (route_ttl_ms > 0),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  activated_at_ms INTEGER CHECK (activated_at_ms IS NULL OR activated_at_ms >= created_at_ms),
  scope_claim_id TEXT COLLATE BINARY,
  scope_claim_epoch INTEGER CHECK (scope_claim_epoch IS NULL OR scope_claim_epoch > 0),
  scope_claim_kind TEXT COLLATE BINARY,
  scope_claim_shape TEXT COLLATE BINARY,
  scope_claim_child_ordinal INTEGER CHECK (scope_claim_child_ordinal IS NULL OR scope_claim_child_ordinal > 0),
  scope_claim_child_kind TEXT COLLATE BINARY,
  rotate_operation_id TEXT COLLATE BINARY,
  rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal > 0),
  rotate_scope_claim_id TEXT COLLATE BINARY,
  rotate_scope_claim_epoch INTEGER CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch > 0),
  rotate_scope_id TEXT COLLATE BINARY,
  rotate_scope_claim_kind TEXT COLLATE BINARY,
  rotate_scope_claim_shape TEXT COLLATE BINARY,
  rotate_immutable_request_digest TEXT COLLATE BINARY,
  rotate_child_kind TEXT COLLATE BINARY,
  rotate_child_authority_id TEXT COLLATE BINARY,
  rotate_creator_executor_epoch INTEGER CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch > 0),
  rotate_creator_deployment_epoch INTEGER CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch > 0),
  rotate_immutable_child_digest TEXT COLLATE BINARY,
  published_batch_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state IN ('ACTIVE','DRAINING') THEN batch_id END
  ) VIRTUAL,
  required_published_scope_batch_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state IN ('ACTIVE','DRAINING') THEN batch_id END
  ) VIRTUAL,
  required_released_up_claim_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN scope_kind='FLEET' AND scope_claim_shape='UP_FROM_IDLE'
      AND state IN ('ACTIVE','DRAINING','RETIRED','SUPERSEDED','ABORTED') THEN scope_claim_id END
  ) VIRTUAL,
  required_retired_drain_state TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN scope_kind='FLEET' AND state='RETIRED' THEN 'RETIRED' END
  ) VIRTUAL,
  required_session_return_state TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN batch_kind='SESSION_ADMIN' AND state='ABORTED' THEN 'RETURNED_SOURCE' END) VIRTUAL,
  required_running_cleanup_state TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state='CLEANING' AND batch_kind<>'SESSION_ADMIN' THEN 'RUNNING' END
  ) VIRTUAL,
  required_session_cleanup_state TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state='CLEANING' AND batch_kind='SESSION_ADMIN' THEN 'CLEANING' END) VIRTUAL,
  FOREIGN KEY (session_admin_startup_id,required_session_cleanup_state) REFERENCES platform_session_route_startup_recoveries(live_startup_id,cleanup_binding_state) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (batch_id, required_retired_drain_state)
    REFERENCES scope_drains(batch_id, state) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (session_admin_startup_id,required_session_return_state) REFERENCES platform_session_route_startups(startup_id,state) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (batch_id, required_running_cleanup_state)
    REFERENCES prepared_route_startup_cleanup_operations(batch_id, state)
    DEFERRABLE INITIALLY DEFERRED,
  UNIQUE (org_id,agent_id,session_id,scope_kind,scope_id,scope_epoch,batch_kind,batch_id,declared_member_count,session_admin_startup_id),
  FOREIGN KEY (org_id,agent_id,session_id,scope_kind,scope_id,scope_epoch,batch_kind,batch_id,declared_member_count,session_admin_startup_id) REFERENCES platform_session_route_startups(org_id,agent_id,session_id,scope_kind,scope_id,scope_epoch,batch_kind,batch_id,declared_member_count,startup_id) DEFERRABLE INITIALLY DEFERRED,
  CHECK ((batch_kind IS 'SESSION_ADMIN' AND session_admin_startup_id IS NOT NULL AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NULL) OR (batch_kind IS NOT 'SESSION_ADMIN' AND session_admin_startup_id IS NULL)),
  UNIQUE (batch_id, state),
  UNIQUE (published_batch_id),
  UNIQUE (scope_id, scope_epoch),
  UNIQUE (scope_id, scope_kind, scope_epoch, batch_id),
  UNIQUE (org_id, agent_id, session_id, batch_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, session_lazy_startup_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, failed_recovery_operation_id),
  UNIQUE (batch_id, scope_id, scope_claim_id, scope_claim_epoch, scope_claim_kind, scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind),
  FOREIGN KEY (scope_id, scope_epoch, required_published_scope_batch_id)
    REFERENCES route_scopes(scope_id, epoch, published_batch_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (required_released_up_claim_id)
    REFERENCES fleet_scope_command_claim(released_claim_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (scope_id, scope_kind)
    REFERENCES route_scopes(scope_id, scope_kind),
  FOREIGN KEY (scope_id, scope_kind, org_id, agent_id, session_id)
    REFERENCES route_scopes(scope_id, scope_kind, org_id, agent_id, session_id),
  FOREIGN KEY (binding_id, binding_digest, binding_publication_epoch)
    REFERENCES fleet_deployment_bindings(binding_id, binding_digest, publication_epoch),
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, session_lazy_startup_id)
    REFERENCES platform_session_lazy_startups(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, failed_recovery_operation_id)
    REFERENCES platform_session_lifecycle_recovery_operations(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, recovery_operation_id),
  FOREIGN KEY (scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind, batch_id)
    REFERENCES fleet_scope_lifecycle_child_ref(scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, child_ordinal, child_kind, child_authority_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest, rotate_creator_executor_epoch, rotate_creator_deployment_epoch, rotate_immutable_child_digest)
    REFERENCES fleet_rotate_child_ref(operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id, immutable_request_digest, creator_executor_epoch, creator_deployment_epoch, immutable_child_digest)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
    (scope_kind = 'FLEET' AND batch_kind = 'FLEET'
      AND org_id IS NULL AND agent_id IS NULL AND session_id IS NULL
      AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NULL
      AND binding_id IS NOT NULL AND binding_digest IS NOT NULL AND binding_publication_epoch IS NOT NULL)
    OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'SESSION_LAZY'
      AND org_id IS NOT NULL AND agent_id IS NOT NULL AND session_id IS NOT NULL AND declared_member_count = 1
      AND session_lazy_startup_id IS NOT NULL AND failed_recovery_operation_id IS NULL
      AND binding_id IS NULL AND binding_digest IS NULL AND binding_publication_epoch IS NULL)
    OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'SESSION_ADMIN'
      AND org_id IS NOT NULL AND agent_id IS NOT NULL AND session_id IS NOT NULL AND declared_member_count = 1
      AND session_lazy_startup_id IS NULL AND session_admin_startup_id IS NOT NULL AND failed_recovery_operation_id IS NULL
      AND binding_id IS NULL AND binding_digest IS NULL AND binding_publication_epoch IS NULL)
    OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'FAILED_RECOVERY'
      AND org_id IS NOT NULL AND agent_id IS NOT NULL AND session_id IS NOT NULL AND declared_member_count = 1
      AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NOT NULL
      AND binding_id IS NULL AND binding_digest IS NULL AND binding_publication_epoch IS NULL)
  ),
  CHECK (
    (scope_kind = 'SESSION_LAZY' AND scope_claim_id IS NULL AND scope_claim_epoch IS NULL AND scope_claim_kind IS NULL AND scope_claim_shape IS NULL AND scope_claim_child_ordinal IS NULL AND scope_claim_child_kind IS NULL AND rotate_operation_id IS NULL AND rotate_step_ordinal IS NULL AND rotate_scope_claim_id IS NULL AND rotate_scope_claim_epoch IS NULL AND rotate_scope_id IS NULL AND rotate_scope_claim_kind IS NULL AND rotate_scope_claim_shape IS NULL AND rotate_immutable_request_digest IS NULL AND rotate_child_kind IS NULL AND rotate_child_authority_id IS NULL AND rotate_creator_executor_epoch IS NULL AND rotate_creator_deployment_epoch IS NULL AND rotate_immutable_child_digest IS NULL)
    OR (scope_kind = 'FLEET' AND scope_claim_id IS NOT NULL AND scope_claim_epoch IS NOT NULL AND scope_claim_kind IS NOT NULL AND scope_claim_shape IS NOT NULL AND scope_claim_child_ordinal IS NOT NULL AND scope_claim_child_kind IS NOT NULL
      AND scope_claim_child_kind = 'STARTUP_BATCH' AND (
        (scope_claim_kind = 'UP' AND scope_claim_shape = 'UP_FROM_IDLE'
          AND scope_claim_child_ordinal = 1 AND rotate_operation_id IS NULL AND rotate_step_ordinal IS NULL AND rotate_scope_claim_id IS NULL AND rotate_scope_claim_epoch IS NULL AND rotate_scope_id IS NULL AND rotate_scope_claim_kind IS NULL AND rotate_scope_claim_shape IS NULL AND rotate_immutable_request_digest IS NULL AND rotate_child_kind IS NULL AND rotate_child_authority_id IS NULL AND rotate_creator_executor_epoch IS NULL AND rotate_creator_deployment_epoch IS NULL AND rotate_immutable_child_digest IS NULL)
        OR (scope_claim_kind = 'ROTATE' AND scope_claim_shape = 'ROTATE_ACTIVE'
          AND rotate_operation_id IS NOT NULL AND rotate_step_ordinal IS NOT NULL AND rotate_scope_claim_id IS NOT NULL AND rotate_scope_claim_epoch IS NOT NULL AND rotate_scope_id IS NOT NULL AND rotate_scope_claim_kind IS NOT NULL AND rotate_scope_claim_shape IS NOT NULL AND rotate_immutable_request_digest IS NOT NULL AND rotate_child_kind IS NOT NULL AND rotate_child_authority_id IS NOT NULL AND rotate_creator_executor_epoch IS NOT NULL AND rotate_creator_deployment_epoch IS NOT NULL AND rotate_immutable_child_digest IS NOT NULL
          AND rotate_scope_claim_id = scope_claim_id AND rotate_scope_claim_epoch = scope_claim_epoch
          AND rotate_scope_id = scope_id AND rotate_step_ordinal = scope_claim_child_ordinal)
      ))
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
      AND rotate_scope_claim_kind COLLATE BINARY = 'ROTATE'
      AND rotate_scope_claim_shape COLLATE BINARY = 'ROTATE_ACTIVE'
      AND rotate_child_kind COLLATE BINARY = 'STARTUP_BATCH'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(batch_id AS BLOB))
    )
) STRICT`),
  object("trigger", "route_batches_no_replace", "route_batches", `CREATE TRIGGER route_batches_no_replace
BEFORE INSERT ON route_batches
WHEN EXISTS (SELECT 1 FROM route_batches AS b WHERE b.rowid IS NEW.rowid
  OR b.batch_id IS NEW.batch_id OR (b.scope_id IS NEW.scope_id AND b.scope_epoch IS NEW.scope_epoch))
BEGIN SELECT RAISE(ABORT, 'batch occupied identity cannot be replaced'); END`),
  object("trigger", "route_batches_storage_positive", "route_batches", `CREATE TRIGGER route_batches_storage_positive
AFTER INSERT ON route_batches
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'batch private storage rowid must be positive'); END`),
  object("trigger", "route_batches_identity_immutable", "route_batches", `CREATE TRIGGER route_batches_identity_immutable
BEFORE UPDATE ON route_batches
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_kind IS NOT OLD.scope_kind
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_kind IS NOT OLD.batch_kind
  OR NEW.declared_member_count IS NOT OLD.declared_member_count
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.session_lazy_startup_id IS NOT OLD.session_lazy_startup_id
  OR NEW.failed_recovery_operation_id IS NOT OLD.failed_recovery_operation_id
  OR NEW.session_admin_startup_id IS NOT OLD.session_admin_startup_id
  OR NEW.binding_id IS NOT OLD.binding_id
  OR NEW.binding_digest IS NOT OLD.binding_digest
  OR NEW.binding_publication_epoch IS NOT OLD.binding_publication_epoch
  OR NEW.batch_secret_hash IS NOT OLD.batch_secret_hash
  OR NEW.prepare_expires_at_ms IS NOT OLD.prepare_expires_at_ms
  OR NEW.route_ttl_ms IS NOT OLD.route_ttl_ms
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
BEGIN SELECT RAISE(ABORT, 'batch identity is immutable'); END`),
  object("trigger", "route_batches_birth_exact", "route_batches", `CREATE TRIGGER route_batches_birth_exact
BEFORE INSERT ON route_batches
WHEN NEW.state IS NOT 'PREPARED' OR NEW.activated_at_ms IS NOT NULL
  OR NOT EXISTS (SELECT 1 FROM route_scopes AS s
    WHERE s.scope_id IS NEW.scope_id AND s.scope_kind IS NEW.scope_kind
      AND (
        (NEW.batch_kind IN ('SESSION_LAZY','SESSION_ADMIN') AND s.state IS 'IDLE' AND s.current_batch_id IS NULL
          AND s.epoch < 9223372036854775807 AND NEW.scope_epoch IS s.epoch + 1)
        OR (NEW.batch_kind IN ('FLEET', 'FAILED_RECOVERY') AND s.state IS 'PREPARING'
          AND s.epoch IS NEW.scope_epoch AND s.current_batch_id IS NEW.batch_id)
      ))
  OR (SELECT count(*) FROM route_generations AS r WHERE r.batch_id IS NEW.batch_id) <> NEW.declared_member_count
  OR (SELECT coalesce(min(batch_member_ordinal), -1) FROM route_generations WHERE batch_id IS NEW.batch_id) <> 0
  OR (SELECT coalesce(max(batch_member_ordinal), -1) FROM route_generations WHERE batch_id IS NEW.batch_id) <> NEW.declared_member_count - 1
  OR EXISTS (SELECT 1 FROM route_generations AS r WHERE r.batch_id IS NEW.batch_id AND (
    r.scope_id IS NOT NEW.scope_id OR r.scope_kind IS NOT NEW.scope_kind OR r.scope_epoch IS NOT NEW.scope_epoch
    OR r.batch_kind IS NOT NEW.batch_kind OR r.state IS NOT 'PREPARED'
    OR r.session_lazy_startup_id IS NOT NEW.session_lazy_startup_id
    OR r.failed_recovery_operation_id IS NOT NEW.failed_recovery_operation_id
    OR r.session_admin_startup_id IS NOT NEW.session_admin_startup_id
    OR r.binding_id IS NOT NEW.binding_id OR r.binding_digest IS NOT NEW.binding_digest
    OR r.binding_publication_epoch IS NOT NEW.binding_publication_epoch
    OR (NEW.scope_kind IS 'SESSION_LAZY' AND (r.org_id IS NOT NEW.org_id
      OR r.agent_id IS NOT NEW.agent_id OR r.session_id IS NOT NEW.session_id))
  ))
BEGIN SELECT RAISE(ABORT, 'batch birth requires the exact complete child-first member set'); END`),
  object("trigger", "route_batches_fleet_binding_exact", "route_batches", `CREATE TRIGGER route_batches_fleet_binding_exact
BEFORE INSERT ON route_batches
WHEN NEW.scope_kind IS 'FLEET' AND NOT EXISTS (
  SELECT 1 FROM fleet_deployment_bindings AS b JOIN platform_authority_state AS a ON a.singleton = 1
  WHERE b.binding_id IS NEW.binding_id AND b.binding_digest IS NEW.binding_digest
    AND b.publication_epoch IS NEW.binding_publication_epoch AND b.scope_id IS NEW.scope_id
    AND b.declared_member_count IS NEW.declared_member_count
    AND a.active_binding_id IS b.binding_id AND a.active_binding_digest IS b.binding_digest
    AND a.active_binding_publication_epoch IS b.publication_epoch
)
BEGIN SELECT RAISE(ABORT, 'Fleet batch requires the complete active binding'); END`),
  object("trigger", "route_batches_fleet_claim_current", "route_batches", `CREATE TRIGGER route_batches_fleet_claim_current
BEFORE INSERT ON route_batches
WHEN NEW.scope_kind IS 'FLEET' AND NOT ${currentFleetClaim(`AND c.claim_id IS NEW.scope_claim_id
      AND c.claim_epoch IS NEW.scope_claim_epoch AND c.kind IS NEW.scope_claim_kind
      AND c.claim_shape IS NEW.scope_claim_shape
      AND (c.kind IS 'UP' OR c.rotate_operation_id IS NEW.rotate_operation_id)`)}
BEGIN SELECT RAISE(ABORT, 'Fleet batch requires a current exact claim'); END`),
  object("trigger", "route_batches_activation_members", "route_batches", `CREATE TRIGGER route_batches_activation_members
BEFORE UPDATE ON route_batches
WHEN NEW.state IS 'ACTIVE' AND NOT EXISTS (
    SELECT 1 FROM platform_session_route_retirement_recoveries q
    JOIN platform_session_route_retirements r ON r.retirement_id IS q.retirement_id AND r.selected_recovery_id IS q.recovery_operation_id
    JOIN platform_session_execution p ON p.org_id IS r.org_id AND p.agent_id IS r.agent_id AND p.session_id IS r.session_id
    JOIN mutations m ON m.turn_id IS q.admin_operation_id
    JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS m.admission_deployment_epoch
    JOIN route_generations g ON g.route_id IS r.route_id
    JOIN route_scopes scope ON scope.scope_id IS r.scope_id
    WHERE OLD.scope_kind='SESSION_LAZY' AND OLD.state='DRAINING' AND r.batch_id IS OLD.batch_id
      AND NEW.activated_at_ms IS OLD.activated_at_ms AND OLD.declared_member_count=1
      AND (SELECT count(*) FROM route_generations WHERE batch_id IS OLD.batch_id)=1
      AND scope.state IN ('ACTIVE','DRAINING') AND scope.epoch IS r.scope_epoch AND scope.current_batch_id IS r.batch_id
      AND r.state='RECOVERING' AND q.state='OBSERVED' AND q.outcome='HOT' AND g.state='ACTIVE'
      AND p.lifecycle_state='HOT' AND p.current_route_id IS r.route_id AND p.current_generation IS r.generation
      AND p.current_turn_id IS NULL AND p.prepared_route_id IS NULL AND p.current_admin_operation_id IS q.admin_operation_id AND p.admission_state='DRAINING'
      AND p.workspace_version IS q.source_workspace_version AND p.workspace_manifest_id IS q.source_workspace_manifest_id
      AND p.transcript_version IS r.base_transcript_version AND p.committed_transcript_head IS r.base_transcript_head
      AND p.cwd IS r.source_cwd AND p.agent_env_json IS r.source_agent_env_json
      AND m.status='RUNNING' AND m.purpose='ROUTE_RETIRE' AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS q.creator_deployment_epoch
      AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
) AND (
  OLD.state IS NOT 'PREPARED'
  OR NEW.activated_at_ms IS NOT CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
  OR NEW.prepare_expires_at_ms < CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
  OR (SELECT count(*) FROM route_generations WHERE batch_id IS NEW.batch_id) IS NOT NEW.declared_member_count
  OR EXISTS (SELECT 1 FROM route_generations AS g
    WHERE g.batch_id IS NEW.batch_id AND (g.state IS NOT 'ACTIVE' OR NOT EXISTS (
      SELECT 1 FROM prepared_route_startups AS startup
      JOIN platform_session_execution AS p ON p.org_id IS startup.org_id
        AND p.agent_id IS startup.agent_id AND p.session_id IS startup.session_id
      WHERE startup.route_id IS g.route_id AND startup.phase IS 'ACTIVE'
        AND startup.health_deadline_at_ms >= CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
        AND p.lifecycle_state IS 'HOT' AND p.current_route_id IS g.route_id AND p.current_generation IS g.generation
    )))
  OR NOT EXISTS (SELECT 1 FROM route_scopes AS scope WHERE scope.scope_id IS NEW.scope_id
    AND scope.scope_kind IS NEW.scope_kind AND scope.epoch IS NEW.scope_epoch
    AND scope.current_batch_id IS NEW.batch_id AND scope.state IS 'PREPARING')
  OR (NEW.scope_kind IS 'FLEET' AND NOT ${currentFleetClaim(`AND c.claim_id IS NEW.scope_claim_id
      AND c.claim_epoch IS NEW.scope_claim_epoch AND c.kind IS NEW.scope_claim_kind
      AND c.claim_shape IS NEW.scope_claim_shape`)})
)
BEGIN SELECT RAISE(ABORT, 'batch activation requires every current active member and startup'); END`),
]);

const GENERATION_OBJECTS = Object.freeze([
  object("table", "route_generations", "route_generations", `CREATE TABLE route_generations (
  route_id TEXT COLLATE BINARY PRIMARY KEY NOT NULL CHECK (length(CAST(route_id AS BLOB)) = 36 AND route_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  generation INTEGER NOT NULL CHECK (generation > 0),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(sandbox_instance_id AS BLOB)) = 36 AND sandbox_instance_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  scope_kind TEXT COLLATE BINARY NOT NULL,
  batch_kind TEXT COLLATE BINARY NOT NULL,
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch > 0),
  batch_id TEXT COLLATE BINARY NOT NULL,
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  session_lazy_startup_id TEXT COLLATE BINARY,
  failed_recovery_operation_id TEXT COLLATE BINARY,
  session_admin_startup_id TEXT COLLATE BINARY,
  binding_id TEXT COLLATE BINARY,
  binding_digest TEXT COLLATE BINARY,
  binding_publication_epoch INTEGER CHECK (binding_publication_epoch IS NULL OR binding_publication_epoch > 0),
  binding_member_ordinal INTEGER CHECK (binding_member_ordinal IS NULL OR binding_member_ordinal >= 0),
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch > 0),
  config_version INTEGER NOT NULL CHECK (config_version > 0),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  sandbox_profile_id TEXT COLLATE BINARY,
  sandbox_profile_digest TEXT COLLATE BINARY,
  host_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(host_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(host_id, char(0)) = 0),
  host_boot_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(host_boot_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(host_boot_id, char(0)) = 0),
  endpoint_ref TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(endpoint_ref AS BLOB)) BETWEEN 1 AND 1024 AND instr(endpoint_ref, char(0)) = 0),
  activation_secret_hash BLOB NOT NULL CHECK (length(activation_secret_hash) = 32),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('PREPARED', 'ACTIVE', 'DRAINING', 'RETIRED', 'FAILED')),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  published_at_ms INTEGER CHECK (published_at_ms IS NULL OR published_at_ms >= created_at_ms),
  retired_at_ms INTEGER CHECK (retired_at_ms IS NULL OR retired_at_ms >= created_at_ms),
  fleet_source_lifecycle_state TEXT COLLATE BINARY CHECK (
    (scope_kind='FLEET' AND fleet_source_lifecycle_state IS NOT NULL
      AND fleet_source_cwd IS NOT NULL AND fleet_source_agent_env_json IS NOT NULL
      AND fleet_source_lifecycle_state IN ('NEW','WARM','COLD','EXPIRED'))
    OR (scope_kind='SESSION_LAZY' AND fleet_source_lifecycle_state IS NULL
      AND fleet_source_cwd IS NULL AND fleet_source_agent_env_json IS NULL)
  ),
  fleet_source_cwd TEXT COLLATE BINARY,
  fleet_source_agent_env_json TEXT COLLATE BINARY,
  required_selected_prepared_route_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state='PREPARED' AND batch_kind<>'FAILED_RECOVERY' THEN route_id END
  ) VIRTUAL,
  required_selected_draining_route_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN scope_kind='FLEET' AND state='DRAINING' THEN route_id END
  ) VIRTUAL,
  required_selected_active_route_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state='ACTIVE' THEN route_id END
  ) VIRTUAL,
  required_cleaned_retirement_state TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN scope_kind='FLEET' AND state='RETIRED' THEN 'CLEANED' END
  ) VIRTUAL,
  required_completed_cleanup_state TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state='FAILED' AND batch_kind<>'SESSION_ADMIN' THEN 'COMPLETED' END
  ) VIRTUAL,
  required_session_return_state TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN batch_kind='SESSION_ADMIN' AND state='FAILED' THEN 'RETURNED_SOURCE' END) VIRTUAL,
  required_published_batch_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state='ACTIVE' THEN batch_id END
  ) VIRTUAL,
  FOREIGN KEY (org_id, agent_id, session_id, required_selected_prepared_route_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id, prepared_route_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, required_selected_draining_route_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id, current_route_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, required_selected_active_route_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id, current_route_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (session_admin_startup_id,required_session_return_state) REFERENCES platform_session_route_startups(startup_id,state) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (route_id, required_cleaned_retirement_state)
    REFERENCES route_retirements(route_id, state)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (batch_id, required_completed_cleanup_state)
    REFERENCES prepared_route_startup_cleanup_operations(batch_id, state)
    DEFERRABLE INITIALLY DEFERRED,
  UNIQUE (org_id,agent_id,session_id,scope_kind,scope_id,scope_epoch,batch_kind,batch_id,batch_member_ordinal,route_id,generation,sandbox_instance_id,config_version,configuration_digest,resolved_bundle_digest,deployment_epoch,session_admin_startup_id),
  FOREIGN KEY (org_id,agent_id,session_id,scope_kind,scope_id,scope_epoch,batch_kind,batch_id,batch_member_ordinal,route_id,generation,sandbox_instance_id,config_version,configuration_digest,resolved_bundle_digest,deployment_epoch,session_admin_startup_id) REFERENCES platform_session_route_startups(org_id,agent_id,session_id,scope_kind,scope_id,scope_epoch,batch_kind,batch_id,batch_member_ordinal,route_id,generation,sandbox_instance_id,config_version,configuration_digest,resolved_bundle_digest,deployment_epoch,startup_id) DEFERRABLE INITIALLY DEFERRED,
  CHECK ((batch_kind IS 'SESSION_ADMIN' AND session_admin_startup_id IS NOT NULL AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NULL) OR (batch_kind IS NOT 'SESSION_ADMIN' AND session_admin_startup_id IS NULL)),
  UNIQUE (route_id, state),
  UNIQUE (org_id, agent_id, session_id, route_id),
  UNIQUE (org_id, agent_id, session_id, route_id, generation),
  UNIQUE (org_id, agent_id, session_id, generation),
  UNIQUE (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, session_lazy_startup_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, failed_recovery_operation_id),
  UNIQUE (sandbox_instance_id),
  UNIQUE (host_id, host_boot_id, endpoint_ref),
  UNIQUE (batch_id, batch_member_ordinal),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (scope_id, scope_kind)
    REFERENCES route_scopes(scope_id, scope_kind),
  FOREIGN KEY (scope_id, scope_kind, scope_epoch, batch_id)
    REFERENCES route_batches(scope_id, scope_kind, scope_epoch, batch_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (required_published_batch_id)
    REFERENCES route_batches(published_batch_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch)
    REFERENCES prepared_route_startups(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (binding_id, binding_digest, binding_publication_epoch, binding_member_ordinal)
    REFERENCES fleet_deployment_binding_members(binding_id, binding_digest, publication_epoch, member_ordinal),
  FOREIGN KEY (sandbox_profile_id, sandbox_profile_digest)
    REFERENCES platform_sandbox_profiles(sandbox_profile_id, sandbox_profile_digest),
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, session_lazy_startup_id)
    REFERENCES platform_session_lazy_startups(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, failed_recovery_operation_id)
    REFERENCES platform_session_lifecycle_recovery_operations(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, prepared_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, recovery_operation_id),
  CHECK (
    (scope_kind = 'FLEET' AND batch_kind = 'FLEET'
      AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NULL AND sandbox_profile_id IS NULL AND sandbox_profile_digest IS NULL
      AND binding_id IS NOT NULL AND binding_digest IS NOT NULL AND binding_publication_epoch IS NOT NULL AND binding_member_ordinal IS NOT NULL
      AND binding_member_ordinal = batch_member_ordinal)
    OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'SESSION_LAZY'
      AND session_lazy_startup_id IS NOT NULL AND failed_recovery_operation_id IS NULL AND batch_member_ordinal = 0
      AND sandbox_profile_id IS NOT NULL AND sandbox_profile_digest IS NOT NULL
      AND binding_id IS NULL AND binding_digest IS NULL AND binding_publication_epoch IS NULL AND binding_member_ordinal IS NULL)
    OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'SESSION_ADMIN'
      AND session_lazy_startup_id IS NULL AND session_admin_startup_id IS NOT NULL AND failed_recovery_operation_id IS NULL AND batch_member_ordinal = 0
      AND sandbox_profile_id IS NOT NULL AND sandbox_profile_digest IS NOT NULL
      AND binding_id IS NULL AND binding_digest IS NULL AND binding_publication_epoch IS NULL AND binding_member_ordinal IS NULL)
    OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'FAILED_RECOVERY'
      AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NOT NULL AND batch_member_ordinal = 0
      AND sandbox_profile_id IS NOT NULL AND sandbox_profile_digest IS NOT NULL
      AND binding_id IS NULL AND binding_digest IS NULL AND binding_publication_epoch IS NULL AND binding_member_ordinal IS NULL)
  )
) STRICT`),
  object("trigger", "route_generations_no_replace", "route_generations", `CREATE TRIGGER route_generations_no_replace
BEFORE INSERT ON route_generations
WHEN EXISTS (SELECT 1 FROM route_generations AS r WHERE r.rowid IS NEW.rowid
  OR r.route_id IS NEW.route_id OR r.sandbox_instance_id IS NEW.sandbox_instance_id
  OR (r.org_id IS NEW.org_id AND r.agent_id IS NEW.agent_id AND r.session_id IS NEW.session_id AND r.generation IS NEW.generation)
  OR (r.host_id IS NEW.host_id AND r.host_boot_id IS NEW.host_boot_id AND r.endpoint_ref IS NEW.endpoint_ref)
  OR (r.batch_id IS NEW.batch_id AND r.batch_member_ordinal IS NEW.batch_member_ordinal))
BEGIN SELECT RAISE(ABORT, 'route occupied identity cannot be replaced'); END`),
  object("trigger", "route_generations_storage_positive", "route_generations", `CREATE TRIGGER route_generations_storage_positive
AFTER INSERT ON route_generations
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'route private storage rowid must be positive'); END`),
  object("trigger", "route_generations_identity_immutable", "route_generations", `CREATE TRIGGER route_generations_identity_immutable
BEFORE UPDATE ON route_generations
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.scope_kind IS NOT OLD.scope_kind
  OR NEW.batch_kind IS NOT OLD.batch_kind
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.session_lazy_startup_id IS NOT OLD.session_lazy_startup_id
  OR NEW.failed_recovery_operation_id IS NOT OLD.failed_recovery_operation_id
  OR NEW.session_admin_startup_id IS NOT OLD.session_admin_startup_id
  OR NEW.binding_id IS NOT OLD.binding_id
  OR NEW.binding_digest IS NOT OLD.binding_digest
  OR NEW.binding_publication_epoch IS NOT OLD.binding_publication_epoch
  OR NEW.binding_member_ordinal IS NOT OLD.binding_member_ordinal
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.sandbox_profile_id IS NOT OLD.sandbox_profile_id
  OR NEW.sandbox_profile_digest IS NOT OLD.sandbox_profile_digest
  OR NEW.host_id IS NOT OLD.host_id
  OR NEW.host_boot_id IS NOT OLD.host_boot_id
  OR NEW.endpoint_ref IS NOT OLD.endpoint_ref
  OR NEW.activation_secret_hash IS NOT OLD.activation_secret_hash
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
BEGIN SELECT RAISE(ABORT, 'route identity and admission evidence are immutable'); END`),
  object("trigger", "route_generations_fleet_source_immutable", "route_generations", `CREATE TRIGGER route_generations_fleet_source_immutable
BEFORE UPDATE ON route_generations
WHEN NEW.fleet_source_lifecycle_state IS NOT OLD.fleet_source_lifecycle_state
  OR NEW.fleet_source_cwd IS NOT OLD.fleet_source_cwd
  OR NEW.fleet_source_agent_env_json IS NOT OLD.fleet_source_agent_env_json
BEGIN SELECT RAISE(ABORT, 'Fleet source lifecycle snapshot is immutable'); END`),
  object("trigger", "route_generations_retained", "route_generations", `CREATE TRIGGER route_generations_retained
BEFORE DELETE ON route_generations
BEGIN SELECT RAISE(ABORT, 'route generation is retained'); END`),
  object("trigger", "route_generations_birth_exact", "route_generations", `CREATE TRIGGER route_generations_birth_exact
BEFORE INSERT ON route_generations
WHEN NEW.state IS NOT 'PREPARED' OR NEW.published_at_ms IS NOT NULL OR NEW.retired_at_ms IS NOT NULL
  OR EXISTS (SELECT 1 FROM route_batches WHERE batch_id IS NEW.batch_id)
  OR NOT EXISTS (SELECT 1 FROM route_scopes AS s WHERE s.scope_id IS NEW.scope_id
    AND s.scope_kind IS NEW.scope_kind AND (
      (NEW.batch_kind IN ('SESSION_LAZY','SESSION_ADMIN') AND s.state IS 'IDLE' AND s.current_batch_id IS NULL
        AND s.epoch < 9223372036854775807 AND NEW.scope_epoch IS s.epoch + 1)
      OR (NEW.batch_kind IN ('FLEET', 'FAILED_RECOVERY') AND s.state IS 'PREPARING'
        AND s.epoch IS NEW.scope_epoch AND s.current_batch_id IS NEW.batch_id)
    )
    AND (NEW.scope_kind IS 'FLEET' OR (s.org_id IS NEW.org_id
      AND s.agent_id IS NEW.agent_id AND s.session_id IS NEW.session_id)))
BEGIN SELECT RAISE(ABORT, 'route birth requires unsealed prepared batch authority'); END`),
  object("trigger", "route_generations_current_allocation", "route_generations", `CREATE TRIGGER route_generations_current_allocation
BEFORE INSERT ON route_generations
WHEN NOT EXISTS (
  SELECT 1 FROM platform_session_execution AS p
  WHERE p.org_id IS NEW.org_id AND p.agent_id IS NEW.agent_id AND p.session_id IS NEW.session_id
    AND ((NEW.batch_kind<>'FAILED_RECOVERY' AND p.next_generation IS NEW.generation)
      OR (NEW.batch_kind='FAILED_RECOVERY' AND NEW.generation<9223372036854775807 AND p.next_generation=NEW.generation+1
        AND p.lifecycle_state='FAILED' AND p.admission_state='DRAINING' AND p.current_turn_id IS NULL
        AND p.prepared_route_id IS NULL AND p.current_route_id IS NULL
        AND EXISTS (SELECT 1 FROM platform_session_lifecycle_recovery_operations recovery
          WHERE recovery.org_id IS p.org_id AND recovery.agent_id IS p.agent_id AND recovery.session_id IS p.session_id
            AND recovery.recovery_operation_id IS NEW.failed_recovery_operation_id AND recovery.state='RUNNING'
            AND recovery.admin_operation_id IS p.current_admin_operation_id AND recovery.expected_failed_row_version IS p.row_version
            AND recovery.expected_previous_reconciliation_id IS p.last_lifecycle_reconciliation_id
            AND recovery.prepared_route_id IS NEW.route_id AND recovery.route_generation IS NEW.generation
            AND recovery.sandbox_instance_id IS NEW.sandbox_instance_id AND recovery.batch_id IS NEW.batch_id
            AND recovery.scope_id IS NEW.scope_id AND recovery.scope_epoch IS NEW.scope_epoch)))
)
BEGIN SELECT RAISE(ABORT, 'route birth requires the current Session generation allocation'); END`),
  object("trigger", "route_generations_fleet_source_exact", "route_generations", `CREATE TRIGGER route_generations_fleet_source_exact
BEFORE INSERT ON route_generations
WHEN NEW.scope_kind='FLEET' AND NOT EXISTS (
  SELECT 1 FROM platform_session_execution AS p
  WHERE p.org_id IS NEW.org_id AND p.agent_id IS NEW.agent_id AND p.session_id IS NEW.session_id
    AND p.lifecycle_state IS NEW.fleet_source_lifecycle_state
    AND p.cwd IS NEW.fleet_source_cwd AND p.agent_env_json IS NEW.fleet_source_agent_env_json
    AND p.prepared_route_id IS NULL AND p.current_route_id IS NULL
)
BEGIN SELECT RAISE(ABORT, 'Fleet route requires its exact retained source lifecycle'); END`),
  object("trigger", "route_generations_fleet_member_exact", "route_generations", `CREATE TRIGGER route_generations_fleet_member_exact
BEFORE INSERT ON route_generations
WHEN NEW.scope_kind IS 'FLEET' AND NOT EXISTS (
  SELECT 1 FROM fleet_deployment_binding_members AS m
  WHERE m.binding_id IS NEW.binding_id AND m.binding_digest IS NEW.binding_digest
    AND m.publication_epoch IS NEW.binding_publication_epoch AND m.member_ordinal IS NEW.binding_member_ordinal
    AND m.org_id IS NEW.org_id AND m.agent_id IS NEW.agent_id AND m.session_id IS NEW.session_id
    AND m.config_version IS NEW.config_version AND m.configuration_digest IS NEW.configuration_digest
    AND m.resolved_bundle_digest IS NEW.resolved_bundle_digest
)
BEGIN SELECT RAISE(ABORT, 'Fleet route requires the exact derived Session and C member'); END`),
  object("trigger", "route_generations_profile_exact", "route_generations", `CREATE TRIGGER route_generations_profile_exact
BEFORE INSERT ON route_generations
WHEN NEW.scope_kind IS 'SESSION_LAZY' AND NOT EXISTS (
  SELECT 1 FROM platform_authority_state AS a WHERE a.singleton = 1
    AND a.active_sandbox_profile_id IS NEW.sandbox_profile_id
    AND a.active_sandbox_profile_digest IS NEW.sandbox_profile_digest
)
BEGIN SELECT RAISE(ABORT, 'Session route requires the selected deployment profile'); END`),
  object("trigger", "route_generations_product_current", "route_generations", `CREATE TRIGGER route_generations_product_current
BEFORE INSERT ON route_generations
WHEN NOT EXISTS (
  SELECT 1 FROM platform_sessions AS s
  JOIN platform_agents AS agent ON agent.org_id IS s.org_id AND agent.agent_id IS s.agent_id
  JOIN platform_agent_config_versions AS configuration ON configuration.org_id IS agent.org_id
    AND configuration.agent_id IS agent.agent_id AND configuration.config_version IS agent.current_config_version
  JOIN platform_authority_state AS authority ON authority.singleton = 1
  WHERE s.org_id IS NEW.org_id AND s.agent_id IS NEW.agent_id AND s.session_id IS NEW.session_id
    AND s.status IS 'ACTIVE' AND agent.status IS 'ACTIVE'
    AND configuration.config_version IS NEW.config_version
    AND configuration.configuration_digest IS NEW.configuration_digest
    AND configuration.resolved_bundle_digest IS NEW.resolved_bundle_digest
    AND authority.deployment_epoch IS NEW.deployment_epoch
)
BEGIN SELECT RAISE(ABORT, 'route birth requires current product C and deployment'); END`),
  object("trigger", "route_generations_fleet_claim_current", "route_generations", `CREATE TRIGGER route_generations_fleet_claim_current
BEFORE INSERT ON route_generations
WHEN NEW.scope_kind IS 'FLEET' AND NOT ${currentFleetClaim("")}
BEGIN SELECT RAISE(ABORT, 'Fleet route requires a current claim for this batch'); END`),
  object("trigger", "route_generations_activation_startup", "route_generations", `CREATE TRIGGER route_generations_activation_startup
BEFORE UPDATE ON route_generations
WHEN NEW.state IS 'ACTIVE' AND NOT EXISTS (
  SELECT 1 FROM platform_session_route_retirement_recoveries q
  JOIN platform_session_route_retirements r ON r.retirement_id IS q.retirement_id AND r.selected_recovery_id IS q.recovery_operation_id
  JOIN platform_session_execution p ON p.org_id IS r.org_id AND p.agent_id IS r.agent_id AND p.session_id IS r.session_id
  JOIN mutations m ON m.turn_id IS q.admin_operation_id
  JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS m.admission_deployment_epoch
  JOIN route_batches batch ON batch.batch_id IS r.batch_id JOIN route_scopes scope ON scope.scope_id IS r.scope_id
  WHERE OLD.scope_kind='SESSION_LAZY' AND OLD.state='DRAINING' AND r.route_id IS OLD.route_id AND r.generation IS OLD.generation
    AND r.state='RECOVERING' AND q.state='OBSERVED' AND q.outcome='HOT' AND r.removed_container_id IS NULL
    AND NEW.published_at_ms IS OLD.published_at_ms AND NEW.retired_at_ms IS NULL
    AND p.lifecycle_state='HOT' AND p.current_route_id IS OLD.route_id AND p.current_generation IS OLD.generation
    AND p.current_turn_id IS NULL AND p.prepared_route_id IS NULL AND p.current_admin_operation_id IS q.admin_operation_id AND p.admission_state='DRAINING'
    AND p.row_version IS q.source_row_version+CASE WHEN q.source_lifecycle_state='HOT' THEN 0 ELSE 1 END
    AND p.workspace_version IS q.source_workspace_version AND p.workspace_manifest_id IS q.source_workspace_manifest_id
    AND p.transcript_version IS r.base_transcript_version AND p.committed_transcript_head IS r.base_transcript_head
    AND p.cwd IS r.source_cwd AND p.agent_env_json IS r.source_agent_env_json
    AND m.kind='ADMIN' AND m.purpose='ROUTE_RETIRE' AND m.status='RUNNING' AND m.phase='EXCLUSIVE' AND m.scope_claim_id IS NULL
    AND m.admission_deployment_epoch IS q.creator_deployment_epoch
    AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
    AND batch.state IN ('ACTIVE','DRAINING') AND batch.declared_member_count=1
    AND scope.state IN ('ACTIVE','DRAINING') AND scope.epoch IS r.scope_epoch AND scope.current_batch_id IS r.batch_id
) AND (
  OLD.state IS NOT 'PREPARED' OR NEW.retired_at_ms IS NOT NULL
  OR NEW.published_at_ms IS NOT CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
  OR NOT EXISTS (
    SELECT 1 FROM prepared_route_startups AS startup
    JOIN route_batches AS b ON b.batch_id IS startup.batch_id
    JOIN route_scopes AS scope ON scope.scope_id IS b.scope_id
    JOIN platform_session_execution AS p ON p.org_id IS startup.org_id
      AND p.agent_id IS startup.agent_id AND p.session_id IS startup.session_id
    JOIN platform_authority_state AS a ON a.singleton = 1
    JOIN platform_agents AS agent ON agent.org_id IS p.org_id AND agent.agent_id IS p.agent_id
    JOIN platform_sessions AS session ON session.org_id IS p.org_id AND session.agent_id IS p.agent_id AND session.session_id IS p.session_id
    WHERE startup.route_id IS NEW.route_id AND startup.phase IS 'HEALTHY'
      AND startup.health_deadline_at_ms >= CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
      AND b.state IS 'PREPARED' AND b.prepare_expires_at_ms >= CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
      AND scope.state IS 'PREPARING' AND scope.current_batch_id IS b.batch_id AND scope.epoch IS b.scope_epoch
      AND p.lifecycle_state IS 'RESTORING' AND p.prepared_route_id IS NEW.route_id
      AND a.deployment_epoch IS NEW.deployment_epoch
      AND agent.status IS 'ACTIVE' AND session.status IS 'ACTIVE' AND agent.current_config_version IS NEW.config_version
  )
  OR (NEW.scope_kind IS 'FLEET' AND NOT ${currentFleetClaim("")})
)
BEGIN SELECT RAISE(ABORT, 'route activation requires its current healthy startup and prepared Session'); END`),
]);

export const SESSION_ROUTE_V12_SCHEMA_OBJECTS: readonly SessionRouteSchemaObjectV12[] =
  Object.freeze([...SCOPE_OBJECTS, ...BATCH_OBJECTS, ...GENERATION_OBJECTS]);
export const SESSION_ROUTE_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-route-v12",
  install(sql: PublicationMutationSql): void {
    for (const object of SESSION_ROUTE_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});
