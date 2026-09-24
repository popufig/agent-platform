# Stage-4 route birth currentness drafting archive

**Status:** `[V] ISOLATED PHYSICAL DRAFT / [U] COMPLETE ANNEX AND IMPLEMENTATION REMAIN`

## Authority and scope

`[V]` Decisions #60/#62 authorize this isolated physical-parent closure, not Stage-8/9 behavior or skipping
the complete-annex review. The affected authority is control-plane Session/Agent/configuration/deployment
and Fleet command ownership. No sandbox value grants it. The complete route schema, its real-parent tests
and test-only setup are drafted at `/tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime`; repository runtime remains unchanged.

`[V]` `docs/specs/route-turn-authority.md:2079`, `:2182`, `:5425` and `:5561` require product ACTIVE, exact
current sealed C, atomic first-child authority and current deployment/owner leases. Three new reject-only
BEFORE INSERT triggers implement the selected birth checks:

- `route_generations_product_current`: exact Session and Agent ACTIVE, Agent-current C with both digests,
  and current singleton deployment epoch. The predicates apply to every route branch.
- `route_generations_fleet_claim_current`: the current RUNNING claim for the exact Fleet scope, unexpired by
  database time and owned in the current deployment. UP must name this initial batch and exact successor
  scope epoch; ROTATE must have its exact current operation/claim pair and binding triple.
- `route_batches_fleet_claim_current`: repeat current claim validation at batch birth and additionally
  bind the batch explicit claim id/epoch/kind/shape and rotate operation.

`[V]` The shared private SQL renderer only emits those literal schema predicates; it is not an exported
reader, query runner or runtime authority API. No row-changing trigger, table, provider, opener or publisher
is added. It deliberately does not require a future common/concrete ref already exist at route birth; this
preserves the accepted deferred UP cycle and concrete-first/ref-second rotate order. Existing composite
FKs still close those refs at COMMIT. Rotate executor/claim epochs, deployment, owner and deadline must agree,
while their verifiers remain distinct, as required by the accepted paired-owner contract. Creator deployment
is not incorrectly required to equal a later recovery deployment.

## Tests-first evidence

`[R]` Before these guards, both native engines admitted each wrong route birth statement: future deployment,
retained but stale configuration, missing claim, wrong UP first child, and expired claim. They also admitted
batch birth after the claim expired between route and batch. This is twelve intended statement-boundary
failures, not a claim that every prefix could previously COMMIT. Sixteen existing success/rollback controls
remained passing. The RED JSON retains exact preimage source/test/setup bytes and their hashes.

`[V]` The stale-C test publishes two distinct configurations through the existing real R/configuration
writer, creates the complete B1 Session under current C2, and publishes a canonical one-member A-local binding
whose retained member is C1. Both full C parents exist, so missing parents cannot mask the route-currentness
check. The test explicitly checks versions 1/2, two retained rows and different digests. This local A setup
does not close Stage-6 publication-currentness prerequisites. No frozen R/P/A runtime source is changed.

`[V]` Lease tests derive creation/deadline inside SQLite and poll that same database clock until expiry;
Node timer callbacks only schedule reads and never pronounce expiry. Final tests give the pre-expiry route
500 ms of headroom and bound database-time polling to 200 five-ms pauses. Positive, missing-startup, wrong
ordinal and five injected-fault schedules remain. Real first-graph checks pass 28/28 across both engines.

`[V]` Six additional exact-trigger-expression cases cover every current-product correlation, inactive
Session/Agent, absent current-C selector, UP claim identity/epoch/deadline, and all rotate-operation tuple
fields including distinct verifier semantics. They use CTE values, not fabricated physical parent tables.
`[U]` Frozen R remains ACTIVE-only/birth-only, so these ARCHIVED cases are expression evidence, not a real
archive workflow. ROTATE and Session-local paths still require their complete real transaction schedules.

## Exact measurements and limitations

- `[V]` `docs/research/stage-04-route-currentness-drafting-red-20260910.json`: SHA-256 `0416a9b981ace6bb280b0428b772c422977a428518eecf7b7303d8f36fd59ecf`; 117448 bytes.
- `[V]` `docs/research/stage-04-route-currentness-drafting-evidence-20260910.json`: SHA-256 `6afa2e07671b24a9d8b1acb513ed058ba5b983502b525c3ca9494f7b98a26727`; 158894 bytes.
- `[V]` `docs/research/stage-04-route-currentness-final-drafting-evidence-20260910.json`: SHA-256 `9a1e97d2a57fff1a56eb71285363374656461b65f34b6ad3f00e01dbf635735d`; 158926 bytes.

`[V]` Final combined fourteen test files pass 297/297, no skips/todos, and strict typecheck exits zero.
Full two-driver discovery reports 491 explicit objects / 76 tables, zero inventory DML, zero missing FK
parents or BINARY key gaps, and 228 compiled table-operation programs on each engine. Raw inventory:
`/tmp/agent-platform-stage4-successor-20260910.RO2F50/inventory-route-currentness.json`, SHA-256 `c1e72223c46ff0737d4dbfaa1f5ad9c47b761d3ce142605e3471b49da203f9b5`, 2844965 bytes. The previous 488-object record remains historical.

`[U]` These are current birth checks, not continuous permission proof. Batch-member revalidation and
activation/current-pointer/terminal reverse guards, complete source/purpose/reconciliation closure, generation
allocation ordering across Fleet/lazy/recovery, full capture schedules, B1/B2/B3/carrier/manifest repairs and
exact-layout benchmark remain. Operational handle possession, independent rotate verifiers supplied by a
caller, observation codecs, side effects and unknown-COMMIT recovery are not proved by raw-SQL birth tests.
Stage-6 current-C/ACTIVE/publication/selector prerequisite ownership and Stage-8/9 workflow boundaries remain.

## Adversarial review

- `[V]` A valid old C parent could mask stale authority: real C1/C2 publication now isolates the currentness refusal.
- `[V]` Checking the claim only at route birth missed later lease expiry: both birth sites independently check database time.
- `[V]` A wrong same-scope UP child could borrow the claim: initial batch identity and accepted-epoch successor are checked.
- `[V]` Requiring common refs too early could break concrete-first rotate: guards consult the existing owner pair and leave ref totality deferred.
- `[V]` Equating rotate verifiers would reject valid paired capabilities: a distinct-verifier control passes; equal-verifier and every owner/binding-field drift fail the predicate.

`[U]` Next continue the complete coupled physical annex, especially lifecycle/purpose/reconciliation and
batch/current-pointer reverse closure, then remaining real capture/B1/B2/B3/carrier/manifest/benchmark gates.
No Stage-4 completion receipt or Stage-5 advance is justified. The sole complete-annex Opus review is unused,
no external reviewer is running, and the original full goal stays active without a Boss-input gate.

## Complete current draft files

### src/platform/session-route-v12-schema.ts

`[V]` SHA-256 `b709142eeea979e71002af06527d15128d763f8ab3861e17831c71f76eedb8dc`; 550 LF / 40629 bytes.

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

`[V]` SHA-256 `d7c90c49d272de26f04ab69c297db83108ce57a4c727557dc465eba41c3cdc8c`; 116 LF / 12837 bytes.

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
      db.prepare("UPDATE platform_session_execution SET next_generation=2,row_version=row_version+1,updated_at_ms=max(updated_at_ms,"+NOW+") WHERE org_id=? AND agent_id=? AND session_id=?").run(S.org_id,S.agent_id,S.session_id);
      const route:Row={...S,...C,route_id:routeId,generation:1,sandbox_instance_id:instanceId,scope_kind:"FLEET",batch_kind:"FLEET",scope_id:scope,scope_epoch:1,batch_id:batchId,batch_member_ordinal:0,session_lazy_startup_id:null,failed_recovery_operation_id:null,binding_id:binding.bindingId,binding_digest:binding.bindingDigest,binding_publication_epoch:1,binding_member_ordinal:0,deployment_epoch:1,sandbox_profile_id:null,sandbox_profile_digest:null,host_id:"test-host",host_boot_id:"test-boot",endpoint_ref:"test-endpoint",activation_secret_hash:Buffer.alloc(32,2),state:"PREPARED",created_at_ms:time,published_at_ms:null,retired_at_ms:null};
      if(variant==="wrong-deployment")route.deployment_epoch=2;
      if(variant==="expired-before-route")await expireClaim();
      if(["wrong-deployment","stale-config","missing-claim","wrong-up-child","expired-before-route"].includes(variant)){
        assert.throws(()=>insert("route_generations",route),
          variant==="wrong-deployment"||variant==="stale-config"?/route birth requires current product C and deployment/u:/Fleet route requires a current claim for this batch/u);
        rollbackAndCheck();return;
      }
      insert("route_generations",route);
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

### src/platform/session-authority-v12-real-session-test-support.ts

`[V]` SHA-256 `b8e1835a8e7ecf818ca47f48748b25a4ed58f8ff678dcc73c8d33bbaffc8f448`; 107 LF / 11850 bytes.

```typescript
/** Test-only complete B1 Session and frozen P/A setup; no production provider or abbreviated parent DDL. */
import assert from "node:assert/strict";
import type { TestContext } from "node:test";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite from "better-sqlite3";
import { SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS } from "./session-authority-v12-cross-guards.ts";
import { PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL, PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS } from "./sandbox-profile-v1.ts";
import { PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL, PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS } from "./canonical-final-v12-model-profile.ts";
import { A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT } from "../deployment-binding-authority-v4-schema.ts";
import { SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT } from "./session-proof-ledger-v12-schema.ts";
import { SESSION_EXECUTION_V12_SCHEMA_FRAGMENT } from "./session-execution-v12-schema.ts";
import { B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT } from "./session-genesis-v12.ts";
import { SESSION_MUTATION_V12_SCHEMA_FRAGMENT } from "./session-mutation-v12-schema.ts";
import { SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT } from "./session-interaction-event-v12-schema.ts";
import { SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT } from "./session-tree-navigation-v12-schema.ts";
import { SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_FRAGMENT } from "./session-transcript-action-v12-schema.ts";
import { ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT } from "./assertion-consumption-v12.ts";
import { ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT } from "./ordinary-admin-mutation-purposes-v12-schema.ts";
import { SESSION_ROUTE_V12_SCHEMA_FRAGMENT } from "./session-route-v12-schema.ts";
import { SESSION_LIFECYCLE_V12_SCHEMA_FRAGMENT } from "./session-lifecycle-v12-schema.ts";
import { SESSION_STARTUP_V12_SCHEMA_FRAGMENT } from "./session-startup-v12-schema.ts";
import { SESSION_WORKSPACE_V12_SCHEMA_FRAGMENT } from "./session-workspace-v12-schema.ts";
import { SESSION_RETIREMENT_V12_SCHEMA_FRAGMENT } from "./session-retirement-v12-schema.ts";
import type { PublicationMutationSql } from "./control-plane-publication-kernel.ts";
import type { AuthoritySchemaSqlV12 } from "../scope-command-authority-schema-v12.ts";
import { installRotateAuthoritySchemaV12 } from "../rotate-authority-schema-v12.ts";
import { installScopeClaimRecoveryAuthoritySchemaV12 } from "../scope-claim-recovery-authority-schema-v12.ts";

const fragments=[SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT,
  SESSION_EXECUTION_V12_SCHEMA_FRAGMENT,B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT,SESSION_MUTATION_V12_SCHEMA_FRAGMENT,
  SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT,SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT,
  SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_FRAGMENT,ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT,
  ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT,SESSION_ROUTE_V12_SCHEMA_FRAGMENT,
  SESSION_LIFECYCLE_V12_SCHEMA_FRAGMENT,SESSION_STARTUP_V12_SCHEMA_FRAGMENT,SESSION_WORKSPACE_V12_SCHEMA_FRAGMENT,
  SESSION_RETIREMENT_V12_SCHEMA_FRAGMENT];

import { createB1RealParentContext } from "./session-genesis-v12-real-parent-test-support.ts";
import { SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL } from "./session-execution-v12-schema.ts";
type Value=string|bigint|number|Uint8Array|null;
type Row=Record<string,Value>;
import { createCanonicalFinalV12SandboxProfile } from "./sandbox-profile-v1.ts";
import { loadCanonicalFinalV12ModelProfile } from "./canonical-final-v12-model-profile.ts";

export async function createRealSessionGraphV12(t: TestContext, driver: "node:sqlite" | "better-sqlite3", configurationCount: 1 | 2 = 1) {
  const h=await createB1RealParentContext(t,configurationCount),r=h.genesis,o=r.operation,c=h.context;
  const db=driver==="node:sqlite"?new DatabaseSync(h.databasePath):new BetterSqlite(h.databasePath);
  try {
        db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF; PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF");
        const publication:PublicationMutationSql={execute(sql,bindings=[]){assert.deepEqual(bindings,[]);db.exec(sql);},queryOne(){assert.fail("no fabricated read");},queryAll(){assert.fail("no fabricated read");},withSavepoint(){assert.fail("no fabricated transaction");}};
        for(const fragment of fragments)fragment.install(publication);
        for(const sql of [PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL,...PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS,PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL,...PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS,...A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT])db.exec(sql);
        const facade:AuthoritySchemaSqlV12={exec(sql){db.exec(sql);},prepare(sql){const q=db.prepare(sql);return{all(...bindings){return q.all(...bindings) as Row[];},get(...bindings){return q.get(...bindings) as Row|undefined;}};}};
        installRotateAuthoritySchemaV12(facade);installScopeClaimRecoveryAuthoritySchemaV12(facade);
        for(const object of SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS)db.exec(object.sql);
        assert.ok(db.prepare("SELECT 1 FROM sqlite_schema WHERE name='web_session_bindings_session_authority_complete'").get(),"frozen R guard remains required");
        function all(sql:string,bindings:readonly Value[]=[]):Row[]{
          const q=db.prepare(sql);if("setReadBigInts" in q)q.setReadBigInts(true);else q.safeIntegers(true);
          return q.all(...bindings) as Row[];
        }
        function insert(table:string,row:Row,clock=false){
          const databaseTime=(name:string)=>table==="platform_session_execution"&&name==="updated_at_ms";
          const columns=Object.keys(row),values:string[]=columns.map(name=>databaseTime(name)?SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL:"?");
          if(clock){columns.push("committed_at_ms");values.push("CAST(unixepoch('subsec') * 1000 AS INTEGER)");}
          db.prepare(`INSERT INTO ${table} (${columns.join(",")}) VALUES (${values.join(",")})`).run(...Object.entries(row).filter(([name])=>!databaseTime(name)).map(([,value])=>value));
        }
        const S={org_id:r.orgId,agent_id:r.agentId,session_id:r.sessionId};
        const web={application_id:r.applicationId,installation_id:r.installationId,conversation_id:r.conversationId};
        const C={config_version:r.configVersion,configuration_digest:Buffer.from(r.configurationDigest).toString("hex"),resolved_bundle_digest:Buffer.from(r.resolvedBundleDigest).toString("hex")};
        db.exec("BEGIN IMMEDIATE");
        insert("web_registry_write_operations",{...S,...web,operation_id:o.operationId,auth_session_id:r.request.authSessionId,actor_id:r.request.actorId,
          authorizing_action:"SESSION_CREATE",fact_kind:"SESSION_BINDING",canonical_request_bytes:o.requestCanonicalBytes,canonical_request_digest:o.requestDigest,
          assertion_id:o.assertionId,audit_event_id:o.auditEventId,trace_id:o.traceId,executor_service_principal_id:c.servicePrincipalId,
          issued_at_ms:o.issuedAtMs,expires_at_ms:o.expiresAtMs,...C,session_binding_fact_operation_id:o.operationId},true);
        const time=all("SELECT committed_at_ms FROM web_registry_write_operations WHERE operation_id=?",[o.operationId])[0]!.committed_at_ms;
        assert.equal(typeof time,"bigint");const birthTime=time as bigint;
        insert("platform_actor_assertions",{...S,...web,assertion_id:o.assertionId,auth_session_id:r.request.authSessionId,actor_id:r.request.actorId,
          write_operation_id:o.operationId,action:"SESSION_CREATE",authorization_plane:"INTERACTION",authorizing_action:"SESSION_CREATE",
          matched_subject_kind:"ROLE",matched_subject_issuer:c.issuer,matched_subject_id:c.roleSubjectId,authorization_revision:1n,
          conversation_revision:1n,conversation_agent_revision:1n,interaction_grant_revision:1n,trace_id:o.traceId,expires_at_ms:o.expiresAtMs,created_at_ms:birthTime});
        insert("platform_sessions",{...S,title:r.title,status:"ACTIVE",created_config_version:r.configVersion,created_configuration_digest:C.configuration_digest,
          created_resolved_bundle_digest:C.resolved_bundle_digest,created_by_actor_id:r.request.actorId,created_by_actor_assertion_id:o.assertionId,created_trace_id:o.traceId,created_at_ms:birthTime});
        insert("platform_session_transcript_versions",{...S,transcript_version:0n,committed_transcript_head:null,publication_mutation_id:null});
        insert("platform_session_workspace_versions",{...S,workspace_version:0n,workspace_manifest_id:null,workspace_state:"ABSENT",publication_mutation_id:null});
          insert("platform_session_execution",{...S,lifecycle_state:"NEW",prepared_route_id:null,current_route_id:null,current_generation:null,next_generation:1n,
            admission_state:"OPEN",last_lifecycle_reconciliation_id:null,current_turn_id:null,current_admin_operation_id:null,committed_transcript_head:null,
            transcript_version:0n,workspace_manifest_id:null,workspace_version:0n,cwd:"/workspace",agent_env_json:"{}",row_version:0n,updated_at_ms:birthTime});
          const scopeTime=birthTime;
          insert("route_scopes",{...S,scope_id:"session-lazy:"+[r.orgId,r.agentId,r.sessionId].map(v=>Buffer.from(v).toString("hex").toUpperCase()).join(":"),
            scope_kind:"SESSION_LAZY",epoch:0n,state:"IDLE",current_batch_id:null,next_command_claim_epoch:1n,created_at_ms:scopeTime,updated_at_ms:scopeTime});
          insert("platform_workspace_generation_allocators",{...S,next_manifest_generation:1n,created_at_ms:birthTime});
        insert("platform_actor_audit_events",{...S,...web,audit_event_id:o.auditEventId,actor_assertion_id:o.assertionId,write_operation_id:o.operationId,
          audit_action:"SESSION_CREATED",actor_id:r.request.actorId,executor_service_principal_id:c.servicePrincipalId,trace_id:o.traceId,created_at_ms:birthTime,...C});
        const bind=()=>insert("web_session_bindings",{...S,...web,write_operation_id:o.operationId});
    bind();assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
    db.exec("BEGIN IMMEDIATE");
    const image="registry.example/agent-runtime@sha256:"+"a".repeat(64);
    const sandbox=createCanonicalFinalV12SandboxProfile({configuredImageReference:image,resourceLimits:{commandDurationMs:30000,cpuMillis:1000,memoryBytes:536870912,outputBytesMax:1048576,pidsMax:256,turnDurationMs:120000,workspaceBytesMax:1073741824,workspaceFilesMax:100000}});
    const model=loadCanonicalFinalV12ModelProfile({CRS_BASE_URL:"https://relay.example.test/openai/v1",AGENT_MODEL:"gpt-5.6-sol",AGENT_EFFORT:"high"});
    db.prepare("INSERT INTO platform_sandbox_profiles VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)").run(sandbox.sandboxProfileId,sandbox.sandboxProfileDigest,"DOCKER_PREVIEW",image,sandbox.baseImageDigest,sandbox.resourceLimitsDigest,sandbox.networkPolicyDigest,sandbox.guestContractDigest,sandbox.canonicalProfileBytes,c.servicePrincipalId,"seed","scope-test",0);
    db.prepare("INSERT INTO platform_authority_state_model_profile VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").run(model.profileDigest,model.canonicalBytes,model.source.provider,model.source.api,model.source.baseUrl,model.source.modelId,model.source.effort,1,"text",400000,128000,c.servicePrincipalId,"seed","scope-test",0);
    db.prepare("INSERT INTO platform_authority_state(singleton,deployment_epoch,model_profile_digest,active_sandbox_profile_id,active_sandbox_profile_digest,updated_at_ms) VALUES (1,1,?,?,?,0)").run(model.profileDigest,sandbox.sandboxProfileId,sandbox.sandboxProfileDigest);
    assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
    return {db,all,insert,S,C,r,c,model,sandbox,image,databasePath:h.databasePath};
  } catch (error) {
    if(db instanceof DatabaseSync?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();throw error;
  }
}
```

### src/platform/session-genesis-v12-real-parent-test-support.ts

`[V]` SHA-256 `dfb6028bc999bd7820b216a2cdc1332e16ca1c94736d2cdfa6db7f696884b3d2`; 791 LF / 39902 bytes.

```typescript
/** Test-only current Stage-3 real R preparation, not the excluded historical Agent/Grant providers. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { type TestContext } from "node:test";
import { DatabaseSync, type StatementSync } from "node:sqlite";
import BetterSqlite3 from "better-sqlite3";

import type { AgentConfigurationV1 } from "./agent-config-v1.ts";
import {
  createRegistryAgentConfigurationOperationsV12,
  type RegistryAgentConfigurationOperationsFactoryInputV12,
  type RegistryPublishAgentConfigurationInputV12,
} from "./registry-agent-configuration-v12-operations.ts";
import type { RegistryAgentAssetResolverPortV12 } from "./registry-agent-assets-v12-operations.ts";
import {
  installRegistryAdminPolicyV12PublicationContribution,
} from "./registry-admin-policy-v12-publication-contribution.ts";
import type {
  PublicationBindings,
  PublicationMutationSql,
} from "./control-plane-publication-kernel.ts";
import {
  RegistryWriterErrorV12,
  type RegistryActorFactIntegrityPortV12,
  type RegistryAuthenticatedRequestAcceptorV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistryAuthenticatedServiceAcceptorV12,
  type RegistryAuthenticatedServiceContextV12,
  type RegistryStoredActorFactIntegrityPortV12,
  type RegistryStoredConfigurationPublicationFactV12,
  type RegistryVerifiedWriteHandleAcceptorV12,
  type RegistryVerifiedWriteHandleComparisonV12,
  type RegistryWriteHandleIssueRequestV12,
  type RegistryWriteHandleIssuerV12,
} from "./registry-admin-policy-v12.ts";

// Test-only preparation adapted from the completed Stage-3 deployment-binding-v4-authority
// test, which already consumes the current Stage-2 configuration API and full real R schema.
// This helper does not certify a production opener, request minter or publication provider.
interface RegistryAdminPolicyV12MainlineTestContext {
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly actorId: string;
  readonly authSessionId: string;
  readonly issuer: string;
  readonly servicePrincipalId: string;
  readonly groupSubjectId: string;
  readonly roleSubjectId: string;
}

interface RegistryAdminPolicyV12MainlineTestDatabase {
  readonly database: DatabaseSync;
  readonly databasePath: string;
  readonly context: RegistryAdminPolicyV12MainlineTestContext;
}

const MAINLINE_CONTEXT: RegistryAdminPolicyV12MainlineTestContext = Object.freeze({
  orgId: "org-stage2-configuration",
  applicationId: "application-stage2-configuration",
  installationId: "ins_CCCCCCCCCCCCCCCCCCCCCC",
  actorId: "act_CCCCCCCCCCCCCCCCCCCCCC",
  authSessionId: "was_CCCCCCCCCCCCCCCCCCCCCC",
  issuer: "https://identity.stage2-configuration.test",
  servicePrincipalId: "registry-stage2-configuration-test",
  groupSubjectId: "group-stage2-configuration",
  roleSubjectId: "role-stage2-configuration",
});

const createStage2SqlFacade = (database: DatabaseSync): PublicationMutationSql => {
  let savepointOrdinal = 0;
  const facade: PublicationMutationSql = {
    execute(sql: string, bindings: PublicationBindings = []): void {
      database.prepare(sql).run(...bindings);
    },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []): Row | undefined {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []): readonly Row[] {
      return database.prepare(sql).all(...bindings) as Row[];
    },
    withSavepoint<Result>(_label: string, body: (sql: PublicationMutationSql) => Result): Result {
      const name = `stage2_configuration_fixture_${savepointOrdinal++}`;
      database.exec(`SAVEPOINT ${name}`);
      try {
        const result = body(facade);
        database.exec(`RELEASE SAVEPOINT ${name}`);
        return result;
      } catch (cause) {
        try {
          database.exec(`ROLLBACK TO SAVEPOINT ${name}; RELEASE SAVEPOINT ${name}`);
        } catch (rollbackCause) {
          throw new AggregateError([cause, rollbackCause], "Stage-2 fixture savepoint cleanup failed");
        }
        throw cause;
      }
    },
  };
  return facade;
};

function seedStage2MainlineContext(database: DatabaseSync): void {
  const context = MAINLINE_CONTEXT;
  database.prepare("INSERT INTO platform_service_principals(service_principal_id) VALUES (?)")
    .run(context.servicePrincipalId);
  database.prepare(
    `INSERT INTO web_application_installations(
       org_id, application_id, installation_id, identity_ingress_key_verifier,
       created_by_service_principal_id, created_trace_id, created_at_ms
     ) VALUES (?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER))`,
  ).run(context.orgId, context.applicationId, context.installationId, new Uint8Array(32).fill(0x11), context.servicePrincipalId, "trc_CCCCCCCCCCCCCCCCCCCCCC");
  database.prepare(
    `INSERT INTO platform_actor_identities(
       org_id, actor_id, issuer, provider_subject_lookup_v2, status, row_version,
       created_by_service_principal_id, created_trace_id, created_at_ms,
       revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
     ) VALUES (?, ?, ?, ?, 'ACTIVE', 1, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER), NULL, NULL, NULL)`,
  ).run(context.orgId, context.actorId, context.issuer, new Uint8Array(32).fill(0x22), context.servicePrincipalId, "trc_DDDDDDDDDDDDDDDDDDDDDD");
  const subject = database.prepare(
    `INSERT INTO web_auth_session_subjects(
       org_id, application_id, installation_id, auth_session_id, subject_kind, subject_id
     ) VALUES (?, ?, ?, ?, ?, ?)`,
  );
  subject.run(context.orgId, context.applicationId, context.installationId, context.authSessionId, "GROUP", context.groupSubjectId);
  subject.run(context.orgId, context.applicationId, context.installationId, context.authSessionId, "ROLE", context.roleSubjectId);
  database.prepare(
    `INSERT INTO web_auth_sessions(
       org_id, application_id, installation_id, auth_session_id,
       token_digest, csrf_digest, actor_id, issuer,
       provider_issued_at_ms, provider_expires_at_ms, expires_at_ms,
       group_subject_count, role_subject_count, status, row_version,
       created_by_service_principal_id, created_trace_id, created_at_ms,
       revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?,
       CAST(unixepoch('subsec') * 1000 AS INTEGER) - 1000,
       CAST(unixepoch('subsec') * 1000 AS INTEGER) + 600000,
       CAST(unixepoch('subsec') * 1000 AS INTEGER) + 300000,
       1, 1, 'ACTIVE', 1, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER), NULL, NULL, NULL)`,
  ).run(context.orgId, context.applicationId, context.installationId, context.authSessionId, new Uint8Array(32).fill(0x33), new Uint8Array(32).fill(0x44), context.actorId, context.issuer, context.servicePrincipalId, "trc_EEEEEEEEEEEEEEEEEEEEEE");
  const insertGrant = database.prepare(
    `INSERT INTO platform_org_admin_action_grants(
       org_id, action, subject_kind, subject_issuer, subject_id, current_revision
     ) VALUES (?, ?, 'ROLE', ?, ?, 1)`,
  );
  const insertRevision = database.prepare(
    `INSERT INTO platform_org_admin_action_grant_revisions(
       org_id, action, subject_kind, subject_issuer, subject_id,
       revision, status, write_operation_id, changed_by_actor_id,
       changed_by_actor_assertion_id, changed_by_audit_event_id,
       seeded_by_service_principal_id, change_trace_id, changed_at_ms
     ) VALUES (?, ?, 'ROLE', ?, ?, 1, 'ACTIVE', NULL, NULL, NULL, NULL, ?, ?,
       CAST(unixepoch('subsec') * 1000 AS INTEGER))`,
  );
  for (const [action, traceId] of [
    ["AGENT_CREATE", "trc_FFFFFFFFFFFFFFFFFFFFFF"],
    ["AGENT_ADMIN_GRANT_MANAGE", "trc_GGGGGGGGGGGGGGGGGGGGGG"],
  ] as const) {
    insertGrant.run(context.orgId, action, context.issuer, context.roleSubjectId);
    insertRevision.run(context.orgId, action, context.issuer, context.roleSubjectId, context.servicePrincipalId, traceId);
  }
}

function createStage2Agent(database: DatabaseSync): string {
  const context = MAINLINE_CONTEXT;
  const agentId = platformId("agt_", "D");
  const operationId = platformId("rwo_", "D");
  const assertionId = platformId("asn_", "D");
  const auditEventId = platformId("aud_", "D");
  const traceId = platformId("trc_", "H");
  const requestBytes = new TextEncoder().encode("stage2-configuration-agent-create-v1");
  const requestDigest = new Uint8Array(createHash("sha256").update(requestBytes).digest());
  const now = bigintStatement(database, "SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms").get()!.now_ms as bigint;
  const expiresAt = now + 60_000n;
  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare(
      `INSERT INTO main.web_registry_write_operations(
         operation_id, org_id, application_id, installation_id, auth_session_id, actor_id,
         authorizing_action, fact_kind, canonical_request_bytes, canonical_request_digest,
         assertion_id, audit_event_id, trace_id, executor_service_principal_id,
         issued_at_ms, expires_at_ms, committed_at_ms, agent_id, agent_fact_assertion_id
       ) VALUES (?, ?, ?, ?, ?, ?, 'AGENT_CREATE', 'AGENT', ?, ?, ?, ?, ?, ?, ?, ?,
         CAST(unixepoch('subsec') * 1000 AS INTEGER), ?, ?)`,
    ).run(operationId, context.orgId, context.applicationId, context.installationId, context.authSessionId, context.actorId, requestBytes, requestDigest, assertionId, auditEventId, traceId, context.servicePrincipalId, now, expiresAt, agentId, assertionId);
    const committedAt = bigintStatement(database, "SELECT committed_at_ms FROM main.web_registry_write_operations WHERE operation_id = ?").get(operationId)!.committed_at_ms as bigint;
    database.prepare(
      `INSERT INTO main.platform_actor_assertions(
         assertion_id, org_id, auth_session_id, actor_id, write_operation_id,
         action, authorization_plane, authorizing_action, agent_id,
         matched_subject_kind, matched_subject_issuer, matched_subject_id,
         authorization_revision, trace_id, expires_at_ms, created_at_ms
       ) VALUES (?, ?, ?, ?, ?, 'AGENT_CREATE', 'ORG_ADMIN', 'AGENT_CREATE', ?, 'ROLE', ?, ?, 1, ?, ?, ?)`,
    ).run(assertionId, context.orgId, context.authSessionId, context.actorId, operationId, agentId, context.issuer, context.roleSubjectId, traceId, expiresAt, committedAt);
    database.prepare(
      `INSERT INTO main.platform_actor_audit_events(
         audit_event_id, actor_assertion_id, write_operation_id, audit_action,
         org_id, actor_id, executor_service_principal_id, trace_id, created_at_ms, agent_id
       ) VALUES (?, ?, ?, 'AGENT_CREATED', ?, ?, ?, ?, ?, ?)`,
    ).run(auditEventId, assertionId, operationId, context.orgId, context.actorId, context.servicePrincipalId, traceId, committedAt, agentId);
    database.prepare(
      `INSERT INTO main.platform_agents(
         org_id, agent_id, display_name, status, current_config_version, next_config_version,
         row_version, created_by_actor_id, created_by_actor_assertion_id,
         created_by_write_operation_id, created_trace_id, created_at_ms, updated_at_ms
       ) VALUES (?, ?, ?, 'ACTIVE', NULL, 1, 1, ?, ?, ?, ?, ?, ?)`,
    ).run(context.orgId, agentId, "Configuration Test Agent", context.actorId, assertionId, operationId, traceId, committedAt, committedAt);
    database.exec("COMMIT");
  } catch (cause) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw cause;
  }
  return agentId;
}

function createStage2MainlineTestDatabase(databasePath: string): RegistryAdminPolicyV12MainlineTestDatabase {
  const database = new DatabaseSync(databasePath, {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec("PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON; PRAGMA ignore_check_constraints = OFF; PRAGMA defer_foreign_keys = OFF; PRAGMA trusted_schema = OFF; PRAGMA journal_mode = WAL;");
  database.exec("BEGIN IMMEDIATE");
  try {
    installRegistryAdminPolicyV12PublicationContribution(createStage2SqlFacade(database));
    seedStage2MainlineContext(database);
    database.exec("COMMIT");
  } catch (cause) {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
    throw cause;
  }
  return Object.freeze({ database, databasePath, context: MAINLINE_CONTEXT });
}

function exactRecord<Result extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): Result {
  const value = Object.create(null) as Result;
  for (const [key, entry] of entries) {
    Object.defineProperty(value, key, { value: entry, enumerable: true });
  }
  return Object.freeze(value);
}

function bigintStatement(database: DatabaseSync, sql: string): StatementSync {
  const statement = database.prepare(sql);
  statement.setReadBigInts(true);
  return statement;
}

function platformId(prefix: string, character: string): string {
  return `${prefix}${character.repeat(22)}`;
}

function openFreshReadOnly(databasePath: string): DatabaseSync {
  const database = new DatabaseSync(databasePath, {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
    readOnly: true,
  });
  database.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA recursive_triggers = ON;
    PRAGMA ignore_check_constraints = OFF;
    PRAGMA defer_foreign_keys = OFF;
    PRAGMA trusted_schema = OFF;
    PRAGMA query_only = ON;
  `);
  return database;
}

function openFreshReopen(
  databasePath: string,
): BetterSqlite3.Database {
  const database = new BetterSqlite3(databasePath, {
    readonly: true,
    fileMustExist: true,
  });
  database.pragma("foreign_keys = ON");
  database.pragma("recursive_triggers = ON");
  database.pragma("ignore_check_constraints = OFF");
  database.pragma("defer_foreign_keys = OFF");
  database.pragma("trusted_schema = OFF");
  database.pragma("synchronous = FULL");
  database.pragma("query_only = ON");
  return database;
}

function requestFor(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
): RegistryAuthenticatedRequestContextV12 {
  const row = bigintStatement(
    database,
    `SELECT expires_at_ms
       FROM main.web_auth_sessions
      WHERE auth_session_id COLLATE BINARY = ? COLLATE BINARY`,
  ).get(context.authSessionId);
  assert.equal(typeof row?.expires_at_ms, "bigint");
  return exactRecord<RegistryAuthenticatedRequestContextV12>([
    ["orgId", context.orgId],
    ["applicationId", context.applicationId],
    ["installationId", context.installationId],
    ["authSessionId", context.authSessionId],
    ["actorId", context.actorId],
    ["providerIssuer", context.issuer],
    ["expiresAtMs", row!.expires_at_ms],
  ]);
}

function serviceFor(
  context: RegistryAdminPolicyV12MainlineTestContext,
): RegistryAuthenticatedServiceContextV12 {
  return exactRecord<RegistryAuthenticatedServiceContextV12>([
    ["servicePrincipalId", context.servicePrincipalId],
  ]);
}

function seedConfigurationGrant(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
  agentId: string,
): void {
  const operationId = platformId("rwo_", "M");
  const assertionId = platformId("asn_", "N");
  const auditEventId = platformId("aud_", "O");
  const traceId = platformId("trc_", "P");
  const requestBytes = new Uint8Array([0x43, 0x46, 0x47]);
  const requestDigest = new Uint8Array(createHash("sha256").update(requestBytes).digest());
  const now = bigintStatement(
    database,
    "SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms",
  ).get()!.now_ms as bigint;
  const expiresAt = now + 60_000n;
  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare(
      `INSERT INTO main.web_registry_write_operations(
         operation_id, org_id, application_id, installation_id,
         auth_session_id, actor_id, authorizing_action, fact_kind,
         canonical_request_bytes, canonical_request_digest,
         assertion_id, audit_event_id, trace_id,
         executor_service_principal_id, issued_at_ms, expires_at_ms, committed_at_ms,
         agent_id, target_admin_action,
         subject_kind, subject_issuer, subject_id, desired_status,
         expected_revision, resulting_revision, agent_grant_fact_operation_id
       ) VALUES (
         ?, ?, ?, ?, ?, ?, 'AGENT_ADMIN_GRANT_MANAGE', 'AGENT_GRANT_REVISION',
         ?, ?, ?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER),
         ?, 'CONFIG_PUBLISH', 'ROLE', ?, ?, 'ACTIVE', NULL, 1, ?
       ) RETURNING committed_at_ms`,
    ).get(
      operationId,
      context.orgId,
      context.applicationId,
      context.installationId,
      context.authSessionId,
      context.actorId,
      requestBytes,
      requestDigest,
      assertionId,
      auditEventId,
      traceId,
      context.servicePrincipalId,
      now - 1n,
      expiresAt,
      agentId,
      context.issuer,
      context.roleSubjectId,
      operationId,
    ) as Readonly<{ readonly committed_at_ms: bigint }>;
    const committedAt = bigintStatement(
      database,
      "SELECT committed_at_ms FROM main.web_registry_write_operations WHERE operation_id = ?",
    ).get(operationId)!.committed_at_ms as bigint;
    database.prepare(
      `INSERT INTO main.platform_actor_assertions(
         assertion_id, org_id, application_id, installation_id,
         auth_session_id, actor_id, write_operation_id,
         action, authorization_plane, authorizing_action,
         agent_id, session_id, conversation_id,
         matched_subject_kind, matched_subject_issuer, matched_subject_id,
         authorization_revision,
         conversation_revision, conversation_agent_revision, interaction_grant_revision,
         expected_target_revision, expected_agent_row_version,
         trace_id, expires_at_ms, created_at_ms
       ) VALUES (
         ?, ?, NULL, NULL, ?, ?, ?,
         'AGENT_ADMIN_GRANT_MANAGE', 'ORG_ADMIN', 'AGENT_ADMIN_GRANT_MANAGE',
         ?, NULL, NULL, 'ROLE', ?, ?, 1,
         NULL, NULL, NULL, NULL, NULL, ?, ?, ?
       )`,
    ).run(
      assertionId,
      context.orgId,
      context.authSessionId,
      context.actorId,
      operationId,
      agentId,
      context.issuer,
      context.roleSubjectId,
      traceId,
      expiresAt,
      committedAt,
    );
    database.prepare(
      `INSERT INTO main.platform_actor_audit_events(
         audit_event_id, actor_assertion_id, write_operation_id,
         audit_action, org_id, actor_id, executor_service_principal_id,
         trace_id, created_at_ms, fact_revision,
         application_id, installation_id, conversation_id, agent_id, session_id,
         config_version, configuration_digest, resolved_bundle_digest,
         asset_version_id, asset_kind, asset_digest,
         policy_action, subject_kind, subject_issuer, subject_id, resulting_status
       ) VALUES (
         ?, ?, ?, 'AGENT_ADMIN_GRANT_CHANGED', ?, ?, ?, ?, ?, 1,
         NULL, NULL, NULL, ?, NULL, NULL, NULL, NULL,
         NULL, NULL, NULL, 'CONFIG_PUBLISH', 'ROLE', ?, ?, 'ACTIVE'
       )`,
    ).run(
      auditEventId,
      assertionId,
      operationId,
      context.orgId,
      context.actorId,
      context.servicePrincipalId,
      traceId,
      committedAt,
      agentId,
      context.issuer,
      context.roleSubjectId,
    );
    database.prepare(
      `INSERT INTO main.platform_agent_admin_action_grants(
         org_id, agent_id, action, subject_kind, subject_issuer, subject_id,
         current_revision
       ) VALUES (?, ?, 'CONFIG_PUBLISH', 'ROLE', ?, ?, 1)`,
    ).run(context.orgId, agentId, context.issuer, context.roleSubjectId);
    database.prepare(
      `INSERT INTO main.platform_agent_admin_action_grant_revisions(
         org_id, agent_id, action, subject_kind, subject_issuer, subject_id,
         revision, status, write_operation_id, changed_by_actor_id,
         changed_by_actor_assertion_id, changed_by_audit_event_id,
         change_trace_id, changed_at_ms
       ) VALUES (
         ?, ?, 'CONFIG_PUBLISH', 'ROLE', ?, ?,
         1, 'ACTIVE', ?, ?, ?, ?, ?, ?
       )`,
    ).run(
      context.orgId,
      agentId,
      context.issuer,
      context.roleSubjectId,
      operationId,
      context.actorId,
      assertionId,
      auditEventId,
      traceId,
      committedAt,
    );
    database.exec("COMMIT");
  } catch (error) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw error;
  }
}

function emptyConfiguration(): AgentConfigurationV1 {
  return exactRecord<AgentConfigurationV1>([
    ["prompt", "You are exact."],
    ["tools", exactRecord([
      ["builtins", Object.freeze([])],
      ["manifests", Object.freeze([])],
    ])],
    ["skills", Object.freeze([])],
    ["policy", exactRecord([
      ["tenantNetworkEgress", "none"],
      ["credentialProjection", "none"],
      ["privilegedExternalEffects", "none"],
      ["agentInvocation", "none"],
    ])],
  ]);
}

type IdentifierOverrides = Readonly<Partial<Pick<
  RegistryWriteHandleIssueRequestV12,
  "operationId" | "assertionId" | "auditEventId" | "traceId"
>>>;

interface ConfigurationHandlePair {
  readonly issuer: RegistryWriteHandleIssuerV12;
  readonly acceptor: RegistryVerifiedWriteHandleAcceptorV12;
  readonly recordFor: (operationHandle: string) => RegistryWriteHandleIssueRequestV12;
  readonly overrideIdentifiers: (
    operationHandle: string,
    overrides: IdentifierOverrides,
  ) => void;
}

function createHandlePair(): Readonly<ConfigurationHandlePair> {
  const records = new Map<string, RegistryWriteHandleIssueRequestV12>();
  const identifierOverrides = new Map<string, IdentifierOverrides>();
  let ordinal = 0;
  const issuer = exactRecord<RegistryWriteHandleIssuerV12>([
    ["issue", function issue(value: RegistryWriteHandleIssueRequestV12) {
      ordinal += 1;
      const token = `configuration-handle-${ordinal}`;
      records.set(token, value);
      return exactRecord([
        ["operationHandle", token],
        ["expiresAtMs", value.expiresAtMs.toString()],
      ]);
    }],
  ]);
  const acceptor = exactRecord<RegistryVerifiedWriteHandleAcceptorV12>([
    ["accept", function accept(
      value: unknown,
      requestCanonicalBytes: Uint8Array,
    ): RegistryVerifiedWriteHandleComparisonV12 {
      const record = typeof value === "string" ? records.get(value) : undefined;
      if (record === undefined || !Buffer.from(record.requestCanonicalBytes).equals(requestCanonicalBytes)) {
        throw new RegistryWriterErrorV12("INVALID_INPUT", "test handle mismatch");
      }
      const overrides = identifierOverrides.get(value as string);
      return exactRecord<RegistryVerifiedWriteHandleComparisonV12>([
        ["action", record.action],
        ["operationId", overrides?.operationId ?? record.operationId],
        ["assertionId", overrides?.assertionId ?? record.assertionId],
        ["auditEventId", overrides?.auditEventId ?? record.auditEventId],
        ["factKind", record.factKind],
        ["orgId", record.orgId],
        ["actorId", record.actorId],
        ["authSessionId", record.authSessionId],
        ["applicationId", record.applicationId],
        ["installationId", record.installationId],
        ["conversationId", record.conversationId],
        ["agentId", record.agentId],
        ["sessionId", record.sessionId],
        ["factIdentityCanonicalBytes", new Uint8Array(record.factIdentityCanonicalBytes)],
        ["requestCanonicalBytes", new Uint8Array(record.requestCanonicalBytes)],
        ["requestDigest", new Uint8Array(record.requestDigest)],
        ["traceId", overrides?.traceId ?? record.traceId],
        ["issuedAtMs", record.issuedAtMs],
        ["expiresAtMs", record.expiresAtMs],
      ]);
    }],
  ]);
  const recordFor = (operationHandle: string): RegistryWriteHandleIssueRequestV12 => {
    const record = records.get(operationHandle);
    if (record === undefined) throw new Error("unknown configuration test handle");
    return record;
  };
  const overrideIdentifiers = (
    operationHandle: string,
    overrides: IdentifierOverrides,
  ): void => {
    recordFor(operationHandle);
    identifierOverrides.set(operationHandle, Object.freeze({ ...overrides }));
  };
  return Object.freeze({ issuer, acceptor, recordFor, overrideIdentifiers });
}

interface Harness {
  readonly database: DatabaseSync;
  readonly context: RegistryAdminPolicyV12MainlineTestContext;
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly service: RegistryAuthenticatedServiceContextV12;
  readonly agentId: string;
  readonly publication: RegistryPublishAgentConfigurationInputV12;
  readonly operations: ReturnType<typeof createRegistryAgentConfigurationOperationsV12>;
  readonly storedFacts: readonly RegistryStoredConfigurationPublicationFactV12[];
  readonly handlePair: ConfigurationHandlePair;
}

function createHarness(t: TestContext): Harness {
  const directory = mkdtempSync(join(tmpdir(), "registry-configuration-v12-"));
  const databasePath = join(directory, "control-plane.sqlite");
  const fixture = createStage2MainlineTestDatabase(databasePath);
  t.after(() => {
    if (fixture.database.isOpen) fixture.database.close();
    rmSync(directory, { recursive: true, force: true });
  });
  const request = requestFor(fixture.database, fixture.context);
  const service = serviceFor(fixture.context);
  const agentId = createStage2Agent(fixture.database);
  seedConfigurationGrant(fixture.database, fixture.context, agentId);
  const requestAcceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([
    ["accept", function accept(value: unknown) {
      if (value !== request) throw new TypeError("request rejected");
      return request;
    }],
  ]);
  const serviceAcceptor = exactRecord<RegistryAuthenticatedServiceAcceptorV12>([
    ["accept", function accept(value: unknown) {
      if (value !== service) throw new TypeError("service rejected");
      return service;
    }],
  ]);
  const handlePair = createHandlePair();
  const actorFactIntegrityPort = exactRecord<RegistryActorFactIntegrityPortV12>([
    ["assertExactActorFact", function assertExactActorFact(value: RegistryVerifiedWriteHandleComparisonV12) {
      assert.equal(value.action, "CONFIG_PUBLISH");
      assert.equal(value.factKind, "CONFIGURATION");
    }],
  ]);
  const storedFacts: RegistryStoredConfigurationPublicationFactV12[] = [];
  const storedActorFactIntegrityPort = exactRecord<RegistryStoredActorFactIntegrityPortV12>([
    ["assertStoredAssetPublication", function assertStoredAssetPublication() {
      throw new Error("configuration test must not verify an asset fact");
    }],
    ["assertStoredConfigurationPublication", function assertStoredConfigurationPublication(
      fact: RegistryStoredConfigurationPublicationFactV12,
    ) {
      storedFacts.push(fact);
    }],
  ]);
  const assetResolverPort = exactRecord<RegistryAgentAssetResolverPortV12>([
      ["resolveToolManifestReference", function resolveToolManifestReference(): never {
        throw new Error("zero-reference configuration must not resolve a Tool");
      }],
      ["resolveSkillVersionReference", function resolveSkillVersionReference(): never {
        throw new Error("zero-reference configuration must not resolve a Skill");
      }],
    ]);
  const factoryInput: RegistryAgentConfigurationOperationsFactoryInputV12 = {
    openConfiguredWriterConnection: () => fixture.database,
    openFreshClassifierConnection: () => openFreshReadOnly(databasePath),
    openFreshReopenConnection: () => openFreshReopen(databasePath),
    requestContextAcceptor: requestAcceptor,
    serviceContextAcceptor: serviceAcceptor,
    publishAgentConfigurationIssuer: handlePair.issuer,
    writeHandleAcceptor: handlePair.acceptor,
    actorFactIntegrityPort,
    storedActorFactIntegrityPort,
    assetResolverPort,
  };
  const operations = createRegistryAgentConfigurationOperationsV12(factoryInput);
  operations.lifetime.activateConfiguredWriter();
  t.after(() => {
    try {
      operations.lifetime.close();
    } catch {
      // Individual lifecycle tests assert any expected retained close failure.
    }
  });
  const publication = exactRecord<RegistryPublishAgentConfigurationInputV12>([
    ["agentId", agentId],
    ["expectedAgentRowVersion", "1"],
    ["configuration", emptyConfiguration()],
  ]);
  return Object.freeze({
    database: fixture.database,
    context: fixture.context,
    request,
    service,
    agentId,
    publication,
    operations,
    storedFacts,
    handlePair,
  });
}


type Value = string | number | bigint | Uint8Array | null;
type Row = Record<string, Value>;
const id = (prefix: string, character: string) => prefix + character.repeat(22);
function insert(db: DatabaseSync, table: string, row: Row, clock = false): void {
  const keys = Object.keys(row);
  const values = keys.map(() => "?");
  if (clock) { keys.push("committed_at_ms"); values.push("CAST(unixepoch('subsec') * 1000 AS INTEGER)"); }
  db.prepare(`INSERT INTO ${table} (${keys.join(",")}) VALUES (${values.join(",")})`).run(...Object.values(row));
}

function seedInteractionContext(h: ReturnType<typeof createHarness>): void {
  const sessionCharacter = "V";
  const db = h.database;
  const c = h.context;
  const namespace = { org_id: c.orgId, application_id: c.applicationId, installation_id: c.installationId };
  const conversation = { ...namespace, conversation_id: id("cnv_", "U") };
  const membership = { ...conversation, agent_id: h.agentId };
  const subject = { subject_kind: "ROLE", subject_issuer: c.issuer, subject_id: c.roleSubjectId };
  const config = db.prepare("SELECT config_version, configuration_digest, resolved_bundle_digest FROM platform_agent_config_versions WHERE agent_id=?").get(h.agentId) as Row;
  function event(character: string, action: string, fact: string, plane: string, link: string,
    target: Row, assertionFields: Row, auditAction: string, auditFields: Row): Row {
    const operationId = id("rwo_", character), assertionId = id("asn_", character), auditId = id("aud_", character), traceId = id("trc_", character);
    const now = db.prepare("SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now").get()!.now as number;
    const request = Buffer.from(`binding-real-parent-test/${character}`);
    insert(db, "web_registry_write_operations", {
      ...namespace, operation_id: operationId, auth_session_id: c.authSessionId, actor_id: c.actorId,
      authorizing_action: action, fact_kind: fact, canonical_request_bytes: request,
      canonical_request_digest: createHash("sha256").update(request).digest(), assertion_id: assertionId,
      audit_event_id: auditId, trace_id: traceId, executor_service_principal_id: c.servicePrincipalId,
      issued_at_ms: now, expires_at_ms: now + 60000, [link]: operationId, ...target,
    }, true);
    const committedAt = db.prepare("SELECT committed_at_ms FROM web_registry_write_operations WHERE operation_id=?").get(operationId)!.committed_at_ms as number;
    insert(db, "platform_actor_assertions", {
      assertion_id: assertionId, org_id: c.orgId, auth_session_id: c.authSessionId, actor_id: c.actorId,
      write_operation_id: operationId, action, authorization_plane: plane, authorizing_action: action,
      matched_subject_kind: "ROLE", matched_subject_issuer: c.issuer, matched_subject_id: c.roleSubjectId,
      authorization_revision: 1, trace_id: traceId, expires_at_ms: now + 60000, created_at_ms: committedAt,
      ...assertionFields,
    });
    insert(db, "platform_actor_audit_events", {
      audit_event_id: auditId, actor_assertion_id: assertionId, write_operation_id: operationId,
      audit_action: auditAction, org_id: c.orgId, actor_id: c.actorId,
      executor_service_principal_id: c.servicePrincipalId, trace_id: traceId, created_at_ms: committedAt,
      ...auditFields,
    });
    return { write_operation_id: operationId, changed_by_actor_id: c.actorId,
      changed_by_actor_assertion_id: assertionId, changed_by_audit_event_id: auditId,
      change_trace_id: traceId, changed_at_ms: committedAt };
  }
  db.exec("BEGIN IMMEDIATE");
  try {
    if (sessionCharacter === "V") {
      // CONVERSATION_MANAGE is the only service-seeded grant needed in addition to the real R context.
      insert(db, "platform_org_admin_action_grants", { org_id: c.orgId, action: "CONVERSATION_MANAGE", ...subject, current_revision: 1 });
      db.prepare(`INSERT INTO platform_org_admin_action_grant_revisions
        (org_id,action,subject_kind,subject_issuer,subject_id,revision,status,seeded_by_service_principal_id,change_trace_id,changed_at_ms)
        VALUES (?,'CONVERSATION_MANAGE','ROLE',?,?,1,'ACTIVE',?,?,CAST(unixepoch('subsec') * 1000 AS INTEGER))`)
        .run(c.orgId, c.issuer, c.roleSubjectId, c.servicePrincipalId, id("trc_", "R"));
      const grant = event("R", "AGENT_ADMIN_GRANT_MANAGE", "AGENT_GRANT_REVISION", "ORG_ADMIN", "agent_grant_fact_operation_id",
        { agent_id: h.agentId, target_admin_action: "INTERACTION_POLICY_MANAGE", ...subject, desired_status: "ACTIVE", resulting_revision: 1 },
        { agent_id: h.agentId }, "AGENT_ADMIN_GRANT_CHANGED",
        { agent_id: h.agentId, fact_revision: 1, policy_action: "INTERACTION_POLICY_MANAGE", ...subject, resulting_status: "ACTIVE" });
      insert(db, "platform_agent_admin_action_grants", { org_id: c.orgId, agent_id: h.agentId, action: "INTERACTION_POLICY_MANAGE", ...subject, current_revision: 1 });
      insert(db, "platform_agent_admin_action_grant_revisions", { org_id: c.orgId, agent_id: h.agentId, action: "INTERACTION_POLICY_MANAGE", ...subject, revision: 1, status: "ACTIVE", ...grant });
      const conversationFact = event("S", "CONVERSATION_MANAGE", "CONVERSATION_REVISION", "ORG_ADMIN", "conversation_fact_operation_id",
        { conversation_id: conversation.conversation_id, desired_status: "ACTIVE", resulting_revision: 1 }, conversation,
        "CONVERSATION_CHANGED", { ...conversation, fact_revision: 1, resulting_status: "ACTIVE" });
      insert(db, "web_conversations", { ...conversation, current_revision: 1 });
      insert(db, "web_conversation_revisions", { ...conversation, revision: 1, status: "ACTIVE", ...conversationFact });
      const membershipFact = event("T", "INTERACTION_POLICY_MANAGE", "CONVERSATION_AGENT_REVISION", "AGENT_ADMIN", "conversation_agent_fact_operation_id",
        { conversation_id: conversation.conversation_id, agent_id: h.agentId, desired_status: "ACTIVE", resulting_revision: 1 },
        { ...membership, conversation_revision: 1 }, "CONVERSATION_AGENT_CHANGED", { ...membership, fact_revision: 1, resulting_status: "ACTIVE" });
      insert(db, "web_conversation_agents", { ...membership, current_revision: 1 });
      insert(db, "web_conversation_agent_revisions", { ...membership, revision: 1, status: "ACTIVE", ...membershipFact });
      const interactionFact = event("U", "INTERACTION_POLICY_MANAGE", "INTERACTION_GRANT_REVISION", "AGENT_ADMIN", "interaction_grant_fact_operation_id",
        { conversation_id: conversation.conversation_id, agent_id: h.agentId, target_interaction_action: "SESSION_CREATE", ...subject, desired_status: "ACTIVE", resulting_revision: 1 },
        { ...membership, conversation_revision: 1, conversation_agent_revision: 1 }, "INTERACTION_GRANT_CHANGED",
        { ...membership, fact_revision: 1, policy_action: "SESSION_CREATE", ...subject, resulting_status: "ACTIVE" });
      insert(db, "web_interaction_action_grants", { ...membership, action: "SESSION_CREATE", ...subject, current_revision: 1 });
      insert(db, "web_interaction_action_grant_revisions", { ...membership, action: "SESSION_CREATE", ...subject, revision: 1, status: "ACTIVE", ...interactionFact });
    }
    db.exec("COMMIT");
  } catch (cause) { db.exec("ROLLBACK"); throw cause; }
}

import { createRegistrySessionCreateSqliteWriterV12 } from "./registry-admin-policy-v12-session-create-sqlite.ts";
import { createRegistrySessionCreateHandleAuthorityV12 } from "./registry-admin-policy-v12.ts";
import type { RegistrySessionGenesisRequestV12,RegistrySessionGenesisRequestIssuerV12,RegistrySessionGenesisPortV12,RegistryCreateSessionInputV12 } from "./registry-admin-policy-v12.ts";
export async function createB1RealParentContext(t: TestContext, configurationCount: 1 | 2 = 1) {
  const h = createHarness(t);
  const preparedConfig=h.operations.writer.preparePublishAgentConfigurationV2(h.request,h.service,h.publication);
  h.operations.writer.commitPublishAgentConfigurationV2(h.request,h.service,h.publication,preparedConfig.operationHandle);
  if(configurationCount===2){
    const current=h.database.prepare("SELECT row_version FROM platform_agents WHERE org_id=? AND agent_id=?").get(h.context.orgId,h.agentId)!;
    const publication=exactRecord<RegistryPublishAgentConfigurationInputV12>([
      ["agentId",h.agentId],["expectedAgentRowVersion",String(current.row_version)],
      ["configuration",{...emptyConfiguration(),prompt:"Second sealed configuration."}],
    ]);
    const prepared=h.operations.writer.preparePublishAgentConfigurationV2(h.request,h.service,publication);
    h.operations.writer.commitPublishAgentConfigurationV2(h.request,h.service,publication,prepared.operationHandle);
  }
  seedInteractionContext(h);
  const databasePath=h.database.prepare("PRAGMA database_list").all().find(row=>row.name==="main")!.file as string;
  let genesis:RegistrySessionGenesisRequestV12|undefined;
  const capability=Object.freeze(Object.create(null) as object),captured=new Error("test-only B1 request captured before Session DML");
  const issuer=exactRecord<RegistrySessionGenesisRequestIssuerV12>([["issue",function(value:RegistrySessionGenesisRequestV12){assert.equal(genesis,undefined);genesis=value;return capability;}]]);
  const port=exactRecord<RegistrySessionGenesisPortV12>([["createSessionGenesis",async function(value:unknown):Promise<never>{assert.equal(value,capability);throw captured;}]]);
  const requestAcceptor=exactRecord<RegistryAuthenticatedRequestAcceptorV12>([["accept",function(value:unknown){assert.equal(value,h.request);return h.request;}]]);
  const serviceAcceptor=exactRecord<RegistryAuthenticatedServiceAcceptorV12>([["accept",function(value:unknown){assert.equal(value,h.service);return h.service;}]]);
  const authority=createRegistrySessionCreateHandleAuthorityV12(new Uint8Array(32).fill(0x5a));
  h.database.prepare(`INSERT INTO web_registry_request_key_profiles(org_id,application_id,installation_id,registry_request_key_verifier,
    created_by_service_principal_id,created_trace_id,created_at_ms)
    VALUES (?,?,?,?,?,?,CAST(unixepoch('subsec') * 1000 AS INTEGER))`).run(h.context.orgId,h.context.applicationId,h.context.installationId,
      authority.registryRequestVerifier(h.context.orgId,h.context.applicationId,h.context.installationId),h.context.servicePrincipalId,"trc_"+"Z".repeat(22));
  const writer=createRegistrySessionCreateSqliteWriterV12({openFreshClassifierConnection:()=>openFreshReadOnly(databasePath),requestAcceptor,serviceAcceptor,
    sessionCreateHandleAuthority:authority,sessionGenesisRequestIssuer:issuer,sessionGenesisPort:port});
  const input=exactRecord<RegistryCreateSessionInputV12>([["conversationId",id("cnv_","U")],["agentId",h.agentId],["title","B1 real graph"]]);
  const prepared=writer.prepareCreateSession(h.request,h.service,input);
  await assert.rejects(writer.commitCreateSession(h.request,h.service,input,prepared.operationHandle),error=>error===captured);
  assert.ok(genesis);assert.equal(h.database.prepare("SELECT count(*) AS n FROM platform_sessions").get()!.n,0);
  h.operations.lifetime.close();
  return Object.freeze({databasePath,context:h.context,genesis});
}
```

### src/platform/session-route-v12-currentness-predicates.test.ts

`[V]` SHA-256 `0e6599d7458efef3239ad19f8d85b1dbedfc4da177b495629524e06f8f5d3e52`; 75 LF / 6778 bytes.

```typescript
/** Exact guard-expression coverage only; CTE inputs are not physical parents or operational evidence. */
import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite from "better-sqlite3";
import { SESSION_ROUTE_V12_SCHEMA_OBJECTS } from "./session-route-v12-schema.ts";

type Row=Record<string,string|number|null|Uint8Array>;
type Rows=Record<string,Row>;
const NOW="CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
function predicate(name:string){
  const object=SESSION_ROUTE_V12_SCHEMA_OBJECTS.find(o=>o.name===name);assert.ok(object,name);
  assert.match(object.sql,/BEFORE INSERT/u);assert.doesNotMatch(object.sql,/\b(?:UPDATE|DELETE)\b/u);
  return object.sql.slice(object.sql.indexOf("WHEN ")+5,object.sql.indexOf("\nBEGIN"));
}
for(const driver of ["node:sqlite","better-sqlite3"] as const){
  function open(){return driver==="node:sqlite"?new DatabaseSync(":memory:"):new BetterSqlite(":memory:");}
  function rejected(db:ReturnType<typeof open>,condition:string,rows:Rows):number{
    const params=Object.values(rows).flatMap(row=>Object.values(row));
    const ctes=Object.entries(rows).map(([name,row])=>name+"("+Object.keys(row).join(",")+") AS (VALUES ("+Object.keys(row).map(()=>"?").join(",")+"))");
    return (db.prepare("WITH "+ctes.join(",")+" SELECT ("+condition+") AS rejected FROM proposed AS NEW").get(...params) as {rejected:number}).rejected;
  }
  test(driver+": route product guard correlates every current parent and rejects inactive product",()=>{
    const condition=predicate("route_generations_product_current"),db=open();
    const rows:Rows={
      proposed:{org_id:"org",agent_id:"agent",session_id:"session",config_version:2,configuration_digest:"c",resolved_bundle_digest:"b",deployment_epoch:3},
      platform_sessions:{org_id:"org",agent_id:"agent",session_id:"session",status:"ACTIVE"},
      platform_agents:{org_id:"org",agent_id:"agent",status:"ACTIVE",current_config_version:2},
      platform_agent_config_versions:{org_id:"org",agent_id:"agent",config_version:2,configuration_digest:"c",resolved_bundle_digest:"b"},
      platform_authority_state:{singleton:1,deployment_epoch:3},
    };
    try{
      assert.equal(rejected(db,condition,rows),0);
      for(const [table,row] of Object.entries(rows))for(const [field,value] of Object.entries(row)){
        const changed={...rows,[table]:{...row,[field]:typeof value==="number"?value+1:"wrong"}};
        assert.equal(rejected(db,condition,changed),1,table+"."+field);
      }
      for(const table of ["platform_sessions","platform_agents"]){
        assert.equal(rejected(db,condition,{...rows,[table]:{...rows[table],status:"ARCHIVED"}}),1);
      }
      assert.equal(rejected(db,condition,{...rows,platform_agents:{...rows.platform_agents,current_config_version:null}}),1);
    }finally{db.close();}
  });
  for(const name of ["route_generations_fleet_claim_current","route_batches_fleet_claim_current"])test(driver+": "+name+" UP/ROTATE ownership and database-time predicates",()=>{
    const condition=predicate(name),db=open();const isBatch=name.startsWith("route_batches");
    try{
      const now=(db.prepare("SELECT "+NOW+" AS now").get() as {now:number}).now;
      const rows:Rows={
        proposed:{scope_kind:"FLEET",scope_id:"scope",scope_epoch:2,batch_id:"batch",binding_id:"binding",binding_digest:"digest",binding_publication_epoch:1,scope_claim_id:"claim",scope_claim_epoch:4,scope_claim_kind:"UP",scope_claim_shape:"UP_FROM_IDLE",rotate_operation_id:null},
        platform_authority_state:{singleton:1,deployment_epoch:3},
        fleet_scope_command_claim:{claim_id:"claim",claim_epoch:4,scope_id:"scope",kind:"UP",claim_shape:"UP_FROM_IDLE",state:"RUNNING",owner_epoch:2,owner_deployment_epoch:3,lease_deadline_at_ms:now+60000,lease_owner_id:"owner",lease_verifier:Buffer.alloc(32,1),initial_child_kind:"STARTUP_BATCH",initial_child_ordinal:1,initial_child_authority_id:"batch",accepted_scope_epoch:1,rotate_operation_id:null},
        fleet_rotate_operation:{operation_id:"rotate",scope_claim_id:"claim",scope_claim_epoch:4,scope_id:"scope",scope_claim_kind:"ROTATE",scope_claim_shape:"ROTATE_ACTIVE",state:"RUNNING",executor_epoch:2,executor_deployment_epoch:3,executor_lease_owner_id:"owner",executor_lease_deadline_at_ms:now+60000,executor_lease_verifier:Buffer.alloc(32,2),deployment_binding_id:"binding",deployment_binding_digest:"digest",deployment_binding_publication_epoch:1},
      };
      assert.equal(rejected(db,condition,rows),0);
      for(const [field,value] of Object.entries(rows.fleet_scope_command_claim!)){
        if(["owner_epoch","lease_owner_id","lease_verifier","rotate_operation_id"].includes(field)||(!isBatch&&["claim_id","claim_epoch"].includes(field)))continue;
        const changed=field==="lease_deadline_at_ms"?now-1:typeof value==="number"?value+1:"wrong";
        assert.equal(rejected(db,condition,{...rows,fleet_scope_command_claim:{...rows.fleet_scope_command_claim,[field]:changed}}),1,"UP:"+field);
      }
      for(const field of ["singleton","deployment_epoch"])
        assert.equal(rejected(db,condition,{...rows,platform_authority_state:{...rows.platform_authority_state,[field]:9}}),1,field);
      if(isBatch)for(const field of ["scope_claim_id","scope_claim_epoch","scope_claim_kind","scope_claim_shape"])
        assert.equal(rejected(db,condition,{...rows,proposed:{...rows.proposed,[field]:"wrong"}}),1,field);
      const rotate:Rows={...rows,proposed:{...rows.proposed,scope_claim_kind:"ROTATE",scope_claim_shape:"ROTATE_ACTIVE",rotate_operation_id:"rotate"},
        fleet_scope_command_claim:{...rows.fleet_scope_command_claim,kind:"ROTATE",claim_shape:"ROTATE_ACTIVE",rotate_operation_id:"rotate",initial_child_kind:"SCOPE_CLAIM",initial_child_authority_id:"claim"}};
      assert.equal(rejected(db,condition,rotate),0,"distinct current owner verifiers permit rotate");
      for(const [field,value] of Object.entries(rotate.fleet_rotate_operation!)){
        const changed=value instanceof Uint8Array?Buffer.alloc(32,1):typeof value==="number"?value+1:"wrong";
        assert.equal(rejected(db,condition,{...rotate,fleet_rotate_operation:{...rotate.fleet_rotate_operation,[field]:changed}}),1,"ROTATE:"+field);
      }
      assert.equal(rejected(db,condition,{...rotate,fleet_scope_command_claim:{...rotate.fleet_scope_command_claim,lease_deadline_at_ms:now-1},fleet_rotate_operation:{...rotate.fleet_rotate_operation,executor_lease_deadline_at_ms:now-1}}),1,"matching expired owners still fail");
      assert.equal(rejected(db,condition,{...rows,proposed:{...rows.proposed,scope_kind:"SESSION_LAZY"}}),0,"Session-local branch is owned by its typed lifecycle parent");
    }finally{db.close();}
  });
}
```
