# Stage-4 startup source, clock and activation-prerequisite drafting archive

**Status:** `[V] ISOLATED PHYSICAL DRAFT / [U] COMPLETE ANNEX AND IMPLEMENTATION REMAIN`

## Authority and scope

`[V]` Decisions #60/#62 authorize isolated physical-parent closure. The control plane owns Session route,
Workspace source, current deployment and Fleet claim authority; a sandbox observation or caller timestamp
cannot create it. The three full postimages below exist only under
`/tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime/`.
Repository Stage-4 runtime remains unapplied. No operational API, Docker effect, provider, opener,
publisher, compatibility or new data-changing trigger is added.

`[V]` `docs/specs/route-turn-authority.md:2373`, `:2436`, `:2453` and `:7579` require the exact nullable
Workspace pair, binding/profile-selected image, database allocation time, bounded durable Health deadline
and complete-batch activation. Seven reject-only guards add the following physical prerequisites:

- `prepared_route_startups_birth_source`: exact current Workspace version/nullable manifest, PREPARED route
  and batch, current deployment, and the exact Fleet binding image or active Session-local profile image.
- `prepared_route_startups_allocation_clock`: database allocation time, exact monotonic update time,
  `min(batch expiry, allocation time + policy TTL)` and a strictly positive Health window.
- `prepared_route_startups_health_clock`: reject late recording, future observation time and forged update
  time. An honest earlier observation need not equal its later recording time; both must meet the deadline.
- `route_generations_activation_startup`: current HEALTHY startup, unexpired batch and Health window,
  PREPARING current scope, RESTORING prepared Session, current product/configuration/deployment and current
  Fleet claim where applicable, before the route becomes ACTIVE.
- `prepared_route_startups_active_route`: route ACTIVE and the exact HOT Session current pointer, while
  the same batch/scope remain prepared and the Health/batch windows remain open.
- `route_batches_activation_members`: complete declared member count; every member route/startup ACTIVE
  with its exact HOT Session pointer; current scope/claim and database activation time before expiry.
- `route_scopes_activation_batch`: the exact current batch must already be ACTIVE in the same epoch.

`[V]` The test transaction order is route ACTIVE -> Session HOT/current pointer -> startup ACTIVE -> batch
ACTIVE -> scope ACTIVE -> release UP claim with CHILD_TERMINAL -> COMMIT. This is private structural SQL
evidence, not a new Stage-9 operation or a production authorization handle.

## Tests-first and recovery evidence

`[R]` Initial preparation incorrectly set PSE's prepared route before inserting the route. Its route FK is
immediate (`route-turn-authority.md:826`), unlike the three deferred owner/reconciliation selectors. That
setup produced 42 failures / four controls and is preserved separately; it is not intended RED. The corrected
order inserts the route, then sets RESTORING/prepared route and advances next_generation with one PSE CAS.
No FK was weakened. Safe generation gaps remain permitted; this does not add a universal +1 rule.

`[R]` Against the preserved pre-guard sources, both engines admitted early route/batch/scope activation,
forged allocation time/deadline, backdated Health recorded after expiry, and wrong image/nullable Workspace
source: sixteen intended failures with thirty controls. Complete activation was already a passing positive.
After the first six guards, the separate startup-before-current-pointer test still failed on both engines,
with forty-six passing controls. Its exact preimages are retained before the seventh guard.

`[V]` Final first-UP tests contain sixty cases across both drivers, including six injected activation faults
after route, Session pointer, startup, batch, scope and claim release. Each activation fault rolls back to
the exact HEALTHY pre-activation snapshot of six tables, including the still-RUNNING claim. Earlier five
first-graph fault schedules and readonly reopen checks remain. Complete activation commits all six changes,
including CHILD_TERMINAL release. These rollback schedules do not prove a database rejects every arbitrary
partial COMMIT, and one-member positives do not prove multi-member atomic activation.

`[V]` Allocation and Health tests use the same authority database clock. The late-Health negative waits
until it is past the durable deadline and supplies a backdated observation, isolating recording-time refusal.
Health/label/mount JSON and digests remain SQL-domain test values: no canonical receipt codec, actual Health
exchange, Docker inspection or external side-effect evidence is claimed.

## Evidence files and remaining work

- `[V]` Setup failure: `stage-04-startup-activation-setup-failure-20260910.json`, SHA-256
  `025d50a0615e9458147e09397170ce1058511172a21b671ba26b4a8106ee7951` (52662 bytes).
- `[V]` Initial intended RED: `stage-04-startup-activation-drafting-red-20260910.json`, SHA-256
  `a46d68aae6fb4bf17f1368020ecae565187a47734efb363c0f05e56d119c712b` (160219 bytes).
- `[V]` Startup-order intended RED: `stage-04-startup-active-order-drafting-red-20260910.json`, SHA-256
  `dc86c256099928f8fbe098e28d26a5067184281d9535f3b740036be4804bc72c` (159867 bytes).
- `[V]` Final combined evidence: `stage-04-startup-activation-final-drafting-evidence-20260910.json`, SHA-256
  `ea174ec5ff965c373dbe7dd0a16a89b59ae20dd5feba4a38faedc814148d54e7` (164469 bytes).

`[V]` Fourteen combined files pass 329/329, zero skips/todos, plus strict typecheck. Complete two-driver
inventory reports 498 explicit objects / 76 tables, zero missing FK/key parents, zero inventory DML and
228 compiled table-operation programs per driver. Raw inventory is pinned in the final evidence JSON.
The previous 491-object generation remains an immutable historical snapshot.

`[U]` Full generation allocation/reverse current-pointer closure, terminal/lifecycle/purpose/reconciliation
guards, multi-member and Session-local/ROTATE schedules, actual capture schedules, B1/B2/B3/carrier/manifest
repairs and exact-layout benchmark remain. Full complete-annex single Opus review is still unused. No Stage-4
completion receipt or Stage-5 handoff is warranted. Stage-6 current-C/publication/selector prerequisites and
Stage-8/9 operational boundaries remain unchanged. No new Boss input gate exists.

## Adversarial review

- `[V]` Immediate prepared-route FK can mask intended failures: preserve setup failure separately and correct
  row order, rather than weakening the FK or counting it as RED.
- `[V]` A forged allocation timestamp or deadline can extend authorization: bind both to database time and
  the already-durable batch/TTL limits.
- `[V]` A backdated Health observation can hide late recording: compare recording-time database clock too.
- `[V]` Early ACTIVE children can evade readiness order: add distinct route/startup/batch/scope prerequisites
  and preserve positive activation plus six exact rollback schedules.
- `[U]` Local prerequisites are not complete atomic-publication proof: keep arbitrary partial-COMMIT,
  multi-member, current-pointer reverse and later operational gates explicitly open.

## Complete literal postimages

### src/platform/session-route-v12-schema.ts

`[V]` SHA-256 `732c83e462ca0d4dcd5004f8be0336fb7551238f3b8b17a13adc1dd93922588f`; 607 LF / 44732 bytes.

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

### src/platform/session-startup-v12-schema.ts

`[V]` SHA-256 `7a824c9be9354b9ede65a1ab4fed7f7a5bf823a25b22ac7ea8a507e9bba3a1bb`; 927 LF / 83979 bytes.

```typescript
/**
 * Isolated Stage-4 startup physical-owner draft: five complete declarations and local reject-only guards.
 * Cross-owner birth/currentness, complete-set seals and terminal/reverse guards remain coupled-annex work.
 * Docker/Health codecs and external lifecycle operations are not provided by this fragment.
 */
import type { PublicationFragment, PublicationMutationSql } from "./control-plane-publication-kernel.ts";
export interface SessionStartupSchemaObjectV12 {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}
function object(type: SessionStartupSchemaObjectV12["type"], name: string, table: string, sql: string): SessionStartupSchemaObjectV12 {
  return Object.freeze({type, name, table, sql});
}
export const SESSION_STARTUP_V12_SCHEMA_OBJECTS: readonly SessionStartupSchemaObjectV12[] = Object.freeze([
  object("table", "prepared_route_startups", "prepared_route_startups", `CREATE TABLE prepared_route_startups (
  route_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(route_id AS BLOB)) = 36 AND instr(route_id, char(0)) = 0 AND route_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  scope_kind TEXT COLLATE BINARY NOT NULL CHECK (scope_kind IN ('FLEET', 'SESSION_LAZY')),
  batch_kind TEXT COLLATE BINARY NOT NULL CHECK (batch_kind IN ('FLEET', 'SESSION_LAZY', 'FAILED_RECOVERY')),
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  session_lazy_startup_id TEXT COLLATE BINARY,
  failed_recovery_operation_id TEXT COLLATE BINARY,
  generation INTEGER NOT NULL CHECK (generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  phase TEXT COLLATE BINARY NOT NULL CHECK (phase IN ('INTENDED', 'ALLOCATED', 'HEALTHY', 'ACTIVE', 'CLEANUP_REQUIRED', 'FAILED')),
  bootstrap_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(bootstrap_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(bootstrap_mount_source, char(0)) = 0),
  bootstrap_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (bootstrap_mount_destination IN ('/rig-token')),
  bootstrap_mount_rw INTEGER NOT NULL CHECK (bootstrap_mount_rw = 1),
  skills_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(skills_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(skills_mount_source, char(0)) = 0),
  skills_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (skills_mount_destination IN ('/skills-src')),
  skills_mount_rw INTEGER NOT NULL CHECK (skills_mount_rw = 0),
  workspace_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(workspace_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(workspace_mount_source, char(0)) = 0),
  workspace_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (workspace_mount_destination IN ('/sessions/one')),
  workspace_mount_rw INTEGER NOT NULL CHECK (workspace_mount_rw = 1),
  workspace_manifest_id TEXT COLLATE BINARY,
  workspace_revision INTEGER NOT NULL CHECK (workspace_revision >= 0),
  container_name TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(container_name AS BLOB)) BETWEEN 1 AND 255 AND instr(container_name, char(0)) = 0),
  container_id TEXT COLLATE BINARY CHECK (container_id IS NULL OR (length(CAST(container_id AS BLOB)) = 64 AND container_id NOT GLOB '*[^0-9a-f]*' AND instr(container_id, char(0)) = 0)),
  image_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(image_digest AS BLOB)) = 64 AND image_digest NOT GLOB '*[^0-9a-f]*' AND instr(image_digest, char(0)) = 0),
  sandbox_profile_id TEXT COLLATE BINARY,
  sandbox_profile_digest TEXT COLLATE BINARY CHECK (sandbox_profile_digest IS NULL OR (length(CAST(sandbox_profile_digest AS BLOB)) = 64 AND sandbox_profile_digest NOT GLOB '*[^0-9a-f]*' AND instr(sandbox_profile_digest, char(0)) = 0)),
  label_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(label_set_digest AS BLOB)) = 64 AND label_set_digest NOT GLOB '*[^0-9a-f]*' AND instr(label_set_digest, char(0)) = 0),
  label_set_json TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(label_set_json AS BLOB)) BETWEEN 1 AND 65536 AND instr(label_set_json, char(0)) = 0),
  mount_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(mount_set_digest AS BLOB)) = 64 AND mount_set_digest NOT GLOB '*[^0-9a-f]*' AND instr(mount_set_digest, char(0)) = 0),
  host_ip TEXT COLLATE BINARY NOT NULL CHECK (host_ip IN ('127.0.0.1')),
  host_port INTEGER NOT NULL CHECK (host_port BETWEEN 1 AND 65535),
  guest_port INTEGER NOT NULL CHECK (guest_port = 9090),
  transport TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(transport AS BLOB)) BETWEEN 1 AND 4096 AND instr(transport, char(0)) = 0),
  health_policy_ttl_ms INTEGER NOT NULL CHECK (health_policy_ttl_ms >= 1),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  allocation_observed_at_ms INTEGER CHECK (allocation_observed_at_ms IS NULL OR allocation_observed_at_ms >= 0),
  allocation_running INTEGER CHECK (allocation_running IS NULL OR allocation_running = 0),
  allocation_paused INTEGER CHECK (allocation_paused IS NULL OR allocation_paused = 0),
  allocation_binding_digest TEXT COLLATE BINARY CHECK (allocation_binding_digest IS NULL OR (length(CAST(allocation_binding_digest AS BLOB)) = 64 AND allocation_binding_digest NOT GLOB '*[^0-9a-f]*' AND instr(allocation_binding_digest, char(0)) = 0)),
  health_observed_at_ms INTEGER CHECK (health_observed_at_ms IS NULL OR health_observed_at_ms >= 0),
  health_deadline_at_ms INTEGER CHECK (health_deadline_at_ms IS NULL OR health_deadline_at_ms >= 0),
  health_binding_digest TEXT COLLATE BINARY CHECK (health_binding_digest IS NULL OR (length(CAST(health_binding_digest AS BLOB)) = 64 AND health_binding_digest NOT GLOB '*[^0-9a-f]*' AND instr(health_binding_digest, char(0)) = 0)),
  health_authenticated INTEGER CHECK (health_authenticated IS NULL OR health_authenticated = 1),
  health_observation_json TEXT COLLATE BINARY CHECK (health_observation_json IS NULL OR (length(CAST(health_observation_json AS BLOB)) BETWEEN 1 AND 65536 AND instr(health_observation_json, char(0)) = 0)),
  health_observation_digest TEXT COLLATE BINARY CHECK (health_observation_digest IS NULL OR (length(CAST(health_observation_digest AS BLOB)) = 64 AND health_observation_digest NOT GLOB '*[^0-9a-f]*' AND instr(health_observation_digest, char(0)) = 0)),
  health_running INTEGER CHECK (health_running IS NULL OR health_running = 1),
  health_paused INTEGER CHECK (health_paused IS NULL OR health_paused = 0),
  cleanup_reason TEXT COLLATE BINARY CHECK (cleanup_reason IS NULL OR (cleanup_reason IN ('OWNER_FAILURE', 'TRUSTED_ABANDONMENT', 'DB_EXPIRY'))),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= 0),
  rotate_operation_id TEXT COLLATE BINARY,
  rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal >= 1),
  rotate_scope_claim_id TEXT COLLATE BINARY,
  rotate_scope_claim_epoch INTEGER CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch >= 1),
  rotate_scope_id TEXT COLLATE BINARY,
  rotate_scope_claim_kind TEXT COLLATE BINARY,
  rotate_scope_claim_shape TEXT COLLATE BINARY,
  rotate_immutable_request_digest TEXT COLLATE BINARY,
  rotate_child_kind TEXT COLLATE BINARY,
  rotate_child_authority_id TEXT COLLATE BINARY,
  rotate_creator_executor_epoch INTEGER CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch >= 1),
  rotate_creator_deployment_epoch INTEGER CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch >= 1),
  rotate_immutable_child_digest TEXT COLLATE BINARY,
  PRIMARY KEY (route_id),
  UNIQUE (org_id, agent_id, session_id, route_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, session_lazy_startup_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, failed_recovery_operation_id),
  UNIQUE (bootstrap_mount_source),
  UNIQUE (workspace_mount_source),
  UNIQUE (container_name),
  UNIQUE (container_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch)
    REFERENCES route_generations(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (scope_id, scope_kind, scope_epoch, batch_id)
    REFERENCES route_batches(scope_id, scope_kind, scope_epoch, batch_id),
  FOREIGN KEY (org_id, agent_id, session_id, workspace_revision)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (sandbox_profile_id, sandbox_profile_digest, image_digest)
    REFERENCES platform_sandbox_profiles(sandbox_profile_id, sandbox_profile_digest, base_image_digest),
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, session_lazy_startup_id)
    REFERENCES platform_session_lazy_startups(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, failed_recovery_operation_id)
    REFERENCES platform_session_lifecycle_recovery_operations(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, prepared_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, recovery_operation_id),
  FOREIGN KEY (rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest, rotate_creator_executor_epoch, rotate_creator_deployment_epoch, rotate_immutable_child_digest)
    REFERENCES fleet_rotate_child_ref(operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id, immutable_request_digest, creator_executor_epoch, creator_deployment_epoch, immutable_child_digest)
    DEFERRABLE INITIALLY DEFERRED,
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
      AND rotate_child_kind COLLATE BINARY = 'STARTUP_ROUTE'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(route_id AS BLOB))
    ),
  CHECK ((scope_kind = 'FLEET' AND batch_kind = 'FLEET' AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NULL AND sandbox_profile_id IS NULL AND sandbox_profile_digest IS NULL)
    OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'SESSION_LAZY' AND session_lazy_startup_id IS NOT NULL AND failed_recovery_operation_id IS NULL AND sandbox_profile_id IS NOT NULL AND sandbox_profile_digest IS NOT NULL)
    OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'FAILED_RECOVERY' AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NOT NULL AND sandbox_profile_id IS NOT NULL AND sandbox_profile_digest IS NOT NULL)),
  CHECK (scope_kind = 'FLEET' OR rotate_operation_id IS NULL),
  CHECK (transport = 'tcp://127.0.0.1:' || CAST(host_port AS TEXT)),
  CHECK (updated_at_ms >= created_at_ms),
  CHECK ((container_id IS NULL AND allocation_observed_at_ms IS NULL AND allocation_running IS NULL AND allocation_paused IS NULL AND allocation_binding_digest IS NULL AND health_deadline_at_ms IS NULL) OR (container_id IS NOT NULL AND allocation_observed_at_ms IS NOT NULL AND allocation_running IS NOT NULL AND allocation_paused IS NOT NULL AND allocation_binding_digest IS NOT NULL AND health_deadline_at_ms IS NOT NULL AND allocation_running = 0 AND allocation_paused = 0 AND health_deadline_at_ms > allocation_observed_at_ms)),
  CHECK ((health_authenticated IS NULL AND health_observation_json IS NULL AND health_observation_digest IS NULL AND health_observed_at_ms IS NULL AND health_running IS NULL AND health_paused IS NULL AND health_binding_digest IS NULL) OR (health_authenticated IS NOT NULL AND health_observation_json IS NOT NULL AND health_observation_digest IS NOT NULL AND health_observed_at_ms IS NOT NULL AND health_running IS NOT NULL AND health_paused IS NOT NULL AND health_binding_digest IS NOT NULL AND health_authenticated = 1 AND health_running = 1 AND health_paused = 0 AND health_observed_at_ms <= health_deadline_at_ms AND health_observed_at_ms >= allocation_observed_at_ms AND container_id IS NOT NULL AND allocation_observed_at_ms IS NOT NULL AND allocation_running IS NOT NULL AND allocation_paused IS NOT NULL AND allocation_binding_digest IS NOT NULL AND health_deadline_at_ms IS NOT NULL AND allocation_running = 0 AND allocation_paused = 0 AND health_deadline_at_ms > allocation_observed_at_ms)),
  CHECK ((phase = 'INTENDED' AND container_id IS NULL AND allocation_observed_at_ms IS NULL AND allocation_running IS NULL AND allocation_paused IS NULL AND allocation_binding_digest IS NULL AND health_deadline_at_ms IS NULL AND health_authenticated IS NULL AND health_observation_json IS NULL AND health_observation_digest IS NULL AND health_observed_at_ms IS NULL AND health_running IS NULL AND health_paused IS NULL AND health_binding_digest IS NULL AND cleanup_reason IS NULL)
    OR (phase = 'ALLOCATED' AND container_id IS NOT NULL AND allocation_observed_at_ms IS NOT NULL AND allocation_running IS NOT NULL AND allocation_paused IS NOT NULL AND allocation_binding_digest IS NOT NULL AND health_deadline_at_ms IS NOT NULL AND allocation_running = 0 AND allocation_paused = 0 AND health_deadline_at_ms > allocation_observed_at_ms AND health_authenticated IS NULL AND health_observation_json IS NULL AND health_observation_digest IS NULL AND health_observed_at_ms IS NULL AND health_running IS NULL AND health_paused IS NULL AND health_binding_digest IS NULL AND cleanup_reason IS NULL)
    OR (phase IN ('HEALTHY', 'ACTIVE') AND container_id IS NOT NULL AND allocation_observed_at_ms IS NOT NULL AND allocation_running IS NOT NULL AND allocation_paused IS NOT NULL AND allocation_binding_digest IS NOT NULL AND health_deadline_at_ms IS NOT NULL AND allocation_running = 0 AND allocation_paused = 0 AND health_deadline_at_ms > allocation_observed_at_ms AND health_authenticated IS NOT NULL AND health_observation_json IS NOT NULL AND health_observation_digest IS NOT NULL AND health_observed_at_ms IS NOT NULL AND health_running IS NOT NULL AND health_paused IS NOT NULL AND health_binding_digest IS NOT NULL AND health_authenticated = 1 AND health_running = 1 AND health_paused = 0 AND health_observed_at_ms <= health_deadline_at_ms AND health_observed_at_ms >= allocation_observed_at_ms AND cleanup_reason IS NULL)
    OR (phase IN ('CLEANUP_REQUIRED', 'FAILED') AND cleanup_reason IS NOT NULL))
) STRICT`),
  object("trigger", "prepared_route_startups_no_replace", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_no_replace
BEFORE INSERT ON prepared_route_startups
WHEN EXISTS (SELECT 1 FROM prepared_route_startups AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.scope_kind IS NOT NULL AND occupied.scope_kind IS NEW.scope_kind AND NEW.scope_id IS NOT NULL AND occupied.scope_id IS NEW.scope_id AND NEW.scope_epoch IS NOT NULL AND occupied.scope_epoch IS NEW.scope_epoch AND NEW.batch_kind IS NOT NULL AND occupied.batch_kind IS NEW.batch_kind AND NEW.batch_id IS NOT NULL AND occupied.batch_id IS NEW.batch_id AND NEW.batch_member_ordinal IS NOT NULL AND occupied.batch_member_ordinal IS NEW.batch_member_ordinal AND NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id AND NEW.generation IS NOT NULL AND occupied.generation IS NEW.generation AND NEW.sandbox_instance_id IS NOT NULL AND occupied.sandbox_instance_id IS NEW.sandbox_instance_id AND NEW.config_version IS NOT NULL AND occupied.config_version IS NEW.config_version AND NEW.configuration_digest IS NOT NULL AND occupied.configuration_digest IS NEW.configuration_digest AND NEW.resolved_bundle_digest IS NOT NULL AND occupied.resolved_bundle_digest IS NEW.resolved_bundle_digest AND NEW.deployment_epoch IS NOT NULL AND occupied.deployment_epoch IS NEW.deployment_epoch AND NEW.session_lazy_startup_id IS NOT NULL AND occupied.session_lazy_startup_id IS NEW.session_lazy_startup_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.scope_kind IS NOT NULL AND occupied.scope_kind IS NEW.scope_kind AND NEW.scope_id IS NOT NULL AND occupied.scope_id IS NEW.scope_id AND NEW.scope_epoch IS NOT NULL AND occupied.scope_epoch IS NEW.scope_epoch AND NEW.batch_kind IS NOT NULL AND occupied.batch_kind IS NEW.batch_kind AND NEW.batch_id IS NOT NULL AND occupied.batch_id IS NEW.batch_id AND NEW.batch_member_ordinal IS NOT NULL AND occupied.batch_member_ordinal IS NEW.batch_member_ordinal AND NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id AND NEW.generation IS NOT NULL AND occupied.generation IS NEW.generation AND NEW.sandbox_instance_id IS NOT NULL AND occupied.sandbox_instance_id IS NEW.sandbox_instance_id AND NEW.config_version IS NOT NULL AND occupied.config_version IS NEW.config_version AND NEW.configuration_digest IS NOT NULL AND occupied.configuration_digest IS NEW.configuration_digest AND NEW.resolved_bundle_digest IS NOT NULL AND occupied.resolved_bundle_digest IS NEW.resolved_bundle_digest AND NEW.deployment_epoch IS NOT NULL AND occupied.deployment_epoch IS NEW.deployment_epoch AND NEW.failed_recovery_operation_id IS NOT NULL AND occupied.failed_recovery_operation_id IS NEW.failed_recovery_operation_id)
  OR (NEW.bootstrap_mount_source IS NOT NULL AND occupied.bootstrap_mount_source IS NEW.bootstrap_mount_source)
  OR (NEW.workspace_mount_source IS NOT NULL AND occupied.workspace_mount_source IS NEW.workspace_mount_source)
  OR (NEW.container_name IS NOT NULL AND occupied.container_name IS NEW.container_name)
  OR (NEW.container_id IS NOT NULL AND occupied.container_id IS NEW.container_id))
BEGIN SELECT RAISE(ABORT, 'startup authority occupied identity cannot be replaced'); END`),
  object("trigger", "prepared_route_startups_storage_positive", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_storage_positive
AFTER INSERT ON prepared_route_startups
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'startup private storage rowid must be positive'); END`),
  object("trigger", "prepared_route_startups_identity_immutable", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_identity_immutable
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.scope_kind IS NOT OLD.scope_kind
  OR NEW.batch_kind IS NOT OLD.batch_kind
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.session_lazy_startup_id IS NOT OLD.session_lazy_startup_id
  OR NEW.failed_recovery_operation_id IS NOT OLD.failed_recovery_operation_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.bootstrap_mount_source IS NOT OLD.bootstrap_mount_source
  OR NEW.bootstrap_mount_destination IS NOT OLD.bootstrap_mount_destination
  OR NEW.bootstrap_mount_rw IS NOT OLD.bootstrap_mount_rw
  OR NEW.skills_mount_source IS NOT OLD.skills_mount_source
  OR NEW.skills_mount_destination IS NOT OLD.skills_mount_destination
  OR NEW.skills_mount_rw IS NOT OLD.skills_mount_rw
  OR NEW.workspace_mount_source IS NOT OLD.workspace_mount_source
  OR NEW.workspace_mount_destination IS NOT OLD.workspace_mount_destination
  OR NEW.workspace_mount_rw IS NOT OLD.workspace_mount_rw
  OR NEW.workspace_manifest_id IS NOT OLD.workspace_manifest_id
  OR NEW.workspace_revision IS NOT OLD.workspace_revision
  OR NEW.container_name IS NOT OLD.container_name
  OR NEW.image_digest IS NOT OLD.image_digest
  OR NEW.sandbox_profile_id IS NOT OLD.sandbox_profile_id
  OR NEW.sandbox_profile_digest IS NOT OLD.sandbox_profile_digest
  OR NEW.label_set_digest IS NOT OLD.label_set_digest
  OR NEW.label_set_json IS NOT OLD.label_set_json
  OR NEW.mount_set_digest IS NOT OLD.mount_set_digest
  OR NEW.host_ip IS NOT OLD.host_ip
  OR NEW.host_port IS NOT OLD.host_port
  OR NEW.guest_port IS NOT OLD.guest_port
  OR NEW.transport IS NOT OLD.transport
  OR NEW.health_policy_ttl_ms IS NOT OLD.health_policy_ttl_ms
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.container_id IS NOT NULL AND NEW.container_id IS NOT OLD.container_id)
  OR (OLD.allocation_observed_at_ms IS NOT NULL AND NEW.allocation_observed_at_ms IS NOT OLD.allocation_observed_at_ms)
  OR (OLD.allocation_running IS NOT NULL AND NEW.allocation_running IS NOT OLD.allocation_running)
  OR (OLD.allocation_paused IS NOT NULL AND NEW.allocation_paused IS NOT OLD.allocation_paused)
  OR (OLD.allocation_binding_digest IS NOT NULL AND NEW.allocation_binding_digest IS NOT OLD.allocation_binding_digest)
  OR (OLD.health_deadline_at_ms IS NOT NULL AND NEW.health_deadline_at_ms IS NOT OLD.health_deadline_at_ms)
  OR (OLD.health_authenticated IS NOT NULL AND NEW.health_authenticated IS NOT OLD.health_authenticated)
  OR (OLD.health_observation_json IS NOT NULL AND NEW.health_observation_json IS NOT OLD.health_observation_json)
  OR (OLD.health_observation_digest IS NOT NULL AND NEW.health_observation_digest IS NOT OLD.health_observation_digest)
  OR (OLD.health_observed_at_ms IS NOT NULL AND NEW.health_observed_at_ms IS NOT OLD.health_observed_at_ms)
  OR (OLD.health_running IS NOT NULL AND NEW.health_running IS NOT OLD.health_running)
  OR (OLD.health_paused IS NOT NULL AND NEW.health_paused IS NOT OLD.health_paused)
  OR (OLD.health_binding_digest IS NOT NULL AND NEW.health_binding_digest IS NOT OLD.health_binding_digest)
  OR (OLD.cleanup_reason IS NOT NULL AND NEW.cleanup_reason IS NOT OLD.cleanup_reason)
BEGIN SELECT RAISE(ABORT, 'startup source identity is immutable'); END`),
  object("trigger", "prepared_route_startups_retained", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_retained
BEFORE DELETE ON prepared_route_startups
BEGIN SELECT RAISE(ABORT, 'startup authority is retained'); END`),
  object("trigger", "prepared_route_startups_birth_shape", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_birth_shape
BEFORE INSERT ON prepared_route_startups
WHEN NOT (NEW.phase = 'INTENDED' AND NEW.created_at_ms = NEW.updated_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup authority has an invalid birth state'); END`),
  object("trigger", "prepared_route_startups_birth_source", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_birth_source
BEFORE INSERT ON prepared_route_startups
WHEN NOT EXISTS (
  SELECT 1 FROM platform_session_execution AS p
  JOIN route_generations AS g ON g.org_id IS p.org_id AND g.agent_id IS p.agent_id AND g.session_id IS p.session_id
  JOIN route_batches AS b ON b.batch_id IS g.batch_id
  JOIN platform_authority_state AS a ON a.singleton = 1
  WHERE p.org_id IS NEW.org_id AND p.agent_id IS NEW.agent_id AND p.session_id IS NEW.session_id
    AND p.workspace_version IS NEW.workspace_revision AND p.workspace_manifest_id IS NEW.workspace_manifest_id
    AND g.route_id IS NEW.route_id AND g.state IS 'PREPARED' AND b.state IS 'PREPARED'
    AND a.deployment_epoch IS NEW.deployment_epoch
    AND ((NEW.scope_kind IS 'FLEET' AND EXISTS (
      SELECT 1 FROM fleet_deployment_bindings AS binding
      WHERE binding.binding_id IS b.binding_id AND binding.binding_digest IS b.binding_digest
        AND binding.publication_epoch IS b.binding_publication_epoch
        AND binding.full_image_identity IS 'sha256:' || NEW.image_digest
    )) OR (NEW.scope_kind IS 'SESSION_LAZY' AND EXISTS (
      SELECT 1 FROM platform_sandbox_profiles AS profile
      WHERE profile.sandbox_profile_id IS NEW.sandbox_profile_id AND profile.sandbox_profile_digest IS NEW.sandbox_profile_digest
        AND profile.base_image_digest IS NEW.image_digest
        AND a.active_sandbox_profile_id IS profile.sandbox_profile_id
        AND a.active_sandbox_profile_digest IS profile.sandbox_profile_digest
    )))
)
BEGIN SELECT RAISE(ABORT, 'startup birth source is not current and exact'); END`),
  object("trigger", "prepared_route_startups_allocation_clock", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_allocation_clock
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.phase IS 'ALLOCATED' AND (
  NEW.allocation_observed_at_ms IS NOT CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
  OR NEW.updated_at_ms IS NOT max(OLD.updated_at_ms, CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))
  OR NEW.allocation_observed_at_ms < OLD.created_at_ms
  OR NEW.health_deadline_at_ms IS NOT min(
    (SELECT prepare_expires_at_ms FROM route_batches WHERE batch_id IS NEW.batch_id),
    NEW.allocation_observed_at_ms + NEW.health_policy_ttl_ms)
  OR NEW.health_deadline_at_ms <= NEW.allocation_observed_at_ms
)
BEGIN SELECT RAISE(ABORT, 'allocation requires the database clock and bounded deadline'); END`),
  object("trigger", "prepared_route_startups_health_clock", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_health_clock
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.phase IS 'HEALTHY' AND (
  CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) > OLD.health_deadline_at_ms
  OR NEW.health_observed_at_ms > CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
  OR NEW.updated_at_ms IS NOT max(OLD.updated_at_ms, CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))
)
BEGIN SELECT RAISE(ABORT, 'Health recording must precede its durable deadline'); END`),
  object("trigger", "prepared_route_startups_active_route", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_active_route
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.phase IS 'ACTIVE' AND (
  NEW.updated_at_ms IS NOT max(OLD.updated_at_ms, CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))
  OR NOT EXISTS (
    SELECT 1 FROM route_generations AS g
    JOIN platform_session_execution AS p ON p.org_id IS g.org_id AND p.agent_id IS g.agent_id AND p.session_id IS g.session_id
    JOIN route_batches AS b ON b.batch_id IS g.batch_id
    JOIN route_scopes AS scope ON scope.scope_id IS b.scope_id
    WHERE g.route_id IS NEW.route_id AND g.state IS 'ACTIVE'
      AND p.lifecycle_state IS 'HOT' AND p.current_route_id IS g.route_id AND p.current_generation IS g.generation
      AND b.state IS 'PREPARED' AND b.prepare_expires_at_ms >= CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
      AND scope.state IS 'PREPARING' AND scope.current_batch_id IS b.batch_id AND scope.epoch IS b.scope_epoch
      AND NEW.health_deadline_at_ms >= CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
  )
)
BEGIN SELECT RAISE(ABORT, 'startup activation requires its active route and Session pointer'); END`),
  object("trigger", "prepared_route_startups_state_transition", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_state_transition
BEFORE UPDATE ON prepared_route_startups
WHEN NOT ((OLD.phase = 'INTENDED' AND NEW.phase = 'ALLOCATED') OR (OLD.phase = 'ALLOCATED' AND NEW.phase = 'HEALTHY')
  OR (OLD.phase = 'HEALTHY' AND NEW.phase = 'ACTIVE') OR (OLD.phase IN ('INTENDED', 'ALLOCATED', 'HEALTHY') AND NEW.phase = 'CLEANUP_REQUIRED')
  OR (OLD.phase = 'CLEANUP_REQUIRED' AND NEW.phase = 'FAILED'))
BEGIN SELECT RAISE(ABORT, 'startup authority transition is not monotonic'); END`),
  object("trigger", "prepared_route_startups_container_no_replace", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_container_no_replace
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.container_id IS NOT OLD.container_id AND EXISTS (SELECT 1 FROM prepared_route_startups AS occupied WHERE occupied.rowid <> OLD.rowid AND occupied.container_id = NEW.container_id)
BEGIN SELECT RAISE(ABORT, 'startup container identity cannot replace another receipt'); END`),
  object("index", "prepared_route_startups_by_host_port", "prepared_route_startups", `CREATE INDEX prepared_route_startups_by_host_port ON prepared_route_startups(host_ip, host_port)`),
  object("table", "prepared_restore_crash_recoveries", "prepared_restore_crash_recoveries", `CREATE TABLE prepared_restore_crash_recoveries (
  restore_recovery_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(restore_recovery_operation_id AS BLOB)) = 36 AND instr(restore_recovery_operation_id, char(0)) = 0 AND restore_recovery_operation_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(reason AS BLOB)) BETWEEN 1 AND 4096 AND instr(reason, char(0)) = 0),
  cleanup_cause TEXT COLLATE BINARY NOT NULL CHECK (cleanup_cause IN ('OWNER_FAILURE', 'TRUSTED_ABANDONMENT', 'DB_EXPIRY')),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  route_id TEXT COLLATE BINARY NOT NULL,
  generation INTEGER NOT NULL CHECK (generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  workspace_manifest_id TEXT COLLATE BINARY,
  workspace_revision INTEGER NOT NULL CHECK (workspace_revision >= 0),
  restore_operation_id TEXT COLLATE BINARY NOT NULL,
  expected_restore_state TEXT COLLATE BINARY NOT NULL CHECK (expected_restore_state IN ('RUNNING')),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('CLAIMED', 'COMPLETED')),
  terminal_restore_result TEXT COLLATE BINARY CHECK (terminal_restore_result IS NULL OR (terminal_restore_result IN ('FINISHED', 'TRUSTED_ABORTED'))),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  completed_at_ms INTEGER CHECK (completed_at_ms IS NULL OR completed_at_ms >= 0),
  rotate_operation_id TEXT COLLATE BINARY,
  rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal >= 1),
  rotate_scope_claim_id TEXT COLLATE BINARY,
  rotate_scope_claim_epoch INTEGER CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch >= 1),
  rotate_scope_id TEXT COLLATE BINARY,
  rotate_scope_claim_kind TEXT COLLATE BINARY,
  rotate_scope_claim_shape TEXT COLLATE BINARY,
  rotate_immutable_request_digest TEXT COLLATE BINARY,
  rotate_child_kind TEXT COLLATE BINARY,
  rotate_child_authority_id TEXT COLLATE BINARY,
  rotate_creator_executor_epoch INTEGER CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch >= 1),
  rotate_creator_deployment_epoch INTEGER CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch >= 1),
  rotate_immutable_child_digest TEXT COLLATE BINARY,
  PRIMARY KEY (restore_recovery_operation_id),
  UNIQUE (org_id, agent_id, session_id, restore_recovery_operation_id),
  UNIQUE (restore_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, route_id)
    REFERENCES prepared_route_startups(org_id, agent_id, session_id, route_id),
  FOREIGN KEY (batch_id)
    REFERENCES route_batches(batch_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, workspace_revision)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (org_id, agent_id, session_id, restore_operation_id)
    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id),
  FOREIGN KEY (rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest, rotate_creator_executor_epoch, rotate_creator_deployment_epoch, rotate_immutable_child_digest)
    REFERENCES fleet_rotate_child_ref(operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id, immutable_request_digest, creator_executor_epoch, creator_deployment_epoch, immutable_child_digest)
    DEFERRABLE INITIALLY DEFERRED,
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
      AND rotate_child_kind COLLATE BINARY = 'RESTORE_RECOVERY'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(restore_recovery_operation_id AS BLOB))
    ),
  CHECK ((state = 'CLAIMED' AND terminal_restore_result IS NULL AND completed_at_ms IS NULL)
    OR (state = 'COMPLETED' AND terminal_restore_result IS NOT NULL AND completed_at_ms IS NOT NULL AND completed_at_ms >= created_at_ms))
) STRICT`),
  object("trigger", "prepared_restore_crash_recoveries_no_replace", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_no_replace
BEFORE INSERT ON prepared_restore_crash_recoveries
WHEN EXISTS (SELECT 1 FROM prepared_restore_crash_recoveries AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.restore_recovery_operation_id IS NOT NULL AND occupied.restore_recovery_operation_id IS NEW.restore_recovery_operation_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.restore_recovery_operation_id IS NOT NULL AND occupied.restore_recovery_operation_id IS NEW.restore_recovery_operation_id)
  OR (NEW.restore_operation_id IS NOT NULL AND occupied.restore_operation_id IS NEW.restore_operation_id))
BEGIN SELECT RAISE(ABORT, 'startup authority occupied identity cannot be replaced'); END`),
  object("trigger", "prepared_restore_crash_recoveries_storage_positive", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_storage_positive
AFTER INSERT ON prepared_restore_crash_recoveries
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'startup private storage rowid must be positive'); END`),
  object("trigger", "prepared_restore_crash_recoveries_identity_immutable", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_identity_immutable
BEFORE UPDATE ON prepared_restore_crash_recoveries
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.restore_recovery_operation_id IS NOT OLD.restore_recovery_operation_id
  OR NEW.service_principal_id IS NOT OLD.service_principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.reason IS NOT OLD.reason
  OR NEW.cleanup_cause IS NOT OLD.cleanup_cause
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.workspace_manifest_id IS NOT OLD.workspace_manifest_id
  OR NEW.workspace_revision IS NOT OLD.workspace_revision
  OR NEW.restore_operation_id IS NOT OLD.restore_operation_id
  OR NEW.expected_restore_state IS NOT OLD.expected_restore_state
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.terminal_restore_result IS NOT NULL AND NEW.terminal_restore_result IS NOT OLD.terminal_restore_result)
  OR (OLD.completed_at_ms IS NOT NULL AND NEW.completed_at_ms IS NOT OLD.completed_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup source identity is immutable'); END`),
  object("trigger", "prepared_restore_crash_recoveries_retained", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_retained
BEFORE DELETE ON prepared_restore_crash_recoveries
BEGIN SELECT RAISE(ABORT, 'startup authority is retained'); END`),
  object("trigger", "prepared_restore_crash_recoveries_birth_shape", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_birth_shape
BEFORE INSERT ON prepared_restore_crash_recoveries
WHEN NOT (NEW.state = 'CLAIMED')
BEGIN SELECT RAISE(ABORT, 'startup authority has an invalid birth state'); END`),
  object("trigger", "prepared_restore_crash_recoveries_state_transition", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_state_transition
BEFORE UPDATE ON prepared_restore_crash_recoveries
WHEN NOT (OLD.state = 'CLAIMED' AND NEW.state = 'COMPLETED')
BEGIN SELECT RAISE(ABORT, 'startup authority transition is not monotonic'); END`),
  object("index", "prepared_restore_crash_recoveries_by_batch", "prepared_restore_crash_recoveries", `CREATE INDEX prepared_restore_crash_recoveries_by_batch ON prepared_restore_crash_recoveries(scope_id, scope_epoch, batch_id, route_id)`),
  object("table", "prepared_route_startup_cleanup_operations", "prepared_route_startup_cleanup_operations", `CREATE TABLE prepared_route_startup_cleanup_operations (
  recovery_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(recovery_operation_id AS BLOB)) = 36 AND instr(recovery_operation_id, char(0)) = 0 AND recovery_operation_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(reason AS BLOB)) BETWEEN 1 AND 4096 AND instr(reason, char(0)) = 0),
  cause TEXT COLLATE BINARY NOT NULL CHECK (cause IN ('OWNER_FAILURE', 'TRUSTED_ABANDONMENT', 'DB_EXPIRY')),
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  terminal_restore_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(terminal_restore_set_digest AS BLOB)) = 64 AND terminal_restore_set_digest NOT GLOB '*[^0-9a-f]*' AND instr(terminal_restore_set_digest, char(0)) = 0),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('RUNNING', 'COMPLETED')),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= 0),
  completed_at_ms INTEGER CHECK (completed_at_ms IS NULL OR completed_at_ms >= 0),
  terminal_scope_epoch INTEGER CHECK (terminal_scope_epoch IS NULL OR terminal_scope_epoch >= 1),
  terminal_result_digest TEXT COLLATE BINARY CHECK (terminal_result_digest IS NULL OR (length(CAST(terminal_result_digest AS BLOB)) = 64 AND terminal_result_digest NOT GLOB '*[^0-9a-f]*' AND instr(terminal_result_digest, char(0)) = 0)),
  rotate_operation_id TEXT COLLATE BINARY,
  rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal >= 1),
  rotate_scope_claim_id TEXT COLLATE BINARY,
  rotate_scope_claim_epoch INTEGER CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch >= 1),
  rotate_scope_id TEXT COLLATE BINARY,
  rotate_scope_claim_kind TEXT COLLATE BINARY,
  rotate_scope_claim_shape TEXT COLLATE BINARY,
  rotate_immutable_request_digest TEXT COLLATE BINARY,
  rotate_child_kind TEXT COLLATE BINARY,
  rotate_child_authority_id TEXT COLLATE BINARY,
  rotate_creator_executor_epoch INTEGER CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch >= 1),
  rotate_creator_deployment_epoch INTEGER CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch >= 1),
  rotate_immutable_child_digest TEXT COLLATE BINARY,
  PRIMARY KEY (recovery_operation_id),
  UNIQUE (batch_id),
  FOREIGN KEY (scope_id)
    REFERENCES route_scopes(scope_id),
  FOREIGN KEY (batch_id)
    REFERENCES route_batches(batch_id),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest, rotate_creator_executor_epoch, rotate_creator_deployment_epoch, rotate_immutable_child_digest)
    REFERENCES fleet_rotate_child_ref(operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id, immutable_request_digest, creator_executor_epoch, creator_deployment_epoch, immutable_child_digest)
    DEFERRABLE INITIALLY DEFERRED,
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
      AND rotate_child_kind COLLATE BINARY = 'PREPARED_CLEANUP'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(recovery_operation_id AS BLOB))
    ),
  CHECK (updated_at_ms >= created_at_ms),
  CHECK ((state = 'RUNNING' AND completed_at_ms IS NULL AND terminal_scope_epoch IS NULL AND terminal_result_digest IS NULL)
    OR (state = 'COMPLETED' AND completed_at_ms IS NOT NULL AND completed_at_ms >= created_at_ms AND terminal_scope_epoch IS NOT NULL AND terminal_result_digest IS NOT NULL))
) STRICT`),
  object("trigger", "prepared_route_startup_cleanup_operations_no_replace", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_no_replace
BEFORE INSERT ON prepared_route_startup_cleanup_operations
WHEN EXISTS (SELECT 1 FROM prepared_route_startup_cleanup_operations AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.recovery_operation_id IS NOT NULL AND occupied.recovery_operation_id IS NEW.recovery_operation_id)
  OR (NEW.batch_id IS NOT NULL AND occupied.batch_id IS NEW.batch_id))
BEGIN SELECT RAISE(ABORT, 'startup authority occupied identity cannot be replaced'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_storage_positive", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_storage_positive
AFTER INSERT ON prepared_route_startup_cleanup_operations
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'startup private storage rowid must be positive'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_identity_immutable", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_identity_immutable
BEFORE UPDATE ON prepared_route_startup_cleanup_operations
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.recovery_operation_id IS NOT OLD.recovery_operation_id
  OR NEW.service_principal_id IS NOT OLD.service_principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.reason IS NOT OLD.reason
  OR NEW.cause IS NOT OLD.cause
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.terminal_restore_set_digest IS NOT OLD.terminal_restore_set_digest
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.completed_at_ms IS NOT NULL AND NEW.completed_at_ms IS NOT OLD.completed_at_ms)
  OR (OLD.terminal_scope_epoch IS NOT NULL AND NEW.terminal_scope_epoch IS NOT OLD.terminal_scope_epoch)
  OR (OLD.terminal_result_digest IS NOT NULL AND NEW.terminal_result_digest IS NOT OLD.terminal_result_digest)
BEGIN SELECT RAISE(ABORT, 'startup source identity is immutable'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_retained", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_retained
BEFORE DELETE ON prepared_route_startup_cleanup_operations
BEGIN SELECT RAISE(ABORT, 'startup authority is retained'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_birth_shape", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_birth_shape
BEFORE INSERT ON prepared_route_startup_cleanup_operations
WHEN NOT (NEW.state = 'RUNNING' AND NEW.created_at_ms = NEW.updated_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup authority has an invalid birth state'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_state_transition", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_state_transition
BEFORE UPDATE ON prepared_route_startup_cleanup_operations
WHEN NOT (OLD.state = 'RUNNING' AND NEW.state = 'COMPLETED')
BEGIN SELECT RAISE(ABORT, 'startup authority transition is not monotonic'); END`),
  object("table", "prepared_route_startup_cleanup_routes", "prepared_route_startup_cleanup_routes", `CREATE TABLE prepared_route_startup_cleanup_routes (
  recovery_operation_id TEXT COLLATE BINARY NOT NULL,
  ordinal INTEGER NOT NULL CHECK (ordinal >= 0),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  route_id TEXT COLLATE BINARY NOT NULL,
  generation INTEGER NOT NULL CHECK (generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  workspace_manifest_id TEXT COLLATE BINARY,
  workspace_revision INTEGER NOT NULL CHECK (workspace_revision >= 0),
  restore_operation_id TEXT COLLATE BINARY,
  restore_recovery_operation_id TEXT COLLATE BINARY,
  restore_terminal_result TEXT COLLATE BINARY NOT NULL CHECK (restore_terminal_result IN ('NONE', 'FINISHED', 'TRUSTED_ABORTED')),
  image_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(image_digest AS BLOB)) = 64 AND image_digest NOT GLOB '*[^0-9a-f]*' AND instr(image_digest, char(0)) = 0),
  label_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(label_set_digest AS BLOB)) = 64 AND label_set_digest NOT GLOB '*[^0-9a-f]*' AND instr(label_set_digest, char(0)) = 0),
  label_set_json TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(label_set_json AS BLOB)) BETWEEN 1 AND 65536 AND instr(label_set_json, char(0)) = 0),
  mount_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(mount_set_digest AS BLOB)) = 64 AND mount_set_digest NOT GLOB '*[^0-9a-f]*' AND instr(mount_set_digest, char(0)) = 0),
  transport TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(transport AS BLOB)) BETWEEN 1 AND 4096 AND instr(transport, char(0)) = 0),
  endpoint_ref TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(endpoint_ref AS BLOB)) BETWEEN 1 AND 4096 AND instr(endpoint_ref, char(0)) = 0),
  bootstrap_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(bootstrap_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(bootstrap_mount_source, char(0)) = 0),
  bootstrap_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (bootstrap_mount_destination IN ('/rig-token')),
  bootstrap_mount_rw INTEGER NOT NULL CHECK (bootstrap_mount_rw = 1),
  skills_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(skills_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(skills_mount_source, char(0)) = 0),
  skills_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (skills_mount_destination IN ('/skills-src')),
  skills_mount_rw INTEGER NOT NULL CHECK (skills_mount_rw = 0),
  workspace_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(workspace_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(workspace_mount_source, char(0)) = 0),
  workspace_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (workspace_mount_destination IN ('/sessions/one')),
  workspace_mount_rw INTEGER NOT NULL CHECK (workspace_mount_rw = 1),
  known_container_id TEXT COLLATE BINARY CHECK (known_container_id IS NULL OR (length(CAST(known_container_id AS BLOB)) = 64 AND known_container_id NOT GLOB '*[^0-9a-f]*' AND instr(known_container_id, char(0)) = 0)),
  known_container_name TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(known_container_name AS BLOB)) BETWEEN 1 AND 255 AND instr(known_container_name, char(0)) = 0),
  known_host_ip TEXT COLLATE BINARY NOT NULL CHECK (known_host_ip IN ('127.0.0.1')),
  known_host_port INTEGER NOT NULL CHECK (known_host_port BETWEEN 1 AND 65535),
  known_guest_port INTEGER NOT NULL CHECK (known_guest_port = 9090),
  observed_running INTEGER CHECK (observed_running IS NULL OR observed_running IN (0, 1)),
  observed_paused INTEGER CHECK (observed_paused IS NULL OR observed_paused = 0),
  observed_container_binding_digest TEXT COLLATE BINARY CHECK (observed_container_binding_digest IS NULL OR (length(CAST(observed_container_binding_digest AS BLOB)) = 64 AND observed_container_binding_digest NOT GLOB '*[^0-9a-f]*' AND instr(observed_container_binding_digest, char(0)) = 0)),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('CLAIMED', 'BOUND', 'COMPUTE_REMOVED', 'RESIDUE_REMOVED', 'COMPLETED')),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= 0),
  compute_removed_at_ms INTEGER CHECK (compute_removed_at_ms IS NULL OR compute_removed_at_ms >= 0),
  residue_removed_at_ms INTEGER CHECK (residue_removed_at_ms IS NULL OR residue_removed_at_ms >= 0),
  completed_at_ms INTEGER CHECK (completed_at_ms IS NULL OR completed_at_ms >= 0),
  PRIMARY KEY (recovery_operation_id, route_id),
  UNIQUE (org_id, agent_id, session_id, recovery_operation_id, route_id),
  UNIQUE (recovery_operation_id, ordinal),
  FOREIGN KEY (recovery_operation_id)
    REFERENCES prepared_route_startup_cleanup_operations(recovery_operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, route_id)
    REFERENCES prepared_route_startups(org_id, agent_id, session_id, route_id),
  FOREIGN KEY (batch_id)
    REFERENCES route_batches(batch_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, workspace_revision)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, restore_operation_id)
    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id),
  FOREIGN KEY (org_id, agent_id, session_id, restore_recovery_operation_id)
    REFERENCES prepared_restore_crash_recoveries(org_id, agent_id, session_id, restore_recovery_operation_id),
  CHECK (restore_terminal_result IS NOT NULL AND ((restore_terminal_result = 'NONE' AND restore_operation_id IS NULL AND restore_recovery_operation_id IS NULL)
    OR (restore_terminal_result = 'FINISHED' AND restore_operation_id IS NOT NULL)
    OR (restore_terminal_result = 'TRUSTED_ABORTED' AND restore_operation_id IS NOT NULL AND restore_recovery_operation_id IS NOT NULL))),
  CHECK (transport = 'tcp://127.0.0.1:' || CAST(known_host_port AS TEXT)),
  CHECK (updated_at_ms >= created_at_ms),
  CHECK ((known_container_id IS NULL AND observed_running IS NULL AND observed_paused IS NULL AND observed_container_binding_digest IS NULL) OR (known_container_id IS NOT NULL AND observed_running IS NOT NULL AND observed_paused IS NOT NULL AND observed_container_binding_digest IS NOT NULL AND observed_paused = 0)),
  CHECK ((state = 'CLAIMED' AND known_container_id IS NULL AND observed_running IS NULL AND observed_paused IS NULL AND observed_container_binding_digest IS NULL AND compute_removed_at_ms IS NULL AND residue_removed_at_ms IS NULL AND completed_at_ms IS NULL)
    OR (state = 'BOUND' AND known_container_id IS NOT NULL AND observed_running IS NOT NULL AND observed_paused IS NOT NULL AND observed_container_binding_digest IS NOT NULL AND observed_paused = 0 AND compute_removed_at_ms IS NULL AND residue_removed_at_ms IS NULL AND completed_at_ms IS NULL)
    OR (state = 'COMPUTE_REMOVED' AND compute_removed_at_ms IS NOT NULL AND residue_removed_at_ms IS NULL AND completed_at_ms IS NULL)
    OR (state = 'RESIDUE_REMOVED' AND compute_removed_at_ms IS NOT NULL AND residue_removed_at_ms IS NOT NULL AND completed_at_ms IS NULL)
    OR (state = 'COMPLETED' AND compute_removed_at_ms IS NOT NULL AND residue_removed_at_ms IS NOT NULL AND completed_at_ms IS NOT NULL)),
  CHECK ((compute_removed_at_ms IS NULL OR compute_removed_at_ms >= created_at_ms) AND (residue_removed_at_ms IS NULL OR residue_removed_at_ms >= compute_removed_at_ms) AND (completed_at_ms IS NULL OR completed_at_ms >= residue_removed_at_ms))
) STRICT, WITHOUT ROWID`),
  object("trigger", "prepared_route_startup_cleanup_routes_no_replace", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_no_replace
BEFORE INSERT ON prepared_route_startup_cleanup_routes
WHEN EXISTS (SELECT 1 FROM prepared_route_startup_cleanup_routes AS occupied WHERE (NEW.recovery_operation_id IS NOT NULL AND occupied.recovery_operation_id IS NEW.recovery_operation_id AND NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.recovery_operation_id IS NOT NULL AND occupied.recovery_operation_id IS NEW.recovery_operation_id AND NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id)
  OR (NEW.recovery_operation_id IS NOT NULL AND occupied.recovery_operation_id IS NEW.recovery_operation_id AND NEW.ordinal IS NOT NULL AND occupied.ordinal IS NEW.ordinal))
BEGIN SELECT RAISE(ABORT, 'startup authority occupied identity cannot be replaced'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_identity_immutable", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_identity_immutable
BEFORE UPDATE ON prepared_route_startup_cleanup_routes
WHEN NEW.recovery_operation_id IS NOT OLD.recovery_operation_id
  OR NEW.ordinal IS NOT OLD.ordinal
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.workspace_manifest_id IS NOT OLD.workspace_manifest_id
  OR NEW.workspace_revision IS NOT OLD.workspace_revision
  OR NEW.restore_operation_id IS NOT OLD.restore_operation_id
  OR NEW.restore_recovery_operation_id IS NOT OLD.restore_recovery_operation_id
  OR NEW.restore_terminal_result IS NOT OLD.restore_terminal_result
  OR NEW.image_digest IS NOT OLD.image_digest
  OR NEW.label_set_digest IS NOT OLD.label_set_digest
  OR NEW.label_set_json IS NOT OLD.label_set_json
  OR NEW.mount_set_digest IS NOT OLD.mount_set_digest
  OR NEW.transport IS NOT OLD.transport
  OR NEW.endpoint_ref IS NOT OLD.endpoint_ref
  OR NEW.bootstrap_mount_source IS NOT OLD.bootstrap_mount_source
  OR NEW.bootstrap_mount_destination IS NOT OLD.bootstrap_mount_destination
  OR NEW.bootstrap_mount_rw IS NOT OLD.bootstrap_mount_rw
  OR NEW.skills_mount_source IS NOT OLD.skills_mount_source
  OR NEW.skills_mount_destination IS NOT OLD.skills_mount_destination
  OR NEW.skills_mount_rw IS NOT OLD.skills_mount_rw
  OR NEW.workspace_mount_source IS NOT OLD.workspace_mount_source
  OR NEW.workspace_mount_destination IS NOT OLD.workspace_mount_destination
  OR NEW.workspace_mount_rw IS NOT OLD.workspace_mount_rw
  OR NEW.known_container_name IS NOT OLD.known_container_name
  OR NEW.known_host_ip IS NOT OLD.known_host_ip
  OR NEW.known_host_port IS NOT OLD.known_host_port
  OR NEW.known_guest_port IS NOT OLD.known_guest_port
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.known_container_id IS NOT NULL AND NEW.known_container_id IS NOT OLD.known_container_id)
  OR (OLD.observed_running IS NOT NULL AND NEW.observed_running IS NOT OLD.observed_running)
  OR (OLD.observed_paused IS NOT NULL AND NEW.observed_paused IS NOT OLD.observed_paused)
  OR (OLD.observed_container_binding_digest IS NOT NULL AND NEW.observed_container_binding_digest IS NOT OLD.observed_container_binding_digest)
  OR (OLD.compute_removed_at_ms IS NOT NULL AND NEW.compute_removed_at_ms IS NOT OLD.compute_removed_at_ms)
  OR (OLD.residue_removed_at_ms IS NOT NULL AND NEW.residue_removed_at_ms IS NOT OLD.residue_removed_at_ms)
  OR (OLD.completed_at_ms IS NOT NULL AND NEW.completed_at_ms IS NOT OLD.completed_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup source identity is immutable'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_retained", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_retained
BEFORE DELETE ON prepared_route_startup_cleanup_routes
BEGIN SELECT RAISE(ABORT, 'startup authority is retained'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_birth_shape", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_birth_shape
BEFORE INSERT ON prepared_route_startup_cleanup_routes
WHEN NOT (NEW.state IN ('CLAIMED', 'BOUND') AND NEW.created_at_ms = NEW.updated_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup authority has an invalid birth state'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_state_transition", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_state_transition
BEFORE UPDATE ON prepared_route_startup_cleanup_routes
WHEN NOT ((OLD.state = 'CLAIMED' AND NEW.state = 'BOUND') OR (OLD.state IN ('CLAIMED', 'BOUND') AND NEW.state = 'COMPUTE_REMOVED') OR (OLD.state = 'COMPUTE_REMOVED' AND NEW.state = 'RESIDUE_REMOVED') OR (OLD.state = 'RESIDUE_REMOVED' AND NEW.state = 'COMPLETED'))
BEGIN SELECT RAISE(ABORT, 'startup authority transition is not monotonic'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_late_container_binding", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_late_container_binding
BEFORE UPDATE ON prepared_route_startup_cleanup_routes
WHEN (NEW.known_container_id IS NOT OLD.known_container_id OR NEW.observed_running IS NOT OLD.observed_running OR NEW.observed_paused IS NOT OLD.observed_paused OR NEW.observed_container_binding_digest IS NOT OLD.observed_container_binding_digest)
  AND NOT (OLD.state = 'CLAIMED' AND NEW.state = 'BOUND')
BEGIN SELECT RAISE(ABORT, 'cleanup may bind late compute only before removal'); END`),
  object("table", "startup_orphan_recovery", "startup_orphan_recovery", `CREATE TABLE startup_orphan_recovery (
  orphan_recovery_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(orphan_recovery_operation_id AS BLOB)) = 36 AND instr(orphan_recovery_operation_id, char(0)) = 0 AND orphan_recovery_operation_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(reason AS BLOB)) BETWEEN 1 AND 4096 AND instr(reason, char(0)) = 0),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  route_id TEXT COLLATE BINARY NOT NULL,
  generation INTEGER NOT NULL CHECK (generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  expected_startup_binding_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(expected_startup_binding_digest AS BLOB)) = 64 AND expected_startup_binding_digest NOT GLOB '*[^0-9a-f]*' AND instr(expected_startup_binding_digest, char(0)) = 0),
  observed_container_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(observed_container_id AS BLOB)) = 64 AND observed_container_id NOT GLOB '*[^0-9a-f]*' AND instr(observed_container_id, char(0)) = 0),
  observed_container_binding_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(observed_container_binding_digest AS BLOB)) = 64 AND observed_container_binding_digest NOT GLOB '*[^0-9a-f]*' AND instr(observed_container_binding_digest, char(0)) = 0),
  observed_running INTEGER NOT NULL CHECK (observed_running IN (0, 1)),
  observed_paused INTEGER NOT NULL CHECK (observed_paused = 0),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('BOUND', 'REMOVED', 'ABSENT')),
  bound_at_ms INTEGER NOT NULL CHECK (bound_at_ms >= 0),
  finished_at_ms INTEGER CHECK (finished_at_ms IS NULL OR finished_at_ms >= 0),
  rotate_operation_id TEXT COLLATE BINARY,
  rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal >= 1),
  rotate_scope_claim_id TEXT COLLATE BINARY,
  rotate_scope_claim_epoch INTEGER CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch >= 1),
  rotate_scope_id TEXT COLLATE BINARY,
  rotate_scope_claim_kind TEXT COLLATE BINARY,
  rotate_scope_claim_shape TEXT COLLATE BINARY,
  rotate_immutable_request_digest TEXT COLLATE BINARY,
  rotate_child_kind TEXT COLLATE BINARY,
  rotate_child_authority_id TEXT COLLATE BINARY,
  rotate_creator_executor_epoch INTEGER CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch >= 1),
  rotate_creator_deployment_epoch INTEGER CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch >= 1),
  rotate_immutable_child_digest TEXT COLLATE BINARY,
  PRIMARY KEY (orphan_recovery_operation_id),
  UNIQUE (org_id, agent_id, session_id, orphan_recovery_operation_id),
  UNIQUE (route_id, observed_container_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, route_id)
    REFERENCES prepared_route_startups(org_id, agent_id, session_id, route_id),
  FOREIGN KEY (batch_id)
    REFERENCES route_batches(batch_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest, rotate_creator_executor_epoch, rotate_creator_deployment_epoch, rotate_immutable_child_digest)
    REFERENCES fleet_rotate_child_ref(operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id, immutable_request_digest, creator_executor_epoch, creator_deployment_epoch, immutable_child_digest)
    DEFERRABLE INITIALLY DEFERRED,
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
      AND rotate_child_kind COLLATE BINARY = 'STARTUP_ORPHAN_RECOVERY'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(orphan_recovery_operation_id AS BLOB))
    ),
  CHECK ((state = 'BOUND' AND finished_at_ms IS NULL) OR (state IN ('REMOVED', 'ABSENT') AND finished_at_ms IS NOT NULL AND finished_at_ms >= bound_at_ms))
) STRICT`),
  object("trigger", "startup_orphan_recovery_no_replace", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_no_replace
BEFORE INSERT ON startup_orphan_recovery
WHEN EXISTS (SELECT 1 FROM startup_orphan_recovery AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.orphan_recovery_operation_id IS NOT NULL AND occupied.orphan_recovery_operation_id IS NEW.orphan_recovery_operation_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.orphan_recovery_operation_id IS NOT NULL AND occupied.orphan_recovery_operation_id IS NEW.orphan_recovery_operation_id)
  OR (NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id AND NEW.observed_container_id IS NOT NULL AND occupied.observed_container_id IS NEW.observed_container_id))
BEGIN SELECT RAISE(ABORT, 'startup authority occupied identity cannot be replaced'); END`),
  object("trigger", "startup_orphan_recovery_storage_positive", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_storage_positive
AFTER INSERT ON startup_orphan_recovery
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'startup private storage rowid must be positive'); END`),
  object("trigger", "startup_orphan_recovery_identity_immutable", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_identity_immutable
BEFORE UPDATE ON startup_orphan_recovery
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.orphan_recovery_operation_id IS NOT OLD.orphan_recovery_operation_id
  OR NEW.service_principal_id IS NOT OLD.service_principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.reason IS NOT OLD.reason
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.expected_startup_binding_digest IS NOT OLD.expected_startup_binding_digest
  OR NEW.observed_container_id IS NOT OLD.observed_container_id
  OR NEW.observed_container_binding_digest IS NOT OLD.observed_container_binding_digest
  OR NEW.observed_running IS NOT OLD.observed_running
  OR NEW.observed_paused IS NOT OLD.observed_paused
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.bound_at_ms IS NOT OLD.bound_at_ms
  OR (OLD.finished_at_ms IS NOT NULL AND NEW.finished_at_ms IS NOT OLD.finished_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup source identity is immutable'); END`),
  object("trigger", "startup_orphan_recovery_retained", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_retained
BEFORE DELETE ON startup_orphan_recovery
BEGIN SELECT RAISE(ABORT, 'startup authority is retained'); END`),
  object("trigger", "startup_orphan_recovery_birth_shape", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_birth_shape
BEFORE INSERT ON startup_orphan_recovery
WHEN NOT (NEW.state = 'BOUND')
BEGIN SELECT RAISE(ABORT, 'startup authority has an invalid birth state'); END`),
  object("trigger", "startup_orphan_recovery_state_transition", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_state_transition
BEFORE UPDATE ON startup_orphan_recovery
WHEN NOT (OLD.state = 'BOUND' AND NEW.state IN ('REMOVED', 'ABSENT'))
BEGIN SELECT RAISE(ABORT, 'startup authority transition is not monotonic'); END`),
  object("trigger", "prepared_route_startups_observation_phase", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_observation_phase
BEFORE UPDATE ON prepared_route_startups
WHEN ((NEW.container_id IS NOT OLD.container_id OR NEW.allocation_observed_at_ms IS NOT OLD.allocation_observed_at_ms OR NEW.allocation_running IS NOT OLD.allocation_running OR NEW.allocation_paused IS NOT OLD.allocation_paused OR NEW.allocation_binding_digest IS NOT OLD.allocation_binding_digest OR NEW.health_deadline_at_ms IS NOT OLD.health_deadline_at_ms)
  AND NOT (OLD.phase = 'INTENDED' AND NEW.phase = 'ALLOCATED'))
  OR ((NEW.health_authenticated IS NOT OLD.health_authenticated OR NEW.health_observation_json IS NOT OLD.health_observation_json OR NEW.health_observation_digest IS NOT OLD.health_observation_digest OR NEW.health_observed_at_ms IS NOT OLD.health_observed_at_ms OR NEW.health_running IS NOT OLD.health_running OR NEW.health_paused IS NOT OLD.health_paused OR NEW.health_binding_digest IS NOT OLD.health_binding_digest)
  AND NOT (OLD.phase = 'ALLOCATED' AND NEW.phase = 'HEALTHY'))
BEGIN SELECT RAISE(ABORT, 'startup observations belong to their exact allocation or Health transition'); END`),
  object("trigger", "prepared_route_startups_timestamp_monotonic", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_timestamp_monotonic
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.updated_at_ms < OLD.updated_at_ms
BEGIN SELECT RAISE(ABORT, 'startup update time cannot decrease'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_timestamp_monotonic", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_timestamp_monotonic
BEFORE UPDATE ON prepared_route_startup_cleanup_operations
WHEN NEW.updated_at_ms < OLD.updated_at_ms
BEGIN SELECT RAISE(ABORT, 'startup update time cannot decrease'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_timestamp_monotonic", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_timestamp_monotonic
BEFORE UPDATE ON prepared_route_startup_cleanup_routes
WHEN NEW.updated_at_ms < OLD.updated_at_ms
BEGIN SELECT RAISE(ABORT, 'startup update time cannot decrease'); END`),
]);
export const SESSION_STARTUP_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-startup-v12",
  install(sql: PublicationMutationSql): void {
    for (const object of SESSION_STARTUP_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});
```

### src/platform/session-fleet-up-v12-first-graph.test.ts

`[V]` SHA-256 `e2efb5c175cd4822eeed80101a4940f40834c31056e992ec69528d4b11451f45`; 197 LF / 20015 bytes.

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
      if(variant==="wrong-deployment")route.deployment_epoch=2;
      if(variant==="expired-before-route")await expireClaim();
      if(["wrong-deployment","stale-config","missing-claim","wrong-up-child","expired-before-route"].includes(variant)){
        assert.throws(()=>insert("route_generations",route),
          variant==="wrong-deployment"||variant==="stale-config"?/route birth requires current product C and deployment/u:/Fleet route requires a current claim for this batch/u);
        rollbackAndCheck();return;
      }
      insert("route_generations",route);
      db.prepare("UPDATE platform_session_execution SET lifecycle_state='RESTORING',prepared_route_id=?,next_generation=2,row_version=row_version+1,updated_at_ms=max(updated_at_ms,"+NOW+") WHERE org_id=? AND agent_id=? AND session_id=?").run(routeId,S.org_id,S.agent_id,S.session_id);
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
