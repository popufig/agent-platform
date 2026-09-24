# Stage-4 first Fleet graph and route/startup cycle drafting archive

**Status:** `[V] ISOLATED DRAFT / [U] COMPLETE ANNEX AND IMPLEMENTATION GATES REMAIN`

## Authority and exact delta

`[V]` Decisions #60 and #62 authorize complete physical-parent annex drafting and routine byte acceptance,
not bypassing the single full-annex review or advancing Stage-9 behavior. The control plane owns Session,
configuration, binding and lifecycle records; no sandbox-authored value grants authority. This archive
changes only the isolated draft at `/tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime`. Repository Stage-4 runtime postimages remain unapplied.

`[R]` The previous route/startup shape admitted a complete UP claim/ref/batch/route transaction with no
startup, and admitted a startup with the wrong member ordinal. Both real SQLite drivers reproduced both
errors while their complete-graph controls committed successfully. A child-to-route short FK did not close
route-to-startup totality or full membership. The old source pins are retained in the RED evidence.

`[V]` The smallest isolated correction adds a non-partial BINARY 16-column candidate to each existing
route/startup table, adds deferred route-to-startup totality and replaces startup-to-route short identity
with the matching immediate 16-column edge. The ordered tuple is:

```text
org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id,
batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version,
configuration_digest, resolved_bundle_digest, deployment_epoch
```

All columns are NOT NULL, so MATCH SIMPLE cannot disable this cycle. Existing 17-column typed lazy/recovery
interfaces remain intact. Legal order remains route -> batch seal -> startup -> COMMIT; no lifecycle owner
is moved after its child. Both new candidate domains include the already protected global route_id; existing
no-replace, immutable identity and retention guards cover them. No new table, DML trigger, compatibility
path, production provider, opener, port minter or publisher is introduced. Exact-layout benchmark remains pending.

## Real-parent evidence and limitations

`[V]` The new test helper reuses the current real Registry/configuration creator and explicitly commits
all ten B1 Session-genesis nodes under frozen R object 089 and the new B1 cross-guard. It then installs
canonical P/model and frozen A-local singleton data. The test publishes a one-member canonical v4 binding
through the existing A-local port and byte-compares its retained envelope before building a real Fleet scope,
claim, common ref, route, batch and INTENDED startup. There are no synthetic physical parent tables or disabled
FK/CHECK guards. Test-only driver adapters do not cast BetterSqlite to DatabaseSync.

`[V]` Sixteen actual transaction cases cover both engines: complete COMMIT with a read-only second-connection
readback; missing startup failing at COMMIT; wrong ordinal failing at startup INSERT; and injected exceptions
after claim, common ref, route, batch and startup. Every unsuccessful transaction explicitly rolls back and
compares PSE, both scopes and A singleton with their pre-transaction rows, proves all five Fleet tables empty,
and reruns foreign_key_check. Successful initial graphs retain no current route/generation. These are structural
row tests, not an exported beginFleetUp API or an unknown-COMMIT/process-crash qualification.

`[U]` Intent mount/label/digest fields are SQL-domain test values, not canonical Docker-intent codec or
external observation evidence. No Docker operation, Workspace restoration, activation, current-C lifecycle
revalidation, UP/DOWN/ROTATE executor, Session-local activation, claim renewal/recovery or complete final
classifier/publication is credited. The exact Stage-3 A-local publication used as test setup does not close
Stage-6 current-C/ACTIVE/full-publication prerequisites. Stage-8/9 workflows remain unbuilt.

## Preserved measurements

- `[V]` `docs/research/stage-04-fleet-first-graph-setup-failure-20260910.json`: SHA-256 `f9cffdffafbf8400ac1972e5b178edf4d043f770e49a4a93c164f3ebc772a49a` (4375 bytes).
- `[V]` `docs/research/stage-04-fleet-first-graph-drafting-red-20260910.json`: SHA-256 `d6abdb807843023120654246c500b8768dfc30983e1c9891aed2f7e8ff438891` (4726 bytes).
- `[V]` `docs/research/stage-04-fleet-first-graph-red-test-literal-20260910.md`: SHA-256 `4aaf7b26c2e2496792c73a6ec3993302e761768c9d8bc72fa6467ccab2e573c3` (9316 bytes).
- `[V]` `docs/research/stage-04-fleet-first-graph-drafting-evidence-20260910.json`: SHA-256 `1bc9da77384ff146b637e713d86d4d67c45fd4472a673fe1ed81b68f402b99e5` (165249 bytes).
- `[V]` `docs/research/stage-04-fleet-first-graph-final-drafting-evidence-20260910.json`: SHA-256 `bce2da6412485ff36a1b4997bc0318e1076550b91805e62f0c65473379a5680c` (155227 bytes).

`[V]` Setup initially queried a nonexistent PSE rowid; its four failures are retained as setup failures,
not RED. Corrected setup produced four intended failures/two controls. The exact original RED test was
mechanically reconstructed and checked against its recorded SHA before archiving; the final test adds fault
and readback coverage. The first combined run retained 275 passes/four old-declaration expectation failures;
those exact key assertions were updated and strengthened, not removed. Final combined thirteen suites:
279/279, zero skip/todo, plus strict typecheck exit zero.

`[V]` Current full discovery remains 488 explicit objects / 76 tables on both engines, zero missing FK
parents, zero BINARY key gaps, zero inventory row DML, and 228 compiled table-operation programs per engine.
Two native automatic UNIQUE indexes are added; unchanged explicit-object count is not unchanged key layout.
Raw inventory `/tmp/agent-platform-stage4-successor-20260910.RO2F50/inventory-fleet-first-graph.json`, SHA-256 `b7da6f44315879cc5d39a0ab36d3ca331e348c4c8e9834d9a763b180ab707c9c`, 2843553 bytes, is pinned by final evidence.

## Adversarial review and continuation

- `[V]` Missing reverse totality: demonstrated successful bad COMMIT before repair, refused afterward.
- `[V]` Cross-member attachment: wrong ordinal demonstrated before repair, immediate exact FK refusal afterward.
- `[V]` Nullable/collation/order bypass: both native declarations assert the full ordered non-null BINARY tuple and opposite timing.
- `[V]` Partial-transaction leakage: five injected interruption points per driver preserve all named preimages after rollback.
- `[U]` A complete initial one-member graph is not complete route/currentness/lifecycle authority: remaining owner/seal/reverse guards and multi-member/recovery schedules must still close.

`[U]` Next complete product/current-C/deployment/claim route and batch birth guards, remaining purpose and
lifecycle/reconciliation closure, actual capture allocation/rollback/non-reuse/concurrency, B1/B2/B3/carrier/
manifest and final-layout benchmark. Then freeze the complete literal annex for its single unused Opus review.
No Stage-4 completion receipt or Stage-5 handoff is justified yet. The same full Stages 1–16 goal remains active;
no Boss input gate exists. Earlier archives remain immutable historical source generations.

## Complete current draft files

### src/platform/session-route-v12-schema.ts

`[V]` SHA-256 `ebf5a3afeefd2d81a002da20de522e1cf276fbf513b4eb329db723f6b41d029c`; 491 LF / 36778 bytes.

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

`[V]` SHA-256 `905437291489409be34b388899acf722be8a41ff46bc8e1d15b18da4e23e69b8`; 865 LF / 79587 bytes.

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

`[V]` SHA-256 `555731d20ed843b1499c6c05e028bf3d3ba733841ee2a60e37fb7f4e6b7d03f3`; 85 LF / 10705 bytes.

```typescript
/** Real first Fleet UP graph only; no Docker effect, lifecycle API or completed publisher credit. */
import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite from "better-sqlite3";
import { createRealSessionGraphV12 } from "./session-authority-v12-real-session-test-support.ts";
import { createCanonicalBindingV4, deploymentBindingV4ProductSetDigest, type DeploymentBindingV4ProductMember } from "../deployment-binding-v4.ts";
import { createALocalDatabasePublicationPort } from "../deployment-binding-v4-authority.ts";

type Row = Record<string, string | number | bigint | Uint8Array | null>;
const NOW = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const uuid = (c: string) => c.repeat(8)+"-"+c.repeat(4)+"-4"+c.repeat(3)+"-8"+c.repeat(3)+"-"+c.repeat(12);
const scope = "f".repeat(32), claimId = uuid("a"), batchId = uuid("c"), routeId = uuid("d"), instanceId = uuid("e");

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  for (const variant of ["complete", "missing-startup", "wrong-startup-ordinal",
    "fault-after-claim", "fault-after-ref", "fault-after-route", "fault-after-batch", "fault-after-startup"] as const) test(driver+": first UP graph "+variant, async t => {
    const h=await createRealSessionGraphV12(t,driver),{db,all,insert,S,C,c,image}=h;
    try {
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
      db.prepare("INSERT INTO fleet_scope_command_claim ("+columns.join(",")+") VALUES ("+columns.map(k=>k==="created_at_ms"?NOW:k==="lease_deadline_at_ms"?NOW+"+60000":"?").join(",")+")").run(...columns.filter(k=>!clockColumns.includes(k)).map(k=>claim[k]!));
      const time=all("SELECT created_at_ms FROM fleet_scope_command_claim")[0]!.created_at_ms!;
      assert.ok(typeof time === "bigint");
      checkpoint("fault-after-claim");
      db.prepare("UPDATE route_scopes SET epoch=1,state='PREPARING',current_batch_id=?,updated_at_ms="+NOW+" WHERE scope_id=? AND state='IDLE' AND epoch=0").run(batchId,scope);
      insert("fleet_scope_lifecycle_child_ref",{scope_claim_id:claimId,scope_claim_epoch:1,scope_id:scope,scope_claim_kind:"UP",scope_claim_shape:"UP_FROM_IDLE",child_ordinal:1,child_kind:"STARTUP_BATCH",child_authority_id:batchId,rotate_operation_id:null,batch_id:batchId,drain_id:null,created_at_ms:time});
      checkpoint("fault-after-ref");
      db.prepare("UPDATE platform_session_execution SET next_generation=2,row_version=row_version+1,updated_at_ms=max(updated_at_ms,"+NOW+") WHERE org_id=? AND agent_id=? AND session_id=?").run(S.org_id,S.agent_id,S.session_id);
      const route:Row={...S,...C,route_id:routeId,generation:1,sandbox_instance_id:instanceId,scope_kind:"FLEET",batch_kind:"FLEET",scope_id:scope,scope_epoch:1,batch_id:batchId,batch_member_ordinal:0,session_lazy_startup_id:null,failed_recovery_operation_id:null,binding_id:binding.bindingId,binding_digest:binding.bindingDigest,binding_publication_epoch:1,binding_member_ordinal:0,deployment_epoch:1,sandbox_profile_id:null,sandbox_profile_digest:null,host_id:"test-host",host_boot_id:"test-boot",endpoint_ref:"test-endpoint",activation_secret_hash:Buffer.alloc(32,2),state:"PREPARED",created_at_ms:time,published_at_ms:null,retired_at_ms:null};
      insert("route_generations",route);
      checkpoint("fault-after-route");
      insert("route_batches",{batch_id:batchId,scope_id:scope,scope_kind:"FLEET",scope_epoch:1,batch_kind:"FLEET",declared_member_count:1,org_id:null,agent_id:null,session_id:null,session_lazy_startup_id:null,failed_recovery_operation_id:null,binding_id:binding.bindingId,binding_digest:binding.bindingDigest,binding_publication_epoch:1,batch_secret_hash:Buffer.alloc(32,3),state:"PREPARED",prepare_expires_at_ms:BigInt(time)+60000n,route_ttl_ms:60000,created_at_ms:time,activated_at_ms:null,scope_claim_id:claimId,scope_claim_epoch:1,scope_claim_kind:"UP",scope_claim_shape:"UP_FROM_IDLE",scope_claim_child_ordinal:1,scope_claim_child_kind:"STARTUP_BATCH"});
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

`[V]` SHA-256 `652f928de535760b19a6ebd69de57cad98317f561cf7cf32843f030c1a5a5747`; 107 LF / 11800 bytes.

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

export async function createRealSessionGraphV12(t: TestContext, driver: "node:sqlite" | "better-sqlite3") {
  const h=await createB1RealParentContext(t),r=h.genesis,o=r.operation,c=h.context;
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

### src/platform/session-route-v12-member-declaration.test.ts

`[V]` SHA-256 `bfca1fec46a5717f2cecdc8b0f37f68f54fec6cb722d0b8e9c5f875e7fd3b707`; 217 LF / 14387 bytes.

```typescript
/** Isolated declaration evidence, not real-parent transactions or final Stage-4 RED/GREEN. */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite from "better-sqlite3";
import { SESSION_ROUTE_V12_SCHEMA_OBJECTS } from "./session-route-v12-schema.ts";

const S = ["org_id", "agent_id", "session_id"];
const C = ["config_version", "configuration_digest", "resolved_bundle_digest"];
const batchPrefix = [...S, "scope_kind", "scope_id", "scope_epoch", "batch_kind", "batch_id", "declared_member_count"];
const memberPrefix = [...S, "scope_kind", "scope_id", "scope_epoch", "batch_kind", "batch_id", "batch_member_ordinal",
  "route_id", "generation", "sandbox_instance_id", ...C, "deployment_epoch"];
const X = ["rotate_operation_id", "rotate_step_ordinal", "rotate_scope_claim_id", "rotate_scope_claim_epoch",
  "rotate_scope_id", "rotate_scope_claim_kind", "rotate_scope_claim_shape", "rotate_immutable_request_digest",
  "rotate_child_kind", "rotate_child_authority_id", "rotate_creator_executor_epoch", "rotate_creator_deployment_epoch",
  "rotate_immutable_child_digest"];
const Xparent = ["operation_id", "scope_claim_id", "scope_claim_epoch", "scope_id", "scope_claim_kind", "scope_claim_shape",
  "step_ordinal", "child_kind", "child_authority_id", "immutable_request_digest", "creator_executor_epoch",
  "creator_deployment_epoch", "immutable_child_digest"];

function declaration(name: string) {
  const entry = SESSION_ROUTE_V12_SCHEMA_OBJECTS.find(o => o.type === "table" && o.name === name);
  assert.ok(entry, `missing complete route-owner declaration: ${name}`);
  return entry;
}
function checks(sql: string): string[] {
  const result: string[] = [];
  for (let start = 0; (start = sql.indexOf("CHECK (", start)) >= 0;) {
    const from = start + 6;
    let depth = 0, end = from;
    let quoted = false;
    for (; end < sql.length; end++) {
      const c = sql[end];
      if (c === "'") {
        if (quoted && sql[end + 1] === "'") { end++; continue; }
        quoted = !quoted;
      } else if (!quoted) {
        if (c === "(") depth++;
        else if (c === ")" && --depth === 0) break;
      }
    }
    assert.ok(end < sql.length);
    result.push(sql.slice(from, end + 1)); start = end + 1;
  }
  return result;
}

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  const open = () => {
    const db = driver === "node:sqlite" ? new DatabaseSync(":memory:") : new BetterSqlite(":memory:");
    db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF");
    for (const entry of SESSION_ROUTE_V12_SCHEMA_OBJECTS) db.exec(entry.sql);
    return db;
  };
  for (const table of ["route_batches", "route_generations"]) {
    test(`${driver}: ${table} exact non-partial BINARY parents and STRICT rowid storage`, () => {
      declaration(table);
      const db = open();
      try {
        assert.deepEqual({ ...db.prepare("SELECT wr,strict FROM pragma_table_list WHERE schema='main' AND name=?").get(table) as object },
          { wr: 0, strict: 1 });
        const expected = table === "route_batches" ? [
          ["batch_id"], ["scope_id", "scope_epoch"], ["scope_id", "scope_kind", "scope_epoch", "batch_id"],
          [...S, "batch_id"], [...batchPrefix, "session_lazy_startup_id"], [...batchPrefix, "failed_recovery_operation_id"],
          ["batch_id", "scope_id", "scope_claim_id", "scope_claim_epoch", "scope_claim_kind", "scope_claim_shape",
            "scope_claim_child_ordinal", "scope_claim_child_kind"],
        ] : [
          ["route_id"], [...S, "route_id"], [...S, "route_id", "generation"], [...S, "generation"],
          [...S, "route_id", "generation", "sandbox_instance_id", "deployment_epoch", ...C],
          [...memberPrefix],
          [...memberPrefix, "session_lazy_startup_id"], [...memberPrefix, "failed_recovery_operation_id"],
          ["sandbox_instance_id"], ["host_id", "host_boot_id", "endpoint_ref"], ["batch_id", "batch_member_ordinal"],
        ];
        const indexes = db.prepare("SELECT name,partial FROM pragma_index_list(?) WHERE [unique]=1").all(table) as
          Array<{name: string; partial: number}>;
        const actual = indexes.filter(i => i.partial === 0).map(i =>
          (db.prepare("SELECT name,coll FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno").all(i.name) as
            Array<{name: string; coll: string}>).map(c => { assert.equal(c.coll, "BINARY"); return c.name; }));
        assert.deepEqual(actual.map(k => k.join(",")).sort(), expected.map(k => k.join(",")).sort());
        const columns = db.prepare("SELECT name,[notnull],dflt_value FROM pragma_table_xinfo(?)").all(table) as
          Array<{name: string; notnull: number; dflt_value: unknown}>;
        assert.equal(columns.find(c => c.name === (table === "route_batches" ? "batch_id" : "route_id"))!.notnull, 1);
        assert.ok(columns.every(c => c.dflt_value === null));
        assert.equal((db.prepare("SELECT total_changes() AS n").get() as {n: number}).n, 0);
      } finally { db.close(); }
    });
    test(`${driver}: ${table} typed lazy and FAILED recovery FKs have different timing`, () => {
      const source = declaration(table).sql;
      const db = open();
      try {
        const prefix = table === "route_batches" ? batchPrefix : memberPrefix;
        for (const [parent, owner, parentOwner] of [
          ["platform_session_lazy_startups", "session_lazy_startup_id", "lazy_startup_id"],
          ["platform_session_lifecycle_recovery_operations", "failed_recovery_operation_id", "recovery_operation_id"],
        ] as const) {
          const rows = db.prepare("SELECT [from],[to],on_update,on_delete FROM pragma_foreign_key_list(?) WHERE [table]=? ORDER BY seq")
            .all(table, parent) as Array<{from: string; to: string; on_update: string; on_delete: string}>;
          assert.deepEqual(rows.map(r => r.from), [...prefix, owner]);
          const target = [...prefix, parentOwner].map(c => parentOwner === "recovery_operation_id" && table === "route_generations"
            ? ({route_id: "prepared_route_id", generation: "route_generation", deployment_epoch: "startup_deployment_epoch"} as Record<string,string>)[c] ?? c : c);
          assert.deepEqual(rows.map(r => r.to), target);
          assert.ok(rows.every(r => r.on_update === "NO ACTION" && r.on_delete === "NO ACTION"));
          const after = source.slice(source.indexOf(`REFERENCES ${parent}(`)).split(")")[1]!;
          assert.equal(after.trimStart().startsWith("DEFERRABLE INITIALLY DEFERRED"), parentOwner === "lazy_startup_id");
        }
        if (table === "route_generations") {
          assert.match(source, /REFERENCES route_batches\(scope_id, scope_kind, scope_epoch, batch_id\)\s+DEFERRABLE INITIALLY DEFERRED/u);
        }
      } finally { db.close(); }
    });
  }
  test(`${driver}: batch X CHECK rejects every partial null mask and preserves exact discriminator bytes`, () => {
    const source = declaration("route_batches").sql;
    const expression = checks(source).find(c => c.includes("rotate_operation_id IS NULL") && c.includes("CAST(batch_id AS BLOB)"));
    assert.ok(expression, "complete rotate-owned shared-table CHECK must be embedded");
    const db = open();
    try {
      const query = db.prepare(`WITH proposed(${[...X, "batch_id"].join(",")}) AS (VALUES (${[...X,"batch_id"].map(() => "?").join(",")}))
        SELECT ((${expression}) IS NOT 0) AS accepted FROM proposed`);
      const full = ["operation", 1, "claim", 1, "scope", "ROTATE", "ROTATE_ACTIVE", "digest", "STARTUP_BATCH", "batch", 1, 1, "digest"];
      for (let mask = 0; mask < 8192; mask++) {
        const values = full.map((v, i) => mask & (1 << i) ? v : null);
        assert.equal((query.get(...values, "batch") as {accepted: number}).accepted, mask === 0 || mask === 8191 ? 1 : 0, `mask=${mask}`);
      }
      for (const [index, value] of [[5,"rotate"], [6,"rotate_active"], [8,"startup_batch"], [9,"BATCH"]] as const) {
        const values = [...full]; values[index] = value;
        assert.equal((query.get(...values,"batch") as {accepted: number}).accepted, 0);
      }
      const fk = db.prepare("SELECT [from],[to] FROM pragma_foreign_key_list('route_batches') WHERE [table]='fleet_rotate_child_ref' ORDER BY seq")
        .all() as Array<{from: string; to: string}>;
      assert.deepEqual(fk.map(r => r.to), Xparent);
      assert.deepEqual(fk.map(r => r.from), [X[0], X[2], X[3], X[4], X[5], X[6], X[1], X[8], X[9], X[7], X[10], X[11], X[12]]);
      assert.equal(SESSION_ROUTE_V12_SCHEMA_OBJECTS.some(o => o.name === "route_batches_rotate_ownership_immutable"), false);
      assert.equal(SESSION_ROUTE_V12_SCHEMA_OBJECTS.some(o => o.name === "route_batches_retained"), false);
    } finally { db.close(); }
  });
  test(`${driver}: route Fleet Session identity must not reference a Fleet scope's NULL Session tuple`, () => {
    declaration("route_generations");
    const db = open();
    try {
      const rows = db.prepare("SELECT [from],[to] FROM pragma_foreign_key_list('route_generations') WHERE [table]='route_scopes' ORDER BY seq")
        .all() as Array<{from: string; to: string}>;
      assert.deepEqual(rows.map(r => r.from), ["scope_id", "scope_kind"]);
      assert.deepEqual(rows.map(r => r.to), ["scope_id", "scope_kind"]);
      const birth = SESSION_ROUTE_V12_SCHEMA_OBJECTS.find(o => o.name === "route_generations_birth_exact")!.sql;
      for (const column of S) assert.ok(birth.includes(`s.${column} IS NEW.${column}`));
    } finally { db.close(); }
  });
  for (const table of ["route_batches", "route_generations"]) {
    test(`${driver}: ${table} three branch CHECKs reject every selector presence mismatch`, () => {
      const source = declaration(table).sql;
      const branch = checks(source).find(c => c.includes("scope_kind = 'FLEET' AND batch_kind = 'FLEET'"));
      assert.ok(branch);
      const db = open();
      try {
        const fields = table === "route_batches"
          ? [...S, "session_lazy_startup_id", "failed_recovery_operation_id", "binding_id", "binding_digest", "binding_publication_epoch"]
          : ["session_lazy_startup_id", "failed_recovery_operation_id", "sandbox_profile_id", "sandbox_profile_digest",
            "binding_id", "binding_digest", "binding_publication_epoch", "binding_member_ordinal"];
        const names = [...fields, "scope_kind", "batch_kind", "declared_member_count", "batch_member_ordinal"];
        const q = db.prepare(`WITH proposed(${names.join(",")}) AS (VALUES (${names.map(() => "?").join(",")}))
          SELECT ((${branch}) IS NOT 0) AS accepted FROM proposed`);
        const present = fields.map(f => f.endsWith("epoch") ? 1 : f.endsWith("ordinal") ? 0 : f);
        for (const kind of ["FLEET", "SESSION_LAZY", "FAILED_RECOVERY"]) {
          const required = table === "route_batches" ? (kind === "FLEET"
            ? ["binding_id", "binding_digest", "binding_publication_epoch"]
            : [...S, kind === "SESSION_LAZY" ? "session_lazy_startup_id" : "failed_recovery_operation_id"])
            : (kind === "FLEET" ? ["binding_id", "binding_digest", "binding_publication_epoch", "binding_member_ordinal"]
              : [kind === "SESSION_LAZY" ? "session_lazy_startup_id" : "failed_recovery_operation_id", "sandbox_profile_id", "sandbox_profile_digest"]);
          const expectedMask = fields.reduce((mask, field, i) => required.includes(field) ? mask | (1 << i) : mask, 0);
          for (let mask = 0; mask < (1 << fields.length); mask++) {
            const args = present.map((value, i) => mask & (1 << i) ? value : null);
            const scope = kind === "FLEET" ? "FLEET" : "SESSION_LAZY";
            assert.equal((q.get(...args, scope, kind, 1, 0) as {accepted: number}).accepted,
              mask === expectedMask ? 1 : 0, `${kind} mask=${mask}`);
          }
          const args = present.map((value,i) => expectedMask & (1 << i) ? value : null);
          assert.equal((q.get(...args, "UNKNOWN", kind, 1, 0) as {accepted: number}).accepted, 0);
          if (kind !== "FLEET") {
            assert.equal((q.get(...args, "SESSION_LAZY", kind, table === "route_batches" ? 2 : 1,
              table === "route_generations" ? 1 : 0) as {accepted: number}).accepted, 0);
          }
        }
      } finally { db.close(); }
    });
    test(`${driver}: ${table} scope admission preserves lazy child-first versus recovery CAS-first order`, () => {
      const name = table === "route_batches" ? "route_batches_birth_exact" : "route_generations_birth_exact";
      const sql = SESSION_ROUTE_V12_SCHEMA_OBJECTS.find(o => o.name === name)!.sql;
      const begin = sql.indexOf("NOT EXISTS (SELECT 1 FROM route_scopes AS s");
      assert.ok(begin >= 0);
      let depth = 0, end = sql.indexOf("(",begin), quoted = false;
      for (; end < sql.length; end++) {
        const c = sql[end];
        if (c === "'") { quoted = !quoted; }
        else if (!quoted) { if (c === "(") depth++; else if (c === ")" && --depth === 0) break; }
      }
      const expression = sql.slice(begin,end+1);
      const db = open();
      try {
        const q = db.prepare(`WITH route_scopes(scope_id,scope_kind,epoch,state,current_batch_id,org_id,agent_id,session_id)
          AS (VALUES ('scope','SESSION_LAZY',?,?,?,'org','agent','session')),
          new(scope_id,scope_kind,scope_epoch,batch_kind,batch_id,org_id,agent_id,session_id)
          AS (VALUES ('scope','SESSION_LAZY',?,?,'batch','org','agent','session'))
          SELECT (${expression}) AS rejected FROM new`);
        const rejected = (epoch:number|bigint,state:string,batch:string|null,nextEpoch:number|bigint,kind:string) =>
          (q.get(epoch,state,batch,nextEpoch,kind) as {rejected:number}).rejected;
        assert.equal(rejected(0,"IDLE",null,1,"SESSION_LAZY"),0);
        assert.equal(rejected(1,"PREPARING","batch",1,"SESSION_LAZY"),1);
        assert.equal(rejected(0,"IDLE",null,1,"FAILED_RECOVERY"),1);
        assert.equal(rejected(1,"PREPARING","batch",1,"FAILED_RECOVERY"),0);
        assert.equal(rejected(0,"IDLE",null,2,"SESSION_LAZY"),1);
        assert.equal(rejected(1,"PREPARING","wrong",1,"FAILED_RECOVERY"),1);
        assert.equal(rejected(9223372036854775807n,"IDLE",null,9223372036854775807n,"SESSION_LAZY"),1);
      } finally { db.close(); }
    });
  }
}
```

### src/platform/session-startup-v12-declaration.test.ts

`[V]` SHA-256 `8b4c7e240caac9f853c0f039ea0941730fa24734c85ef5cb30308f95a098f91c`; 204 LF / 14854 bytes.

```typescript
/** Isolated declaration/expression evidence, not full-parent row-DML or publication credit. */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite from "better-sqlite3";
import { SESSION_ROUTE_V12_SCHEMA_OBJECTS } from "./session-route-v12-schema.ts";
import { SESSION_LIFECYCLE_V12_SCHEMA_OBJECTS } from "./session-lifecycle-v12-schema.ts";

type Obj = Readonly<{type: string; name: string; table: string; sql: string}>;
const modulePath = "./session-startup-v12-schema.ts";
let objects: readonly Obj[] = [];
try { objects = (await import(modulePath)).SESSION_STARTUP_V12_SCHEMA_OBJECTS; }
catch (error) { if ((error as {code?: string}).code !== "ERR_MODULE_NOT_FOUND") throw error; }
const S = ["org_id", "agent_id", "session_id"];
const tables = ["prepared_route_startups", "prepared_restore_crash_recoveries",
  "prepared_route_startup_cleanup_operations", "prepared_route_startup_cleanup_routes", "startup_orphan_recovery"];
const ids = ["route_id", "restore_recovery_operation_id", "recovery_operation_id", "recovery_operation_id", "orphan_recovery_operation_id"];
function declared(table: string) {
  const o = objects.find(o => o.type === "table" && o.name === table);
  assert.ok(o, `missing complete startup owner: ${table}`); return o;
}
function checks(sql: string): string[] {
  const result: string[] = [];
  for (let start = 0; (start = sql.indexOf("CHECK (", start)) >= 0;) {
    const from = start + 6; let depth = 0, end = from, quoted = false;
    for (; end < sql.length; end++) {
      const c = sql[end];
      if (c === "'") { if (quoted && sql[end+1] === "'") {end++;continue;} quoted = !quoted; }
      else if (!quoted) {if (c === "(") depth++; else if (c === ")" && --depth === 0) break;}
    }
    assert.ok(end < sql.length); result.push(sql.slice(from,end+1)); start = end+1;
  }
  return result;
}
for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  function open() {
    const db = driver === "node:sqlite" ? new DatabaseSync(":memory:") : new BetterSqlite(":memory:");
    db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF");
    for (const o of [...SESSION_ROUTE_V12_SCHEMA_OBJECTS, ...SESSION_LIFECYCLE_V12_SCHEMA_OBJECTS, ...objects]) db.exec(o.sql);
    return db;
  }
  for (const [i, table] of tables.entries()) test(`${driver}: ${table} complete strict shape, keys and retention`, () => {
    const source = declared(table).sql; const db = open();
    try {
      assert.deepEqual({...db.prepare("SELECT wr,strict FROM pragma_table_list WHERE schema='main' AND name=?").get(table) as object},
        {wr: i === 3 ? 1 : 0, strict: 1});
      const cols = db.prepare("SELECT name,[notnull],dflt_value FROM pragma_table_xinfo(?) ORDER BY cid").all(table) as
        Array<{name:string;notnull:number;dflt_value:unknown}>;
      for (const c of [ids[i]!, ...(i === 2 ? [] : S)]) assert.equal(cols.find(x => x.name === c)?.notnull, 1, c);
      assert.ok(cols.every(c => c.dflt_value === null));
      assert.doesNotMatch(source, /\b(?:config_revision|bootstrap_ref|expected_workspace_revision|expected_workspace_manifest_id|health_ttl_ms)\b/u);
      const keys = (db.prepare("SELECT name FROM pragma_index_list(?) WHERE [unique]=1 AND partial=0").all(table) as Array<{name:string}>).map(index =>
        (db.prepare("SELECT name,coll FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno").all(index.name) as Array<{name:string;coll:string}>).map(c => {
          assert.equal(c.coll, "BINARY"); return c.name;
        }));
      const expected = i === 2 ? [ids[i]!] : i === 3 ? [...S, ids[i]!, "route_id"] : [...S, ids[i]!];
      assert.ok(keys.some(k => JSON.stringify(k) === JSON.stringify(expected)), "same-Session complete candidate");
      for (const suffix of ["no_replace", "identity_immutable", "retained"])
        assert.ok(objects.some(o => o.name === `${table}_${suffix}`), `${table}_${suffix}`);
      assert.equal((db.prepare("SELECT total_changes() AS n").get() as {n:number}).n, 0);
    } finally {db.close();}
  });
  test(`${driver}: startup typed 17-column cycles use real route/lifecycle keys and exact timing`, () => {
    const source = declared(tables[0]!).sql; const db = open();
    try {
      const rows = db.prepare("SELECT id,seq,[table],[from],[to] FROM pragma_foreign_key_list(?) ORDER BY id,seq").all(tables[0]!) as
        Array<{id:number;seq:number;table:string;from:string;to:string}>;
      for (const [parent, suffix, deferred] of [
        ["platform_session_lazy_startups","lazy_startup_id",true],
        ["platform_session_lifecycle_recovery_operations","recovery_operation_id",false],
      ] as const) {
        const edge = rows.filter(r => r.table === parent); assert.equal(edge.length,17);
        const keys = (db.prepare("SELECT name FROM pragma_index_list(?) WHERE [unique]=1 AND partial=0").all(parent) as Array<{name:string}>).map(index =>
          (db.prepare("SELECT name FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno").all(index.name) as Array<{name:string}>).map(c => c.name));
        assert.ok(keys.some(k => JSON.stringify(k) === JSON.stringify(edge.map(r => r.to))));
        assert.equal(edge.at(-1)?.to,suffix);
        const match = source.match(new RegExp(`REFERENCES ${parent}\\([^)]*\\)(\\s+DEFERRABLE INITIALLY DEFERRED)?`,"u"));
        assert.ok(match); assert.equal(Boolean(match[1]), deferred);
      }
      const identity=[...S,"scope_kind","scope_id","scope_epoch","batch_kind","batch_id","batch_member_ordinal",
        "route_id","generation","sandbox_instance_id","config_version","configuration_digest","resolved_bundle_digest","deployment_epoch"];
      const forward=rows.filter(r=>r.table==="route_generations");
      assert.deepEqual(forward.map(r=>r.from),identity);assert.deepEqual(forward.map(r=>r.to),identity);
      assert.doesNotMatch(source,/REFERENCES route_generations\([^)]*\)\s+DEFERRABLE/u,"startup sees its already-born exact route");
      const reverse=db.prepare("SELECT [from],[to] FROM pragma_foreign_key_list('route_generations') WHERE [table]='prepared_route_startups' ORDER BY seq").all() as Array<{from:string;to:string}>;
      assert.deepEqual(reverse.map(r=>r.from),identity);assert.deepEqual(reverse.map(r=>r.to),identity);
      const routeSource=SESSION_ROUTE_V12_SCHEMA_OBJECTS.find(o=>o.type==="table"&&o.name==="route_generations")!.sql;
      assert.match(routeSource,/REFERENCES prepared_route_startups\([^)]*\)\s+DEFERRABLE INITIALLY DEFERRED/u,"route precedes batch seal and startup");
      for(const table of ["route_generations","prepared_route_startups"]){
        const cols=db.prepare("SELECT name,[notnull] AS required FROM pragma_table_xinfo(?)").all(table) as Array<{name:string;required:number}>;
        for(const name of identity)assert.equal(cols.find(c=>c.name===name)?.required,1,table+":"+name+" cannot disable the cycle through MATCH SIMPLE");
        const keys=(db.prepare("SELECT name FROM pragma_index_list(?) WHERE [unique]=1 AND partial=0").all(table) as Array<{name:string}>).map(index=>
          (db.prepare("SELECT name,coll FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno").all(index.name) as Array<{name:string;coll:string}>));
        const key=keys.find(k=>JSON.stringify(k.map(c=>c.name))===JSON.stringify(identity));assert.ok(key);
        assert.ok(key.every(c=>c.coll==="BINARY"));
      }
    } finally {db.close();}
  });
  test(`${driver}: four X fragments have exact deferred owner edge; cleanup child has none`, () => {
    const db = open();
    try {
      for (const [i, table] of tables.entries()) {
        const source = declared(table).sql;
        const cols = db.prepare("SELECT name FROM pragma_table_xinfo(?) WHERE name GLOB 'rotate_*'").all(table);
        assert.equal(cols.length, i === 3 ? 0 : 13);
        assert.ok(!objects.some(o => o.table === table && /_rotate_(ownership_immutable|owned_retained)$/u.test(o.name)), "rotate owner alone emits X guards");
        if (i !== 3) assert.match(source, /REFERENCES fleet_rotate_child_ref\([^)]*\)\s+DEFERRABLE INITIALLY DEFERRED/u);
      }
    } finally {db.close();}
  });
  test(`${driver}: cleanup parent is deferred and all optional restore references are Session-scoped`, () => {
    const source = declared(tables[3]!).sql;
    assert.match(source, /REFERENCES prepared_route_startup_cleanup_operations\(recovery_operation_id\)\s+DEFERRABLE INITIALLY DEFERRED/u);
    const db = open();
    try {
      for (const [table,parent] of [[tables[1]!,"workspace_operations"],[tables[3]!,"workspace_operations"],
        [tables[3]!,"prepared_restore_crash_recoveries"],[tables[4]!,"prepared_route_startups"]]) {
        const rows = db.prepare("SELECT [from] FROM pragma_foreign_key_list(?) WHERE [table]=? ORDER BY id,seq").all(table!,parent!) as Array<{from:string}>;
        assert.deepEqual(rows.slice(0,3).map(r => r.from),S);
      }
    } finally {db.close();}
  });
  test(`${driver}: cleanup terminal restore matrix rejects NULL bypass and unrelated recovery selectors`, () => {
    const expr = checks(declared(tables[3]!).sql).find(c => c.includes("restore_terminal_result = 'NONE'")); assert.ok(expr);
    const db = open();
    try {
      const q=db.prepare(`WITH proposed(restore_terminal_result,restore_operation_id,restore_recovery_operation_id) AS (VALUES (?,?,?))
        SELECT ((${expr}) IS NOT 0) AS accepted FROM proposed`);
      for(const [result,operation,recovery,accepted] of [
        ["NONE",null,null,1],["FINISHED","w",null,1],["FINISHED","w","r",1],["TRUSTED_ABORTED","w","r",1],
        ["NONE","w",null,0],["NONE",null,"r",0],["FINISHED",null,"r",0],
        ["TRUSTED_ABORTED","w",null,0],["TRUSTED_ABORTED",null,null,0],[null,"w","r",0],["UNKNOWN","w","r",0],
      ] as const) assert.equal((q.get(result,operation,recovery) as {accepted:number}).accepted,accepted);
    } finally {db.close();}
  });
  test(`${driver}: receipt observations cannot appear during cleanup or change after their phase`, () => {
    declared(tables[0]!);
    const o=objects.find(o=>o.name==="prepared_route_startups_observation_phase"); assert.ok(o);
    const predicate=o.sql.slice(o.sql.indexOf("WHEN ")+5,o.sql.indexOf("\nBEGIN"));
    const fields=[...new Set([...predicate.matchAll(/(?:NEW|OLD)\.([a-z_]+)/gu)].map(m=>m[1]!))];
    const db=open();
    try {
      const q=db.prepare(`WITH old_values(${fields.join(",")}) AS (VALUES (${fields.map(()=>"?").join(",")})),
        new_values(${fields.join(",")}) AS (VALUES (${fields.map(()=>"?").join(",")}))
        SELECT (${predicate}) AS reject FROM old_values AS OLD, new_values AS NEW`);
      for(const [from,to,field,allow] of [["INTENDED","ALLOCATED","container_id",true],
        ["INTENDED","CLEANUP_REQUIRED","container_id",false],["ALLOCATED","HEALTHY","health_authenticated",true],
        ["ALLOCATED","CLEANUP_REQUIRED","health_authenticated",false],["HEALTHY","ACTIVE","health_observed_at_ms",false]] as const) {
        const before=fields.map(f=>f==="phase"?from:null);
        const after=fields.map(f=>f==="phase"?to:f===field?"new-observation":null);
        assert.equal((q.get(...before,...after) as {reject:number}).reject,allow?0:1,`${from}->${to}: ${field}`);
      }
    } finally {db.close();}
  });
  test(`${driver}: X CHECKs reject all 8190 partial ownership masks per shared table`, () => {
    const db=open();
    try {
      for(const [i,table] of tables.entries()) {
        if(i===3) continue;
        const expr=checks(declared(table).sql).find(c=>c.includes("rotate_operation_id IS NULL")); assert.ok(expr);
        const names=(db.prepare("SELECT name FROM pragma_table_xinfo(?) WHERE name GLOB 'rotate_*' ORDER BY cid").all(table) as Array<{name:string}>).map(c=>c.name);
        const kind=["STARTUP_ROUTE","RESTORE_RECOVERY","PREPARED_CLEANUP","","STARTUP_ORPHAN_RECOVERY"][i]!;
        const full=names.map(n=>n==="rotate_scope_claim_kind"?"ROTATE":n==="rotate_scope_claim_shape"?"ROTATE_ACTIVE":n==="rotate_child_kind"?kind:n==="rotate_child_authority_id"?"owner":"value");
        const q=db.prepare(`WITH proposed(${ids[i]},${names.join(",")}) AS (VALUES (?,${names.map(()=>"?").join(",")}))
          SELECT ((${expr}) IS NOT 0) AS accepted FROM proposed`);
        for(let mask=0;mask<8192;mask++) assert.equal((q.get("owner",...full.map((v,j)=>mask&(1<<j)?v:null)) as {accepted:number}).accepted,
          mask===0||mask===8191?1:0,`${table} mask ${mask}`);
        assert.equal((q.get("OTHER",...full) as {accepted:number}).accepted,0);
      }
    } finally {db.close();}
  });
  test(`${driver}: no-replace predicates cover every unique candidate and explicit rowid`, () => {
    const db=open();
    try {
      for(const [i,table] of tables.entries()) {
        declared(table);
        const o=objects.find(o=>o.name===`${table}_no_replace`); assert.ok(o);
        const predicate=o.sql.slice(o.sql.indexOf("WHEN ")+5,o.sql.indexOf("\nBEGIN"));
        const keys=(db.prepare("SELECT name FROM pragma_index_list(?) WHERE [unique]=1 AND partial=0").all(table) as Array<{name:string}>).map(index =>
          (db.prepare("SELECT name FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno").all(index.name) as Array<{name:string}>).map(c=>c.name));
        if(i!==3) keys.push(["rowid"]);
        const cols=[...new Set(keys.flat())];
        const q=db.prepare(`WITH ${table}(${cols.join(",")}) AS (VALUES (${cols.map(()=>"?").join(",")})),
          proposed(${cols.join(",")}) AS (VALUES (${cols.map(()=>"?").join(",")}))
          SELECT (${predicate}) AS reject FROM proposed AS NEW`);
        const old=cols.map(c=>`old-${c}`);
        assert.equal((q.get(...old,...cols.map(c=>`fresh-${c}`)) as {reject:number}).reject,0);
        for(const key of keys) assert.equal((q.get(...old,...cols.map(c=>key.includes(c)?`old-${c}`:`fresh-${c}`)) as {reject:number}).reject,1,`${table}:${key}`);
      }
    } finally {db.close();}
  });
  test(`${driver}: independent origin UUID/digest checks reject embedded NUL, case, width and suffix`, () => {
    const source=declared(tables[1]!).sql; const db=open();
    try {
      for(const [field,good] of [["restore_recovery_operation_id","12345678-1234-1234-1234-123456789abc"],["immutable_input_digest","a".repeat(64)]]) {
        const expr=checks(source).find(c=>c.includes(`CAST(${field} AS BLOB)`)); assert.ok(expr);
        const q=db.prepare(`WITH proposed(${field}) AS (VALUES (?)) SELECT ((${expr}) IS NOT 0) AS accepted FROM proposed`);
        assert.equal((q.get(good!) as {accepted:number}).accepted,1);
        for(const bad of [good!.toUpperCase(),good!.slice(1),good!+"a",good!+"\0",good!+"\0suffix","g".repeat(good!.length)])
          assert.equal((q.get(bad) as {accepted:number}).accepted,0);
      }
    } finally {db.close();}
  });
}
```
