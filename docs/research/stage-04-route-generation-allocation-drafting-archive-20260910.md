# Stage-4 current Session generation allocation drafting archive

**Status:** `[V] ISOLATED PHYSICAL DRAFT / [U] COMPLETE ANNEX AND IMPLEMENTATION REMAIN`

## Authority and exact change

`[V]` Decisions #60/#62 authorize this ordinary isolated physical-parent correction. Generation belongs to
the control-plane Session, not a placement caller or sandbox. `docs/specs/route-turn-authority.md:849`
requires a monotonic non-reused Session allocator and explicitly permits gaps; `:857` requires authority
allocation of route, generation and instance together in the INTENDED transaction.

`[V]` One new reject-only BEFORE INSERT guard, `route_generations_current_allocation`, requires a row for
the exact org/Agent/Session whose `next_generation IS NEW.generation`. It applies to all route branches,
does not advance the counter and changes no table, key or API. The existing immediate prepared-route FK
requires route birth before the PSE prepared-pointer/CAS step; the positive schedule then advances the
counter and sets the pointer together. Safe skipped values are never retroactively assigned to a route.

`[R]` Before this guard, a route could use generation 2 while its Session counter was 1, or use generation 1
after the counter had advanced to 5. Both statements were admitted on both actual engines, yielding four
intended missing-exception failures with 62 passing controls. Exact source/test preimages are retained in
the RED JSON. These statement-level failures are not claimed as full previous graph COMMITs.

`[V]` The safe-gap positive advances the real PSE counter from 1 to 5 with its required row-version/time CAS,
then inserts generation 5, advances the counter to 6 with the prepared pointer, and commits the whole real
Fleet graph with matching generation-5 startup. It checks the retained generation and counter explicitly.
No existing PSE trigger, row-version requirement, immutable Registry parent or allocator rule is weakened.

`[V]` First-UP graph tests pass 66/66 across node:sqlite and better-sqlite3. The complete fourteen-file
combined suite passes 335/335 with zero skips/todos; strict typecheck passes. Full discovery reports
499 explicit objects / 76 tables, zero FK/key gaps, zero inventory DML and 228 compiled programs per driver.
The preceding seven startup/activation guards and their 329-case evidence are preserved separately in
`stage-04-startup-activation-drafting-archive-20260910.md`.

## Limits and concrete continuation

`[U]` This is an allocation birth predicate, not complete counter-consumption or reverse-current-pointer
closure at arbitrary COMMIT boundaries. Per-Session uniqueness/retention remain required. Multi-member,
Session-local and ROTATE real schedules, lifecycle/terminal/purpose/reconciliation guards, actual capture
schedules and B1/B2/B3/carrier/manifest/benchmark closure still precede the complete-annex single Opus review.
Stage-4 repository runtime remains unapplied; no Stage-4 receipt or Stage-5 handoff is warranted. Stage-6
prerequisites and Stage-8/9 operational ownership remain unchanged. No new Boss input is required.

## Adversarial review

- `[V]` Nonexistence of an old route does not authorize reusing its skipped number: current counter equality
  rejects that case independently of the Session-generation unique key.
- `[V]` A caller cannot select a larger future generation merely because it is unique: test generation 2
  against the genuine generation-1 allocator before any route row exists.
- `[V]` A strict consecutive-allocation rule would reject valid failure gaps: the actual 1 -> 5 -> 6 control
  remains green and no standalone +1 restriction is added.
- `[V]` Route-before-PSE order preserves the accepted immediate prepared-route FK; no deferred-FK shortcut
  or additional row-changing trigger is introduced.
- `[U]` Birth equality alone does not prove all later publication/retirement paths or arbitrary partial-COMMIT
  rejection. Those remain explicit coupled-annex work, not inferred from this passing subset.

## Exact evidence and complete literal postimages

- `[V]` `docs/research/stage-04-route-generation-allocation-drafting-red-20260910.json`: SHA-256 `fb351030a01c86b2c544a3d58370dba134b9899f5454df6ae58d2892d6eb92b6`, 82673 bytes.
- `[V]` `docs/research/stage-04-route-generation-allocation-final-drafting-evidence-20260910.json`: SHA-256 `dcffb2a1ffe3202abe596d01ebfc8dcd934831fd1c8b7801a86de1e8ebfd30ac`, 165338 bytes.

### src/platform/session-route-v12-schema.ts

`[V]` SHA-256 `c9c1dc75692f204a1cc48517c2facdd049ff7adf32d60a68d43ee11763fe77b6`; 615 LF / 45210 bytes.

```typescript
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
  batch_kind TEXT COLLATE BINARY NOT NULL CHECK (batch_kind IN ('FLEET', 'SESSION_LAZY', 'FAILED_RECOVERY')),
  declared_member_count INTEGER NOT NULL CHECK (declared_member_count > 0),
  org_id TEXT COLLATE BINARY,
  agent_id TEXT COLLATE BINARY,
  session_id TEXT COLLATE BINARY,
  session_lazy_startup_id TEXT COLLATE BINARY,
  failed_recovery_operation_id TEXT COLLATE BINARY,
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
  UNIQUE (scope_id, scope_epoch),
  UNIQUE (scope_id, scope_kind, scope_epoch, batch_id),
  UNIQUE (org_id, agent_id, session_id, batch_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, session_lazy_startup_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, declared_member_count, failed_recovery_operation_id),
  UNIQUE (batch_id, scope_id, scope_claim_id, scope_claim_epoch, scope_claim_kind, scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind),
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
        (NEW.batch_kind IS 'SESSION_LAZY' AND s.state IS 'IDLE' AND s.current_batch_id IS NULL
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
WHEN NEW.state IS 'ACTIVE' AND (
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
  object("trigger", "route_generations_retained", "route_generations", `CREATE TRIGGER route_generations_retained
BEFORE DELETE ON route_generations
BEGIN SELECT RAISE(ABORT, 'route generation is retained'); END`),
  object("trigger", "route_generations_birth_exact", "route_generations", `CREATE TRIGGER route_generations_birth_exact
BEFORE INSERT ON route_generations
WHEN NEW.state IS NOT 'PREPARED' OR NEW.published_at_ms IS NOT NULL OR NEW.retired_at_ms IS NOT NULL
  OR EXISTS (SELECT 1 FROM route_batches WHERE batch_id IS NEW.batch_id)
  OR NOT EXISTS (SELECT 1 FROM route_scopes AS s WHERE s.scope_id IS NEW.scope_id
    AND s.scope_kind IS NEW.scope_kind AND (
      (NEW.batch_kind IS 'SESSION_LAZY' AND s.state IS 'IDLE' AND s.current_batch_id IS NULL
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
    AND p.next_generation IS NEW.generation
)
BEGIN SELECT RAISE(ABORT, 'route birth requires the current Session generation allocation'); END`),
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
WHEN NEW.state IS 'ACTIVE' AND (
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
```

### src/platform/session-fleet-up-v12-first-graph.test.ts

`[V]` SHA-256 `b8d31c8f855c9ef09082ae3e845dafc4bf9bf8edd86ecadb50dd574aa2cb7b5e`; 211 LF / 21082 bytes.

```typescript
/** Real first Fleet UP graph only; no Docker effect, lifecycle API or completed publisher credit. */
import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite from "better-sqlite3";
import { setTimeout as pause } from "node:timers/promises";
import { createRealSessionGraphV12 } from "./session-authority-v12-real-session-test-support.ts";
import { createCanonicalBindingV4, deploymentBindingV4ProductSetDigest, type DeploymentBindingV4ProductMember } from "../deployment-binding-v4.ts";
import { createALocalDatabasePublicationPort } from "../deployment-binding-v4-authority.ts";

type Row = Record<string, string | number | bigint | Uint8Array | null>;
const NOW = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const uuid = (c: string) => c.repeat(8)+"-"+c.repeat(4)+"-4"+c.repeat(3)+"-8"+c.repeat(3)+"-"+c.repeat(12);
const scope = "f".repeat(32), claimId = uuid("a"), batchId = uuid("c"), routeId = uuid("d"), instanceId = uuid("e");

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  for (const variant of ["complete", "missing-startup", "wrong-startup-ordinal",
    "generation-ahead", "generation-skipped-reuse", "safe-generation-gap",
    "wrong-deployment", "stale-config", "missing-claim", "wrong-up-child", "expired-before-route", "expired-before-batch",
    "activation-complete", "route-early-active", "batch-early-active", "scope-early-active", "startup-early-active",
    "activation-fault-after-route", "activation-fault-after-session", "activation-fault-after-startup",
    "activation-fault-after-batch", "activation-fault-after-scope", "activation-fault-after-claim-release",
    "allocation-forged-time", "allocation-forged-deadline", "health-after-deadline", "startup-wrong-image", "startup-wrong-workspace",
    "fault-after-claim", "fault-after-ref", "fault-after-route", "fault-after-batch", "fault-after-startup"] as const) test(driver+": first UP graph "+variant, async t => {
    const h=await createRealSessionGraphV12(t,driver,variant==="stale-config"?2:1),{db,all,insert,S,c,image}=h;
    try {
      const C=variant==="stale-config"?all("SELECT config_version,configuration_digest,resolved_bundle_digest FROM platform_agent_config_versions WHERE org_id=? AND agent_id=? AND config_version=1",[S.org_id,S.agent_id])[0]!:h.C;
      if(variant==="stale-config"){
        assert.equal(Number(C.config_version),1);assert.equal(Number(h.C.config_version),2);
        assert.notEqual(C.configuration_digest,h.C.configuration_digest);
        assert.equal(all("SELECT * FROM platform_agent_config_versions WHERE org_id=? AND agent_id=?",[S.org_id,S.agent_id]).length,2);
      }
      const members: readonly DeploymentBindingV4ProductMember[]=[{...S,agent_key:"agent-a",session_key:"session-0",slot_id:"slot-0",slot_ordinal:0,assets:[],config_version:Number(C.config_version),configuration_digest:`sha256:${C.configuration_digest}`,resolved_bundle_digest:`sha256:${C.resolved_bundle_digest}`,daemon_port:4100,web_port:5100}];
      const binding=createCanonicalBindingV4({configured_image_reference:image,daemon_container_port:9090,document_version:4,fleet_owner:scope,full_image_identity:`sha256:${"a".repeat(64)}`,immutable_product_set_digest:deploymentBindingV4ProductSetDigest(members),product_members:members,scope_id:scope});
      const port=createALocalDatabasePublicationPort({exec(sql){db.exec(sql);},close(){db.close();},prepare(sql){const q=db.prepare(sql);return{run(...values){return q.run(...values);},get(...values){return q.get(...values) as Record<string,unknown>|undefined;},all(...values){return q.all(...values) as Record<string,unknown>[];}};}});
      const publication=port.beginBindingPublication({binding,expectedPointer:{bindingId:null,bindingDigest:null,publicationEpoch:null},attribution:{servicePrincipalId:c.servicePrincipalId,traceId:"fleet-graph",reason:"real-parent-test"}});
      assert.equal(publication.outcome,"PUBLISHED");assert.equal(publication.activePointer.publicationEpoch,1);
      assert.deepEqual(port.readCompleteBinding(binding.bindingId).envelopeBytes,binding.envelopeBytes);
      insert("route_scopes",{scope_id:scope,scope_kind:"FLEET",org_id:null,agent_id:null,session_id:null,epoch:0,state:"IDLE",current_batch_id:null,next_command_claim_epoch:1,created_at_ms:0,updated_at_ms:0});
      const before=all("SELECT * FROM platform_session_execution");
      const scopesBefore=all("SELECT * FROM route_scopes ORDER BY scope_id"),authorityBefore=all("SELECT * FROM platform_authority_state");
      const injected=new Error("injected first-graph failure");
      function checkpoint(point:string){if(variant===point)throw injected;}
      function rollbackAndCheck(){
        db.exec("ROLLBACK");assert.deepEqual(all("SELECT * FROM platform_session_execution"),before);
        assert.deepEqual(all("SELECT * FROM route_scopes ORDER BY scope_id"),scopesBefore);
        assert.deepEqual(all("SELECT * FROM platform_authority_state"),authorityBefore);
        for(const table of ["fleet_scope_command_claim","fleet_scope_lifecycle_child_ref","route_generations","route_batches","prepared_route_startups"])
          assert.deepEqual(all("SELECT * FROM "+table),[],table+" rollback");
        assert.deepEqual(all("PRAGMA foreign_key_check"),[]);
      }
      try {
      db.exec("BEGIN IMMEDIATE");
      const generation=variant==="safe-generation-gap"?5:1;
      if(variant==="safe-generation-gap"||variant==="generation-skipped-reuse")
        db.prepare("UPDATE platform_session_execution SET next_generation=5,row_version=row_version+1,updated_at_ms=max(updated_at_ms,"+NOW+") WHERE org_id=? AND agent_id=? AND session_id=?").run(S.org_id,S.agent_id,S.session_id);
      db.prepare("UPDATE route_scopes SET next_command_claim_epoch=2 WHERE scope_id=?").run(scope);
      const claim:Row={claim_id:claimId,scope_id:scope,claim_epoch:1,kind:"UP",claim_shape:"UP_FROM_IDLE",command_id:uuid("b"),immutable_request_digest:"c".repeat(64),accepted_scope_state:"IDLE",accepted_scope_epoch:0,accepted_batch_id:null,no_lifecycle_child_mode:null,initial_child_ordinal:1,initial_child_kind:"STARTUP_BATCH",initial_child_authority_id:batchId,created_deployment_epoch:1,owner_epoch:1,owner_deployment_epoch:1,close_turn_admission:1,close_non_lifecycle_admin_admission:1,lease_owner_id:"owner",lease_verifier:Buffer.alloc(32,1),lease_deadline_at_ms:0,state:"RUNNING",release_reason:null,created_at_ms:0,released_at_ms:null};
      const columns=Object.keys(claim),clockColumns=["created_at_ms","lease_deadline_at_ms"];
      if(variant==="wrong-up-child")claim.initial_child_authority_id=uuid("9");
      if(variant!=="missing-claim")db.prepare("INSERT INTO fleet_scope_command_claim ("+columns.join(",")+") VALUES ("+columns.map(k=>k==="created_at_ms"?NOW:k==="lease_deadline_at_ms"?NOW+(variant.startsWith("expired-")?"+500":"+60000"):"?").join(",")+")").run(...columns.filter(k=>!clockColumns.includes(k)).map(k=>claim[k]!));
      const time=all("SELECT "+NOW+" AS now")[0]!.now!;
      assert.ok(typeof time === "bigint");
      async function expireClaim(){
        const deadline=all("SELECT lease_deadline_at_ms FROM fleet_scope_command_claim")[0]!.lease_deadline_at_ms!;
        assert.ok(typeof deadline==="bigint");
        for(let i=0;i<200;i++){
          if((all("SELECT "+NOW+" AS now")[0]!.now as bigint)>=deadline)return;
          await pause(5);
        }
        assert.fail("database clock did not reach the claim deadline");
      }
      checkpoint("fault-after-claim");
      db.prepare("UPDATE route_scopes SET epoch=1,state='PREPARING',current_batch_id=?,updated_at_ms="+NOW+" WHERE scope_id=? AND state='IDLE' AND epoch=0").run(batchId,scope);
      if(variant!=="missing-claim")insert("fleet_scope_lifecycle_child_ref",{scope_claim_id:claimId,scope_claim_epoch:1,scope_id:scope,scope_claim_kind:"UP",scope_claim_shape:"UP_FROM_IDLE",child_ordinal:1,child_kind:"STARTUP_BATCH",child_authority_id:batchId,rotate_operation_id:null,batch_id:batchId,drain_id:null,created_at_ms:time});
      checkpoint("fault-after-ref");
      const route:Row={...S,...C,route_id:routeId,generation:1,sandbox_instance_id:instanceId,scope_kind:"FLEET",batch_kind:"FLEET",scope_id:scope,scope_epoch:1,batch_id:batchId,batch_member_ordinal:0,session_lazy_startup_id:null,failed_recovery_operation_id:null,binding_id:binding.bindingId,binding_digest:binding.bindingDigest,binding_publication_epoch:1,binding_member_ordinal:0,deployment_epoch:1,sandbox_profile_id:null,sandbox_profile_digest:null,host_id:"test-host",host_boot_id:"test-boot",endpoint_ref:"test-endpoint",activation_secret_hash:Buffer.alloc(32,2),state:"PREPARED",created_at_ms:time,published_at_ms:null,retired_at_ms:null};
      route.generation=variant==="generation-ahead"?2:generation;
      if(variant==="generation-ahead"||variant==="generation-skipped-reuse"){
        assert.throws(()=>insert("route_generations",route),/route birth requires the current Session generation allocation/u);
        rollbackAndCheck();return;
      }
      if(variant==="wrong-deployment")route.deployment_epoch=2;
      if(variant==="expired-before-route")await expireClaim();
      if(["wrong-deployment","stale-config","missing-claim","wrong-up-child","expired-before-route"].includes(variant)){
        assert.throws(()=>insert("route_generations",route),
          variant==="wrong-deployment"||variant==="stale-config"?/route birth requires current product C and deployment/u:/Fleet route requires a current claim for this batch/u);
        rollbackAndCheck();return;
      }
      insert("route_generations",route);
      db.prepare("UPDATE platform_session_execution SET lifecycle_state='RESTORING',prepared_route_id=?,next_generation=?,row_version=row_version+1,updated_at_ms=max(updated_at_ms,"+NOW+") WHERE org_id=? AND agent_id=? AND session_id=?").run(routeId,generation+1,S.org_id,S.agent_id,S.session_id);
      checkpoint("fault-after-route");
      const batch:Row={batch_id:batchId,scope_id:scope,scope_kind:"FLEET",scope_epoch:1,batch_kind:"FLEET",declared_member_count:1,org_id:null,agent_id:null,session_id:null,session_lazy_startup_id:null,failed_recovery_operation_id:null,binding_id:binding.bindingId,binding_digest:binding.bindingDigest,binding_publication_epoch:1,batch_secret_hash:Buffer.alloc(32,3),state:"PREPARED",prepare_expires_at_ms:BigInt(time)+60000n,route_ttl_ms:60000,created_at_ms:time,activated_at_ms:null,scope_claim_id:claimId,scope_claim_epoch:1,scope_claim_kind:"UP",scope_claim_shape:"UP_FROM_IDLE",scope_claim_child_ordinal:1,scope_claim_child_kind:"STARTUP_BATCH"};
      if(variant==="expired-before-batch"){
        await expireClaim();
        assert.throws(()=>insert("route_batches",batch),/Fleet batch requires a current exact claim/u);
        rollbackAndCheck();return;
      }
      insert("route_batches",batch);
      checkpoint("fault-after-batch");
      const startup:Row={...S,...C,route_id:routeId,scope_kind:"FLEET",batch_kind:"FLEET",scope_id:scope,scope_epoch:1,batch_id:batchId,batch_member_ordinal:0,session_lazy_startup_id:null,failed_recovery_operation_id:null,generation:1,sandbox_instance_id:instanceId,deployment_epoch:1,phase:"INTENDED",bootstrap_mount_source:"/test/bootstrap/"+routeId,bootstrap_mount_destination:"/rig-token",bootstrap_mount_rw:1,skills_mount_source:"/test/skills",skills_mount_destination:"/skills-src",skills_mount_rw:0,workspace_mount_source:"/test/workspace/"+routeId,workspace_mount_destination:"/sessions/one",workspace_mount_rw:1,workspace_manifest_id:null,workspace_revision:0,container_name:"test-"+routeId,container_id:null,image_digest:"a".repeat(64),sandbox_profile_id:null,sandbox_profile_digest:null,label_set_digest:"1".repeat(64),label_set_json:"{}",mount_set_digest:"2".repeat(64),host_ip:"127.0.0.1",host_port:4100,guest_port:9090,transport:"tcp://127.0.0.1:4100",health_policy_ttl_ms:60000,immutable_input_digest:"3".repeat(64),created_at_ms:time,updated_at_ms:time};
      startup.generation=generation;
      if(variant==="wrong-startup-ordinal") {
        startup.batch_member_ordinal=1;
        assert.throws(()=>insert("prepared_route_startups",startup),/FOREIGN KEY constraint failed/u,"startup must match its route ordinal");
        rollbackAndCheck();return;
      }
      if(variant==="health-after-deadline")startup.health_policy_ttl_ms=500;
      if(variant==="startup-wrong-image"||variant==="startup-wrong-workspace"){
        if(variant==="startup-wrong-image")startup.image_digest="b".repeat(64);
        else startup.workspace_manifest_id=uuid("1");
        assert.throws(()=>insert("prepared_route_startups",startup),/startup birth source is not current and exact/u);
        rollbackAndCheck();return;
      }
      if(variant!=="missing-startup")insert("prepared_route_startups",startup);
      checkpoint("fault-after-startup");
      if(variant==="missing-startup") {
        assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u,"UP must not commit without its complete initial INTENDED member set");
        rollbackAndCheck();
      } else {
        assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
        assert.equal(all("SELECT * FROM prepared_route_startups WHERE phase='INTENDED'").length,1);
        assert.equal(all("SELECT * FROM fleet_scope_command_claim WHERE state='RUNNING'").length,1);
        assert.equal(all("SELECT * FROM route_batches WHERE state='PREPARED'").length,1);
        assert.equal(all("SELECT * FROM route_generations WHERE state='PREPARED'").length,1);
        if(variant==="safe-generation-gap"){
          assert.equal(all("SELECT generation FROM route_generations")[0]!.generation,5n);
          assert.equal(all("SELECT next_generation FROM platform_session_execution")[0]!.next_generation,6n);
        }
        assert.deepEqual(all("SELECT current_route_id,current_generation FROM platform_session_execution").map(row=>({...row})),[{current_route_id:null,current_generation:null}]);
        if(variant.startsWith("activation-")||["route-early-active","batch-early-active","scope-early-active","startup-early-active","allocation-forged-time","allocation-forged-deadline","health-after-deadline"].includes(variant)){
          const tables=["route_scopes","route_batches","route_generations","prepared_route_startups","platform_session_execution","fleet_scope_command_claim"];
          const snapshot=()=>tables.map(table=>all("SELECT * FROM "+table));
          const beforeProgress=snapshot();
          db.exec("BEGIN IMMEDIATE");
          const routeActive=()=>db.prepare("UPDATE route_generations SET state='ACTIVE',published_at_ms="+NOW+" WHERE route_id=?").run(routeId);
          const batchActive=()=>db.prepare("UPDATE route_batches SET state='ACTIVE',activated_at_ms="+NOW+" WHERE batch_id=?").run(batchId);
          const scopeActive=()=>db.prepare("UPDATE route_scopes SET state='ACTIVE',updated_at_ms="+NOW+" WHERE scope_id=?").run(scope);
          if(["route-early-active","batch-early-active","scope-early-active"].includes(variant)){
            assert.throws(variant==="route-early-active"?routeActive:variant==="batch-early-active"?batchActive:scopeActive,
              /activation requires/u);
            db.exec("ROLLBACK");assert.deepEqual(snapshot(),beforeProgress);return;
          }
          const observed=variant==="allocation-forged-time"?"0":NOW;
          const deadline=variant==="allocation-forged-deadline"?NOW+"+120000":
            "min((SELECT prepare_expires_at_ms FROM route_batches WHERE batch_id=prepared_route_startups.batch_id),"+observed+"+health_policy_ttl_ms)";
          const allocate=()=>db.prepare("UPDATE prepared_route_startups SET phase='ALLOCATED',container_id=?,allocation_observed_at_ms="+observed+",allocation_running=0,allocation_paused=0,allocation_binding_digest=?,health_deadline_at_ms="+deadline+",updated_at_ms="+NOW+" WHERE route_id=?").run("f".repeat(64),"a".repeat(64),routeId);
          if(variant.startsWith("allocation-forged")){
            assert.throws(allocate,/allocation requires the database clock and bounded deadline/u);
            db.exec("ROLLBACK");assert.deepEqual(snapshot(),beforeProgress);return;
          }
          allocate();db.exec("COMMIT");
          if(variant==="health-after-deadline"){
            const healthDeadline=all("SELECT health_deadline_at_ms FROM prepared_route_startups")[0]!.health_deadline_at_ms as bigint;
            let expired=false;
            for(let i=0;i<200;i++){
              if((all("SELECT "+NOW+" AS now")[0]!.now as bigint)>healthDeadline){expired=true;break;}
              await pause(5);
            }
            assert.ok(expired,"authority database time must pass the Health deadline");
          }
          const healthSnapshot=snapshot();db.exec("BEGIN IMMEDIATE");
          const healthTime=variant==="health-after-deadline"?"health_deadline_at_ms":NOW;
          const health=()=>db.prepare("UPDATE prepared_route_startups SET phase='HEALTHY',health_observed_at_ms="+healthTime+",health_binding_digest=?,health_authenticated=1,health_observation_json=?,health_observation_digest=?,health_running=1,health_paused=0,updated_at_ms="+NOW+" WHERE route_id=?").run("b".repeat(64),"{}","c".repeat(64),routeId);
          if(variant==="health-after-deadline"){
            assert.throws(health,/Health recording must precede its durable deadline/u);
            db.exec("ROLLBACK");assert.deepEqual(snapshot(),healthSnapshot);return;
          }
          health();db.exec("COMMIT");
          const healthySnapshot=snapshot();db.exec("BEGIN IMMEDIATE");
          const startupActive=()=>db.prepare("UPDATE prepared_route_startups SET phase='ACTIVE',updated_at_ms="+NOW+" WHERE route_id=?").run(routeId);
          if(variant==="startup-early-active"){
            assert.throws(startupActive,/startup activation requires its active route and Session pointer/u);
            db.exec("ROLLBACK");assert.deepEqual(snapshot(),healthySnapshot);return;
          }
          const activationFault=new Error("injected activation failure");
          function activationCheckpoint(point:string){if(variant===point)throw activationFault;}
          try {
          routeActive();activationCheckpoint("activation-fault-after-route");
          db.prepare("UPDATE platform_session_execution SET lifecycle_state='HOT',prepared_route_id=NULL,current_route_id=?,current_generation=1,row_version=row_version+1,updated_at_ms=max(updated_at_ms,"+NOW+") WHERE org_id=? AND agent_id=? AND session_id=?").run(routeId,S.org_id,S.agent_id,S.session_id);
          activationCheckpoint("activation-fault-after-session");
          startupActive();activationCheckpoint("activation-fault-after-startup");
          batchActive();activationCheckpoint("activation-fault-after-batch");
          scopeActive();activationCheckpoint("activation-fault-after-scope");
          db.prepare("UPDATE fleet_scope_command_claim SET state='RELEASED',release_reason='CHILD_TERMINAL',released_at_ms="+NOW+" WHERE claim_id=? AND state='RUNNING'").run(claimId);
          activationCheckpoint("activation-fault-after-claim-release");
          assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
          } catch(error) {
            if(error!==activationFault)throw error;
            db.exec("ROLLBACK");assert.deepEqual(snapshot(),healthySnapshot);
            assert.deepEqual(all("PRAGMA foreign_key_check"),[]);return;
          }
          assert.equal(all("SELECT * FROM route_scopes WHERE scope_id=? AND state='ACTIVE'",[scope]).length,1);
          assert.equal(all("SELECT * FROM route_batches WHERE state='ACTIVE'").length,1);
          assert.equal(all("SELECT * FROM route_generations WHERE state='ACTIVE'").length,1);
          assert.equal(all("SELECT * FROM prepared_route_startups WHERE phase='ACTIVE'").length,1);
          assert.equal(all("SELECT * FROM platform_session_execution WHERE lifecycle_state='HOT' AND current_route_id=?",[routeId]).length,1);
          assert.equal(all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=? AND state='RELEASED' AND release_reason='CHILD_TERMINAL'",[claimId]).length,1);
          return;
        }
        const reopened=driver==="node:sqlite"?new DatabaseSync(h.databasePath,{readOnly:true}):new BetterSqlite(h.databasePath,{readonly:true,fileMustExist:true});
        try {
          assert.deepEqual(reopened.prepare("PRAGMA foreign_key_check").all(),[]);
          assert.equal((reopened.prepare("SELECT count(*) AS n FROM route_generations AS r JOIN prepared_route_startups AS s USING(route_id) WHERE r.state='PREPARED' AND s.phase='INTENDED'").get() as {n:number}).n,1);
          assert.equal((reopened.prepare("SELECT count(*) AS n FROM fleet_scope_lifecycle_child_ref").get() as {n:number}).n,1);
        } finally {reopened.close();}
      }
      } catch(error) {if(error!==injected)throw error;rollbackAndCheck();}
    } finally { if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close(); }
  });
}
```
