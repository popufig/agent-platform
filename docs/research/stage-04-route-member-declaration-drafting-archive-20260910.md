# Stage-4 batch/generation declaration drafting archive — 2026-09-10

**Status:** [V] ISOLATED DECLARATIONS AND EXPRESSION CHECKS / [U] INCOMPLETE COUPLED ANNEX

## Authority and exact scope

[V] Decision #60 authorizes these route tables inside the six-owner physical cut. #62 delegates routine
SHA replies, not review, full literal freeze or intended implementation RED/GREEN. The controller owns
Session/configuration/binding/route authority; sandbox/Runtime inputs cannot mint any of it.
This archive is a recoverable draft, not an accepted final annex or repository implementation.

[V] Source directory: /tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime/.
Only its route owner was extended and one isolated test added. The repository discovery helper gained an
explicit --route-draft option and a present-parent candidate-key diagnostic. No repository runtime,
package or tsconfig postimage was applied. Prior scope/mutation archives, the old complete-annex draft,
and frozen A/R/P outputs remain untouched.

[V] The route source replaces the earlier scope-only isolated source
040f3be42d3dc9a3b9f72ca6fe39a8f4c26215d136c4b9d3303ceac4a5064520 in this successor only.
The unchanged 155-LF scope test remains archived in
stage-04-scope-declaration-drafting-archive-20260910.md at source SHA
0ffc3ad72e2bc084ec8e7a3c051fcf5101ce7358d91e5150a276db20092692d5.

## What is now literal and what remains unproved

[V] The route owner now declares three full table shapes, not CREATE/ALTER fragments:
scope 11 columns, batch 39 columns and generation 32 columns. It exports the same two schema values and
no operational API. The 24 explicit objects are 3 tables, 1 index and 20 reject-only triggers.
Scope-command remains sole owner of batch claim-link immutability and retention; rotate remains sole owner
of its two batch X guards. None of those four guards is duplicated here.

[V] Batch has all seven required non-partial BINARY PK/UNIQUE interfaces and the exact 13-column X
CHECK/FK. Generation has ten non-partial BINARY PK/UNIQUE interfaces, including the two PSE route parents,
the ten-column mutation C identity and both complete 17-column typed member parents. Batch-to-lazy and
route-to-lazy are deferred; the two FAILED-recovery reverse edges are immediate. Route-to-future-batch and
scope-to-selected-batch are deferred. FK actions are NO ACTION. IDs have explicit NOT NULL and no defaults.

[V] Reject-only drafts include child-first exact member count/ordinal/branch batch seal; generation
birth-before-batch; complete active Fleet binding at batch birth; derived Fleet member exact Session/C;
selected Session-local profile; all independent PK/UNIQUE/physical-rowid replacement conflict domains;
positive rowid and immutable identity. These trigger bodies are declared but have no full-parent DML
execution credit yet. The final complete graph must validate currentness, claims, temporal transitions,
recovery and pointer interactions instead of treating these local guards as sufficient.

[R] Self-review found an impossible extra route-to-scope (scope,kind,S) FK: every Fleet route has S while
the Fleet scope must have all-null S. Removed that edge. The mandatory two-column scope FK remains;
Session-local same-S scope admission is explicit in the route birth guard and its full typed owner.
The batch's nullable S scope FK remains correct and unchanged. A two-driver declaration probe records
14 passes / 2 exact extra-FK failures before repair; this is structural evidence, not a transaction proof.

## Baseline dispositions and remaining coupling work

[V] Baseline read: control-plane-authority.ts:1398 and :1411; target projection:
route-turn-authority.md:1093–1222, :2093–2210 and :2909–2925, plus #60.
The historical installer is never imported or executed.

| Historical batch columns | Draft disposition and reason |
|---|---|
| batch_id, scope_id, scope_epoch | Retain; strengthen identity/NOT NULL and full scope key. |
| batch_secret_hash | Retain 32-byte verifier; no plaintext capability or new secret-storage mechanism. |
| state | Retain existing seven labels; transition/owner authorization remains coupled-annex work. |
| prepare_expires_at_ms, route_ttl_ms | Retain explicit positive bounded-by-creation timing; no defaults/workflow. |
| created_at_ms, activated_at_ms | Retain; birth attribution immutable and activation initially absent. |
| New typed/claim/X fields | Exact accepted scope, not historical aliases. |

| Historical generation columns | Draft disposition and reason |
|---|---|
| route_id, S, deployment_epoch, generation, scope_id/epoch, batch_id/ordinal, sandbox_instance_id | Retain; expose accepted complete candidate keys and explicit positive/canonical identity. |
| config_revision | Exclude; exact C is the sole accepted target authority, no derived revision alias. |
| rig_slot_id | Exclude from target projection; Fleet identity selects the canonical binding member ordinal. |
| transport | Replace with target host_id/host_boot_id/endpoint_ref; no host filesystem path resolver. |
| activation_token, route_secret | Exclude plaintext capability storage; target carries activation_secret_hash. |
| activation_token_hash, route_secret_hash | Replace the historical two-secret shape with the target single activation verifier name; production storage/projection remains unverified. |
| state | Target closed PREPARED/ACTIVE/DRAINING/RETIRED/FAILED set; historical SUPERSEDED/EXPIRED labels excluded. Full transition evidence remains pending. |
| route_ttl_ms, expires_at_ms | Not in target route projection; batch timing retained. Before final freeze verify every lifecycle/startup reader, deadline and cleanup disposition; this draft does not establish complete expiry semantics. |
| created_at_ms, retired_at_ms | Retain target fields. |
| activated_at_ms | Target spelling published_at_ms; no compatibility column or reader. |

[U] Historical secondary indexes need final coupled dispositions before freeze: live_route_transport is
replaced by retained generation-unique host/boot/endpoint identity; batch_rig_slot is replaced by exact binding
selection plus batch ordinal; live_route_session is not emitted in this draft. Prove the accepted PSE
prepared/current and complete activation/admission replacement constraints across all lifecycle schedules
before claiming that last index's semantic replacement. No final index inventory or layout evidence is
claimed. Any genuine material fork goes to Boss; an ordinary literal repair stays within #60.

[U] Continue the lifecycle and startup physical owners, then workspace/retirement/cross guards and complete
scope/rotate/recovery composition. Full batch claim/current-deployment checks, source/current-C admission,
retained timestamps/state transitions, prepared/current pointers, typed reverse-totality, B1 real scope
replacement, B2/B3/manifest repairs and exact layout benchmark remain. Batch declarations do not expose
Stage-9 preparation/activation/recovery operations. No Stage-8/9 behavior is pulled forward.

## Measured checks, not formal Stage-4 RED/GREEN

[V] Pinned Node v24.15.0. First isolated declaration tests: 10/10 failed independently for absent batch or
generation declarations. Added declaration checks then passed after local generation syntax repair.
A later structural probe isolated the extra-FK defect (14/16 pass; 2 expected failures), then final scope +
member tests pass 24/24 with zero skips/todos. The tests execute full owner CREATE statements and extracted
CHECK expressions; no row is inserted into a physical authority table. They enumerate every 13-bit X
presence mask (8,192 per driver), all eight-field branch selector masks for each of the three kinds, exact
candidate-key collations and FK order/timing. This is not formal post-review repository RED/GREEN.

[V] Strict standalone typecheck passes for the route source and two tests using --ignoreConfig; that does
not replace the final two project typecheck gates. Initial generated UUID SQL had an overbroad text
replacement typo; it was repaired before the final green run, not credited as an intended failure.
No Opus review has been started or consumed for the complete annex.

[V] Discovery helper SHA 23ca7bf70143aa750620d882353e38756f403e4e548c59f1638ca88419b81e84, 8632 bytes.
With --route-draft, two drivers report 309 objects / 55 tables, identical complete structural ledgers,
zero row changes and zero missing BINARY candidate keys among existing parents. There are eleven remaining
ordered FKs to six already-approved missing parents (reconciliation, lifecycle child, candidate, rotate
child, lazy startup and FAILED recovery). Historical B1's lazy relation is still a diagnostic input;
the inventory is not the final composition and must not be called a two-scope final design.
Absent-parent and SQL-body execution gaps remain; 309/55 are observations, not target counts.

```sh
# In the isolated runtime.
npm exec --yes --package=node@24.15.0 -- node --import tsx --test src/platform/session-route-v12-member-declaration.test.ts src/platform/session-route-v12-scope-declaration.test.ts
npm exec --yes --package=node@24.15.0 -- node node_modules/typescript/bin/tsc --ignoreConfig --noEmit --target es2022 --module nodenext --moduleResolution nodenext --allowImportingTsExtensions --strict --skipLibCheck src/platform/session-route-v12-schema.ts src/platform/session-route-v12-member-declaration.test.ts src/platform/session-route-v12-scope-declaration.test.ts
npm exec --yes --package=node@24.15.0 -- node --import tsx /Users/simon/Documents/code/agent-platform/docs/research/.stage-04-successor-inventory.mjs /tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime --route-draft
```

[V] Logs under /tmp/agent-platform-stage4-successor-20260910.RO2F50/:

| File | SHA-256 | bytes |
|---|---|---:|
| route-member-draft-red.log | 73f1290fedbe0eb88d0a1d71636dd0d3a9b84f7b3c9c3f00ce7897e23c0b617b | 12610 |
| route-member-branch-probe.log | a8bcde99f93f8a1a95e2e3bb21535ee6d2def503db03043adaccc70eccd72a67 | 4409 |
| route-member-draft-green.log | d4fb5429d24aa07c72688bca62887514751a0bf94fdfd6f7a41050137eb28070 | 2695 |
| inventory-route-members.json | 1809a7d625100a9023a9633da408da7ebec6c3cff20cbf96fdd5848ddde83893 | 1518080 |

[V] Existing repository restore/retention verifier (--postimages) and git diff --check still pass.
No stage receipt or next-stage advancement is implied; persistent Stages 1–16 goal remains active.

## Exact recovery postimages

| Runtime-relative path | SHA-256 | LF | bytes |
|---|---|---:|---:|
| src/platform/session-route-v12-schema.ts | 144f0bbab672d0cffb41dafd822f0d32ef6a2c2b3380cda204199b0dd796bf1f | 478 | 35478 |
| src/platform/session-route-v12-member-declaration.test.ts | 6dfac4cacac1536ee9e04160e69e13d54ecef2bda5c167cf33ac517fbcf29034 | 186 | 12349 |

### src/platform/session-route-v12-schema.ts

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
      AND s.epoch IS NEW.scope_epoch AND s.state IS 'PREPARING' AND s.current_batch_id IS NEW.batch_id)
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
    AND s.scope_kind IS NEW.scope_kind AND s.state IS 'PREPARING' AND s.epoch IS NEW.scope_epoch
    AND s.current_batch_id IS NEW.batch_id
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

### src/platform/session-route-v12-member-declaration.test.ts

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
        ]) {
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
  }
}
```
