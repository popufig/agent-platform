# Stage-4 Workspace declaration drafting archive

**Status:** `[V] ISOLATED FULL DECLARATIONS / [U] COUPLED ANNEX AND AUTHORITY DML`

## Preservation and measured evidence

`[V]` Decision #60 selects complete workspace_operations (STRICT rowid) and
platform_workspace_manifest_candidates (STRICT WITHOUT ROWID). This archive preserves their full owner
and test in `/tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime/`.
The owner emits two tables, five indexes and thirteen reject-only triggers: twenty objects, no
data-changing trigger or workflow. Table column counts are operation 49 / candidate 33.

`[V]` No repository runtime/package/tsconfig postimage was changed. The original Stages 1–16 goal remains
active, and Decision #62 requires no new routine SHA reply. The Stage-4 complete-annex Opus review remains
unused. No completed Stage-3 packet, reviewed input, receipt or handoff was rewritten.
Index remains `405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b`.
The exact Stage-3 P-substitution verifier still passes 49 current inputs / three current postimages,
27 unchanged historical restore inputs and four unchanged A outputs.

`[V]` Initial declaration tests: fourteen independent missing-owner failures. An object-key CTE positive
initially passed JavaScript number 7, which drivers bind as REAL in a typeless CTE; CAST yielded 7.0 instead
of the STRICT INTEGER column's 7. The test now binds 7n. This is a test-affinity correction, not a source
cast/fallback. A further digest-identity test found the old nullable-then-attached candidate selector:
14 pass / two fail, repaired by immutable candidate_generation and an explicitly non-null CAPTURE selector.
Finally audit-phase probes found that an absent ready timestamp could be forged in a later orphan/delete
transition: 20 pass / two fail, repaired by a phase-specific reject-only guard.

`[V]` Final scope/route/lifecycle/startup/workspace declaration/expression suite: 94/94, no skips/todos,
exit 0; Workspace contributes 22 cases. Strict standalone TypeScript with noUncheckedIndexedAccess passes.
These are local SQL-expression/declaration probes, not real-parent INSERT/COMMIT/UPDATE/REPLACE/DELETE
schedules or formal repository intended RED/GREEN.

`[V]` Initial evidence `stage-04-workspace-declaration-drafting-evidence-20260910.json`,
SHA `059b84b7a4e9cdce5787daf040f4e5537606ffa9af45776a88bfa4144e38e60e`, is preserved.
Final audit supplement `stage-04-workspace-declaration-audit-evidence-20260910.json`,
SHA `e597922aafa94d50ab1d8eb7e93557bf681936e45ebcfd86131d3f91cc9f97c9`,
records the final full source pins, 94-case run, audit RED and integrated discovery.

`[V]` Both engines (SQLite 3.51.3/3.53.4) have identical 392-object/67-table inventories, zero row changes,
and no present-parent candidate-key gaps. Nine outgoing FKs still reach three approved missing parents:
fleet_scope_lifecycle_child_ref, fleet_rotate_child_ref and route_retirements. Trigger-time dependencies
also remain (scope/claim/drain and coupled guards); this is not a complete closure count.
Profile-parent EXPLAIN compiles to 94 bytecode rows on both engines, without DELETE execution.
Full raw inventory `/tmp/agent-platform-stage4-successor-20260910.RO2F50/inventory-workspace-audit-final.json`,
SHA `68f45d2d9b917a013fbb65d8fdbe102295d0c7966b46b41eea210ae8b620bed6` (2,343,980 bytes).
Helper SHA `43cbd3035dafcb378711abe271e7c2a2bfbebab3bef3074640871aa59c6306a3` adds cumulative --workspace-draft and preserves previous modes.

## Exact physical selections and adversarial limits

`[V]` Candidate exposes separate BINARY keys (S,manifest_generation) and (S,manifest_id), plus permanent
object_key uniqueness; global manifest/mutation uniqueness from the historical baseline is retained.
Capture operation is inserted first with the preselected immutable candidate generation; its candidate FK
is deferred. Candidate-to-(S,operation_id,mutation_id) is immediate, preserving a real operation-before-
candidate order. A later candidate selector update cannot silently change the immutable v2 digest tuple.
This does not implement candidate birth or require a database counter advance without its paired guards.

`[V]` Source Workspace proof uses (S,base_workspace_version), distinct from candidate generation. Route
snapshot is either all-null or complete route/generation/sandbox/deployment, with the full ten-column
real route/C parent. RESTORE has full seventeen-column typed lazy/FAILED owner keys with deferred/immediate
timing respectively. CAPTURE has every RESTORE-only field null. Selected-proof reverse guard joins the
exact PSE workspace_version and refuses departure from READY only while that proof selects this manifest;
it neither detaches a pointer nor publishes a proof. Scalar tests reject foreign Session proofs and show
that older/future unselected proofs are not treated as current.

`[V]` The old object's path-component helper accepted only 1–128 ASCII [A-Za-z0-9_-] characters, while
frozen R accepts bounded opaque UTF-8 identifiers. The fresh physical byte selection for each identity
component is lowercase hexadecimal of its original UTF-8 bytes:
org/<hex-org>/agent/<hex-agent>/session/<hex-session>/manifest-generation/<decimal-generation>/<digest>.
This is one generation-owned representation, not dual acceptance or migration. It preserves the selected
path hierarchy, supports all valid bounded R identifiers without slash ambiguity, and requires neither a
new table nor sandbox input. Tests cover UTF-8/slashes, wrong Session/digest/generation, zero-padded counters,
raw predecessor spelling and suffix/NUL aliases. Trusted writers/readers still must perform fatal UTF-8 and
semantic codec checks; SQLite TEXT does not establish UTF-8 validity.

`[V]` The fresh operation kind set is CAPTURE/RESTORE, matching the concrete reconciliation/rotate kinds
and canonical operation-v2 source in route-turn-authority §§2.1B/2.2.1/2.6. Historical EXPIRE/UPLOAD and
WORKSPACE_UPLOAD/WORKSPACE_EVICT_CAPTURE paths are not imported as additional authority: the final Admin
purpose matrix in §5.0 has no those predecessor purpose tokens. No operational expiry/upload functionality
is implemented or credited here. Future product behavior must use accepted authority rather than reviving
these excluded diagnostic paths.

`[U]` The full candidate generation_birth/AFTER INSERT generation_advance/allocator monotonic trio still
must be implemented together against the real current capture owner. No standalone counter increment,
MAX reconstruction or second allocator is selected. Current-C/deployment/lease/purpose/phase, exact nullable
base-proof match, candidate-to-operation selected generation/kind equality, claim-bound state transitions,
PUT digest/size proof, terminal workspace operation result/error semantics, restore roots and all retirement
reverse edges remain full-annex obligations. Complete rows, PRAGMA-negative history attacks, race/fault
schedules and physical-layout measurements remain required. Exact final codecs and final annex review may
refine these drafts; there is no external PASS or Stage-4 completion.

## Exhaustive excluded-baseline column dispositions

`[V]` Baseline: control-plane-authority.ts:1992 and :2066. Retain below means retain the field's evidence
role, not its old SQL or operational implementation. Every baseline column appears once.

### workspace_manifest_candidates

| Baseline column | Disposition / final field | Reason |
|---|---|---|
| `org_id` | retain: `org_id` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `agent_id` | retain: `agent_id` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `session_id` | retain: `session_id` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `manifest_generation` | retain: `manifest_generation` | Retain independent candidate identity, never route generation or current Workspace version. |
| `manifest_id` | retain: `manifest_id` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `mutation_id` | retain: `mutation_id` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `deployment_epoch` | retain: `deployment_epoch` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `route_id` | retain: `route_id` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `route_generation` | retain: `route_generation` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `config_revision` | replace: `config_version, configuration_digest, resolved_bundle_digest` | Replace predecessor revision with exact C and real R parent; no alias or old reader. |
| `expected_prior_manifest_id` | replace: `base_manifest_id` | Rename to normative base selector; pair with added non-null base_workspace_version proof. |
| `object_key` | retain: `object_key` | Replace raw ASCII-only component construction with one unambiguous lowercase UTF-8-hex component encoding; keep permanent UNIQUE. |
| `bundle_digest` | retain: `bundle_digest` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `bundle_byte_size` | retain: `bundle_byte_size` | Retain bounded Alpha metadata: <=1 GiB and combined <=1,000,000 entries; no object durability evidence from counts. |
| `file_count` | retain: `file_count` | Retain bounded Alpha metadata: <=1 GiB and combined <=1,000,000 entries; no object durability evidence from counts. |
| `directory_count` | retain: `directory_count` | Retain bounded Alpha metadata: <=1 GiB and combined <=1,000,000 entries; no object durability evidence from counts. |
| `base_image_digest` | retain: `base_image_digest` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `state` | retain: `state` | Retain closed state machine; no PUBLISHED candidate state or terminal resurrection. |
| `claim_secret_hash` | retain: `claim_secret_hash` | Retain 32-byte verifier only; raw capabilities and their operational derivation are not stored or implemented. |
| `claim_expires_at_ms` | retain: `claim_expires_at_ms` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `deletion_secret_hash` | retain: `deletion_secret_hash` | Retain 32-byte verifier only; raw capabilities and their operational derivation are not stored or implemented. |
| `deletion_claim_expires_at_ms` | retain: `deletion_claim_expires_at_ms` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `created_at_ms` | retain: `created_at_ms` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `ready_at_ms` | retain: `ready_at_ms` | Retain write-once audit time; first appearance is restricted to its exact state transition. |
| `orphaned_at_ms` | retain: `orphaned_at_ms` | Retain write-once audit time; first appearance is restricted to its exact state transition. |
| `deleting_at_ms` | retain: `deleting_at_ms` | Retain write-once audit time; first appearance is restricted to its exact state transition. |
| `deleted_at_ms` | retain: `deleted_at_ms` | Retain write-once audit time; first appearance is restricted to its exact state transition. |

`[V]` Added fields: `capture_operation_id`, `sandbox_instance_id`, `route_deployment_epoch`, `base_workspace_version`.

### workspace_operations

| Baseline column | Disposition / final field | Reason |
|---|---|---|
| `operation_id` | retain: `operation_id` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `mutation_id` | retain: `mutation_id` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `org_id` | retain: `org_id` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `agent_id` | retain: `agent_id` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `session_id` | retain: `session_id` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `kind` | retain: `kind` | Replace predecessor four-kind set with accepted CAPTURE/RESTORE; do not import EXPIRE/UPLOAD operational paths. |
| `state` | retain: `state` | Retain closed state machine; no PUBLISHED candidate state or terminal resurrection. |
| `candidate_generation` | retain: `candidate_generation` | Retain but freeze at operation birth; CAPTURE non-null, RESTORE null. No late attach changing immutable v2 input. |
| `expected_manifest_id` | retain: `expected_manifest_id` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `expected_workspace_revision` | retain: `expected_workspace_revision` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `principal_kind` | retain: `principal_kind` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `principal_id` | retain: `principal_id` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `trace_id` | retain: `trace_id` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `target_route_id` | retain: `target_route_id` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `retirement_id` | retain: `retirement_id` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `restore_destination_root` | retain: `restore_destination_root` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `restore_staging_root` | retain: `restore_staging_root` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `error_code` | retain: `error_code` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `error_detail` | retain: `error_detail` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `started_at_ms` | retain: `started_at_ms` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |
| `finished_at_ms` | retain: `finished_at_ms` | Retain evidence role with explicit storage/nullability and local history guards; cross-owner authorization remains required. |

`[V]` Added fields: `scope_kind`, `batch_kind`, `scope_id`, `scope_epoch`, `batch_id`, `batch_member_ordinal`, `route_generation`, `sandbox_instance_id`, `config_version`, `configuration_digest`, `resolved_bundle_digest`, `startup_deployment_epoch`, `session_lazy_startup_id`, `failed_recovery_operation_id`, `immutable_input_digest`, `rotate_operation_id`, `rotate_step_ordinal`, `rotate_scope_claim_id`, `rotate_scope_claim_epoch`, `rotate_scope_id`, `rotate_scope_claim_kind`, `rotate_scope_claim_shape`, `rotate_immutable_request_digest`, `rotate_child_kind`, `rotate_child_authority_id`, `rotate_creator_executor_epoch`, `rotate_creator_deployment_epoch`, `rotate_immutable_child_digest`.

## Complete isolated source and test postimages

### src/platform/session-workspace-v12-schema.ts

`[V]` SHA-256 `37508fbe58d1178a97f36bd444dfef0f55a1377553ec67b15ad39d5750ebe681`; 348 LF / 31,111 bytes.

```typescript
/**
 * Isolated Stage-4 complete Workspace declarations and local reject-only guards.
 * Exact current-capture/generation-advance/allocator coupling and cross-owner closure remain annex work.
 * No allocation, PUT, restore, publication, expiry or GC workflow is exported.
 */
import type { PublicationFragment, PublicationMutationSql } from "./control-plane-publication-kernel.ts";
export interface SessionWorkspaceSchemaObjectV12 {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}
function object(type: SessionWorkspaceSchemaObjectV12["type"], name: string, table: string, sql: string): SessionWorkspaceSchemaObjectV12 {
  return Object.freeze({type, name, table, sql});
}
export const SESSION_WORKSPACE_V12_SCHEMA_OBJECTS: readonly SessionWorkspaceSchemaObjectV12[] = Object.freeze([
  object("table", "workspace_operations", "workspace_operations", `CREATE TABLE workspace_operations (
  operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(operation_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(operation_id, char(0)) = 0),
  mutation_id TEXT COLLATE BINARY NOT NULL,
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  kind TEXT COLLATE BINARY NOT NULL CHECK (kind IN ('CAPTURE', 'RESTORE')),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('RUNNING', 'SUCCEEDED', 'FAILED', 'EXPIRED', 'ABORTED')),
  candidate_generation INTEGER CHECK (candidate_generation IS NULL OR candidate_generation >= 1),
  expected_manifest_id TEXT COLLATE BINARY,
  expected_workspace_revision INTEGER NOT NULL CHECK (expected_workspace_revision >= 0),
  principal_kind TEXT COLLATE BINARY NOT NULL CHECK (principal_kind IN ('ACTOR', 'SERVICE')),
  principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  target_route_id TEXT COLLATE BINARY,
  retirement_id TEXT COLLATE BINARY,
  restore_destination_root TEXT COLLATE BINARY CHECK (restore_destination_root IS NULL OR (length(CAST(restore_destination_root AS BLOB)) BETWEEN 1 AND 4096 AND instr(restore_destination_root, char(0)) = 0)),
  restore_staging_root TEXT COLLATE BINARY CHECK (restore_staging_root IS NULL OR (length(CAST(restore_staging_root AS BLOB)) BETWEEN 1 AND 4096 AND instr(restore_staging_root, char(0)) = 0)),
  scope_kind TEXT COLLATE BINARY CHECK (scope_kind IS NULL OR (scope_kind IN ('FLEET', 'SESSION_LAZY'))),
  batch_kind TEXT COLLATE BINARY CHECK (batch_kind IS NULL OR (batch_kind IN ('FLEET', 'SESSION_LAZY', 'FAILED_RECOVERY'))),
  scope_id TEXT COLLATE BINARY,
  scope_epoch INTEGER CHECK (scope_epoch IS NULL OR scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY,
  batch_member_ordinal INTEGER CHECK (batch_member_ordinal IS NULL OR batch_member_ordinal >= 0),
  route_generation INTEGER CHECK (route_generation IS NULL OR route_generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY,
  config_version INTEGER CHECK (config_version IS NULL OR config_version >= 1),
  configuration_digest TEXT COLLATE BINARY CHECK (configuration_digest IS NULL OR (length(CAST(configuration_digest AS BLOB)) = 64 AND instr(configuration_digest, char(0)) = 0 AND configuration_digest NOT GLOB '*[^0-9a-f]*')),
  resolved_bundle_digest TEXT COLLATE BINARY CHECK (resolved_bundle_digest IS NULL OR (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND instr(resolved_bundle_digest, char(0)) = 0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*')),
  startup_deployment_epoch INTEGER CHECK (startup_deployment_epoch IS NULL OR startup_deployment_epoch >= 1),
  session_lazy_startup_id TEXT COLLATE BINARY,
  failed_recovery_operation_id TEXT COLLATE BINARY,
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND instr(immutable_input_digest, char(0)) = 0 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*'),
  error_code TEXT COLLATE BINARY CHECK (error_code IS NULL OR (length(CAST(error_code AS BLOB)) BETWEEN 1 AND 1024 AND instr(error_code, char(0)) = 0)),
  error_detail TEXT COLLATE BINARY CHECK (error_detail IS NULL OR (length(CAST(error_detail AS BLOB)) BETWEEN 1 AND 65536 AND instr(error_detail, char(0)) = 0)),
  started_at_ms INTEGER NOT NULL CHECK (started_at_ms >= 0),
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
  PRIMARY KEY (operation_id),
  UNIQUE (mutation_id),
  UNIQUE (org_id, agent_id, session_id, operation_id),
  UNIQUE (org_id, agent_id, session_id, operation_id, mutation_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (org_id, agent_id, session_id, candidate_generation)
    REFERENCES platform_workspace_manifest_candidates(org_id, agent_id, session_id, manifest_generation)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, expected_workspace_revision)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, target_route_id)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id),
  FOREIGN KEY (org_id, agent_id, session_id, target_route_id, route_generation, sandbox_instance_id, startup_deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, retirement_id)
    REFERENCES route_retirements(org_id, agent_id, session_id, retirement_id),
  FOREIGN KEY (scope_id, scope_kind, scope_epoch, batch_id)
    REFERENCES route_batches(scope_id, scope_kind, scope_epoch, batch_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, target_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, session_lazy_startup_id)
    REFERENCES platform_session_lazy_startups(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, target_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, failed_recovery_operation_id)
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
      AND CAST(rotate_child_authority_id AS BLOB) = CAST(operation_id AS BLOB)
      AND (
        (kind COLLATE BINARY = 'CAPTURE'
          AND rotate_child_kind COLLATE BINARY = 'WORKSPACE_CAPTURE')
        OR (kind COLLATE BINARY = 'RESTORE'
          AND rotate_child_kind COLLATE BINARY = 'WORKSPACE_RESTORE')
      ))
    ),
  CHECK ((kind = 'CAPTURE' AND candidate_generation IS NOT NULL AND scope_kind IS NULL AND scope_id IS NULL AND scope_epoch IS NULL AND batch_kind IS NULL AND batch_id IS NULL AND batch_member_ordinal IS NULL AND target_route_id IS NULL AND route_generation IS NULL AND sandbox_instance_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND startup_deployment_epoch IS NULL AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NULL AND restore_destination_root IS NULL AND restore_staging_root IS NULL)
    OR (kind = 'RESTORE' AND scope_kind IS NOT NULL AND scope_id IS NOT NULL AND scope_epoch IS NOT NULL AND batch_kind IS NOT NULL AND batch_id IS NOT NULL AND batch_member_ordinal IS NOT NULL AND target_route_id IS NOT NULL AND route_generation IS NOT NULL AND sandbox_instance_id IS NOT NULL AND config_version IS NOT NULL AND configuration_digest IS NOT NULL AND resolved_bundle_digest IS NOT NULL AND startup_deployment_epoch IS NOT NULL
      AND candidate_generation IS NULL AND retirement_id IS NULL AND restore_destination_root IS NOT NULL AND restore_staging_root IS NOT NULL AND restore_destination_root <> restore_staging_root
      AND ((scope_kind = 'FLEET' AND batch_kind = 'FLEET' AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NULL)
        OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'SESSION_LAZY' AND session_lazy_startup_id IS NOT NULL AND failed_recovery_operation_id IS NULL AND rotate_operation_id IS NULL)
        OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'FAILED_RECOVERY' AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NOT NULL AND rotate_operation_id IS NULL)))),
  CHECK ((state = 'RUNNING' AND finished_at_ms IS NULL AND error_code IS NULL AND error_detail IS NULL) OR (state = 'SUCCEEDED' AND finished_at_ms IS NOT NULL AND error_code IS NULL AND error_detail IS NULL) OR (state IN ('FAILED', 'EXPIRED', 'ABORTED') AND finished_at_ms IS NOT NULL)),
  CHECK (finished_at_ms IS NULL OR finished_at_ms >= started_at_ms)
) STRICT`),
  object("trigger", "workspace_operation_no_replace", "workspace_operations", `CREATE TRIGGER workspace_operation_no_replace
BEFORE INSERT ON workspace_operations
WHEN EXISTS (SELECT 1 FROM workspace_operations AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.operation_id IS NOT NULL AND occupied.operation_id IS NEW.operation_id)
  OR (NEW.mutation_id IS NOT NULL AND occupied.mutation_id IS NEW.mutation_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.operation_id IS NOT NULL AND occupied.operation_id IS NEW.operation_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.operation_id IS NOT NULL AND occupied.operation_id IS NEW.operation_id AND NEW.mutation_id IS NOT NULL AND occupied.mutation_id IS NEW.mutation_id))
BEGIN SELECT RAISE(ABORT, 'Workspace identity or owned object cannot be replaced'); END`),
  object("trigger", "workspace_operation_identity_immutable", "workspace_operations", `CREATE TRIGGER workspace_operation_identity_immutable
BEFORE UPDATE ON workspace_operations
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.operation_id IS NOT OLD.operation_id
  OR NEW.mutation_id IS NOT OLD.mutation_id
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.kind IS NOT OLD.kind
  OR NEW.expected_manifest_id IS NOT OLD.expected_manifest_id
  OR NEW.expected_workspace_revision IS NOT OLD.expected_workspace_revision
  OR NEW.principal_kind IS NOT OLD.principal_kind
  OR NEW.principal_id IS NOT OLD.principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.target_route_id IS NOT OLD.target_route_id
  OR NEW.retirement_id IS NOT OLD.retirement_id
  OR NEW.restore_destination_root IS NOT OLD.restore_destination_root
  OR NEW.restore_staging_root IS NOT OLD.restore_staging_root
  OR NEW.scope_kind IS NOT OLD.scope_kind
  OR NEW.batch_kind IS NOT OLD.batch_kind
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.route_generation IS NOT OLD.route_generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.startup_deployment_epoch IS NOT OLD.startup_deployment_epoch
  OR NEW.session_lazy_startup_id IS NOT OLD.session_lazy_startup_id
  OR NEW.failed_recovery_operation_id IS NOT OLD.failed_recovery_operation_id
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.started_at_ms IS NOT OLD.started_at_ms
  OR NEW.candidate_generation IS NOT OLD.candidate_generation
  OR (OLD.finished_at_ms IS NOT NULL AND NEW.finished_at_ms IS NOT OLD.finished_at_ms)
BEGIN SELECT RAISE(ABORT, 'Workspace source identity is immutable'); END`),
  object("trigger", "workspace_operation_retained", "workspace_operations", `CREATE TRIGGER workspace_operation_retained
BEFORE DELETE ON workspace_operations
BEGIN SELECT RAISE(ABORT, 'Workspace authority tombstones are retained'); END`),
  object("trigger", "workspace_operation_storage_positive", "workspace_operations", `CREATE TRIGGER workspace_operation_storage_positive
AFTER INSERT ON workspace_operations
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'Workspace private rowid must be positive'); END`),
  object("trigger", "workspace_operation_birth_shape", "workspace_operations", `CREATE TRIGGER workspace_operation_birth_shape
BEFORE INSERT ON workspace_operations
WHEN NEW.state <> 'RUNNING'
BEGIN SELECT RAISE(ABORT, 'Workspace operation must begin RUNNING'); END`),
  object("trigger", "workspace_operation_state_monotonic", "workspace_operations", `CREATE TRIGGER workspace_operation_state_monotonic
BEFORE UPDATE ON workspace_operations
WHEN NOT (OLD.state = 'RUNNING' AND (NEW.state = 'RUNNING' OR NEW.state IN ('SUCCEEDED', 'FAILED', 'EXPIRED', 'ABORTED')))
BEGIN SELECT RAISE(ABORT, 'Workspace operation cannot reopen a terminal result'); END`),
  object("table", "platform_workspace_manifest_candidates", "platform_workspace_manifest_candidates", `CREATE TABLE platform_workspace_manifest_candidates (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  manifest_generation INTEGER NOT NULL CHECK (manifest_generation >= 1),
  manifest_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(manifest_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(manifest_id, char(0)) = 0),
  mutation_id TEXT COLLATE BINARY NOT NULL,
  capture_operation_id TEXT COLLATE BINARY NOT NULL,
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  route_id TEXT COLLATE BINARY,
  route_generation INTEGER CHECK (route_generation IS NULL OR route_generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY,
  route_deployment_epoch INTEGER CHECK (route_deployment_epoch IS NULL OR route_deployment_epoch >= 1),
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND instr(configuration_digest, char(0)) = 0 AND configuration_digest NOT GLOB '*[^0-9a-f]*'),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND instr(resolved_bundle_digest, char(0)) = 0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'),
  base_manifest_id TEXT COLLATE BINARY,
  base_workspace_version INTEGER NOT NULL CHECK (base_workspace_version >= 0),
  object_key TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(object_key AS BLOB)) BETWEEN 1 AND 16384 AND instr(object_key, char(0)) = 0),
  bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(bundle_digest AS BLOB)) = 64 AND instr(bundle_digest, char(0)) = 0 AND bundle_digest NOT GLOB '*[^0-9a-f]*'),
  bundle_byte_size INTEGER NOT NULL CHECK (bundle_byte_size BETWEEN 0 AND 1073741824),
  file_count INTEGER NOT NULL CHECK (file_count BETWEEN 0 AND 1000000),
  directory_count INTEGER NOT NULL CHECK (directory_count BETWEEN 0 AND 1000000),
  base_image_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(base_image_digest AS BLOB)) = 64 AND instr(base_image_digest, char(0)) = 0 AND base_image_digest NOT GLOB '*[^0-9a-f]*'),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('BUILDING', 'READY', 'ORPHANED', 'DELETING', 'DELETED')),
  claim_secret_hash BLOB CHECK (claim_secret_hash IS NULL OR length(claim_secret_hash) = 32),
  claim_expires_at_ms INTEGER CHECK (claim_expires_at_ms IS NULL OR claim_expires_at_ms >= 0),
  deletion_secret_hash BLOB CHECK (deletion_secret_hash IS NULL OR length(deletion_secret_hash) = 32),
  deletion_claim_expires_at_ms INTEGER CHECK (deletion_claim_expires_at_ms IS NULL OR deletion_claim_expires_at_ms >= 0),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  ready_at_ms INTEGER CHECK (ready_at_ms IS NULL OR ready_at_ms >= 0),
  orphaned_at_ms INTEGER CHECK (orphaned_at_ms IS NULL OR orphaned_at_ms >= 0),
  deleting_at_ms INTEGER CHECK (deleting_at_ms IS NULL OR deleting_at_ms >= 0),
  deleted_at_ms INTEGER CHECK (deleted_at_ms IS NULL OR deleted_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id, manifest_generation),
  UNIQUE (org_id, agent_id, session_id, manifest_id),
  UNIQUE (manifest_id),
  UNIQUE (object_key),
  UNIQUE (mutation_id),
  UNIQUE (capture_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_workspace_generation_allocators(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (org_id, agent_id, session_id, capture_operation_id, mutation_id)
    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id, mutation_id),
  FOREIGN KEY (org_id, agent_id, session_id, base_workspace_version)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, route_id, route_generation, sandbox_instance_id, route_deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  CHECK (file_count + directory_count <= 1000000),
  CHECK ((route_id IS NULL AND route_generation IS NULL AND sandbox_instance_id IS NULL AND route_deployment_epoch IS NULL) OR (route_id IS NOT NULL AND route_generation IS NOT NULL AND sandbox_instance_id IS NOT NULL AND route_deployment_epoch IS NOT NULL)),
  CHECK (object_key = 'org/' || lower(hex(CAST(org_id AS BLOB))) || '/agent/' || lower(hex(CAST(agent_id AS BLOB))) || '/session/' || lower(hex(CAST(session_id AS BLOB))) || '/manifest-generation/' || CAST(manifest_generation AS TEXT) || '/' || bundle_digest),
  CHECK ((state = 'BUILDING' AND claim_secret_hash IS NOT NULL AND claim_expires_at_ms IS NOT NULL AND claim_expires_at_ms > created_at_ms AND ready_at_ms IS NULL AND orphaned_at_ms IS NULL AND deleting_at_ms IS NULL AND deleted_at_ms IS NULL)
    OR (state = 'READY' AND claim_secret_hash IS NULL AND claim_expires_at_ms IS NULL AND ready_at_ms IS NOT NULL AND orphaned_at_ms IS NULL AND deleting_at_ms IS NULL AND deleted_at_ms IS NULL)
    OR (state = 'ORPHANED' AND claim_secret_hash IS NULL AND claim_expires_at_ms IS NULL AND orphaned_at_ms IS NOT NULL AND deleting_at_ms IS NULL AND deleted_at_ms IS NULL)
    OR (state = 'DELETING' AND claim_secret_hash IS NULL AND claim_expires_at_ms IS NULL AND orphaned_at_ms IS NOT NULL AND deleting_at_ms IS NOT NULL AND deleted_at_ms IS NULL)
    OR (state = 'DELETED' AND claim_secret_hash IS NULL AND claim_expires_at_ms IS NULL AND orphaned_at_ms IS NOT NULL AND deleting_at_ms IS NOT NULL AND deleted_at_ms IS NOT NULL)),
  CHECK ((state = 'DELETING' AND deletion_secret_hash IS NOT NULL AND deletion_claim_expires_at_ms IS NOT NULL AND deletion_claim_expires_at_ms > deleting_at_ms) OR (state <> 'DELETING' AND deletion_secret_hash IS NULL AND deletion_claim_expires_at_ms IS NULL)),
  CHECK ((ready_at_ms IS NULL OR ready_at_ms >= created_at_ms) AND (orphaned_at_ms IS NULL OR orphaned_at_ms >= created_at_ms) AND (deleting_at_ms IS NULL OR deleting_at_ms >= orphaned_at_ms) AND (deleted_at_ms IS NULL OR deleted_at_ms >= deleting_at_ms))
) STRICT, WITHOUT ROWID`),
  object("trigger", "workspace_candidate_no_replace", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_no_replace
BEFORE INSERT ON platform_workspace_manifest_candidates
WHEN EXISTS (SELECT 1 FROM platform_workspace_manifest_candidates AS occupied WHERE (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.manifest_generation IS NOT NULL AND occupied.manifest_generation IS NEW.manifest_generation)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.manifest_id IS NOT NULL AND occupied.manifest_id IS NEW.manifest_id)
  OR (NEW.manifest_id IS NOT NULL AND occupied.manifest_id IS NEW.manifest_id)
  OR (NEW.object_key IS NOT NULL AND occupied.object_key IS NEW.object_key)
  OR (NEW.mutation_id IS NOT NULL AND occupied.mutation_id IS NEW.mutation_id)
  OR (NEW.capture_operation_id IS NOT NULL AND occupied.capture_operation_id IS NEW.capture_operation_id))
BEGIN SELECT RAISE(ABORT, 'Workspace identity or owned object cannot be replaced'); END`),
  object("trigger", "workspace_candidate_identity_immutable", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_identity_immutable
BEFORE UPDATE ON platform_workspace_manifest_candidates
WHEN NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.manifest_generation IS NOT OLD.manifest_generation
  OR NEW.manifest_id IS NOT OLD.manifest_id
  OR NEW.mutation_id IS NOT OLD.mutation_id
  OR NEW.capture_operation_id IS NOT OLD.capture_operation_id
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.route_generation IS NOT OLD.route_generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.route_deployment_epoch IS NOT OLD.route_deployment_epoch
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.base_manifest_id IS NOT OLD.base_manifest_id
  OR NEW.base_workspace_version IS NOT OLD.base_workspace_version
  OR NEW.object_key IS NOT OLD.object_key
  OR NEW.bundle_digest IS NOT OLD.bundle_digest
  OR NEW.bundle_byte_size IS NOT OLD.bundle_byte_size
  OR NEW.file_count IS NOT OLD.file_count
  OR NEW.directory_count IS NOT OLD.directory_count
  OR NEW.base_image_digest IS NOT OLD.base_image_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.ready_at_ms IS NOT NULL AND NEW.ready_at_ms IS NOT OLD.ready_at_ms)
  OR (OLD.orphaned_at_ms IS NOT NULL AND NEW.orphaned_at_ms IS NOT OLD.orphaned_at_ms)
  OR (OLD.deleting_at_ms IS NOT NULL AND NEW.deleting_at_ms IS NOT OLD.deleting_at_ms)
  OR (OLD.deleted_at_ms IS NOT NULL AND NEW.deleted_at_ms IS NOT OLD.deleted_at_ms)
BEGIN SELECT RAISE(ABORT, 'Workspace source identity is immutable'); END`),
  object("trigger", "workspace_candidate_retained", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_retained
BEFORE DELETE ON platform_workspace_manifest_candidates
BEGIN SELECT RAISE(ABORT, 'Workspace authority tombstones are retained'); END`),
  object("trigger", "workspace_candidate_state_monotonic", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_state_monotonic
BEFORE UPDATE ON platform_workspace_manifest_candidates
WHEN NOT ((OLD.state = 'BUILDING' AND NEW.state IN ('READY', 'ORPHANED')) OR (OLD.state = 'READY' AND NEW.state = 'ORPHANED') OR (OLD.state = 'ORPHANED' AND NEW.state = 'DELETING') OR (OLD.state = 'DELETING' AND NEW.state = 'DELETED'))
BEGIN SELECT RAISE(ABORT, 'Workspace candidate state cannot reopen or renew ownership'); END`),
  object("trigger", "workspace_candidate_birth_shape", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_birth_shape
BEFORE INSERT ON platform_workspace_manifest_candidates
WHEN NEW.state <> 'BUILDING'
BEGIN SELECT RAISE(ABORT, 'Workspace candidate must begin BUILDING'); END`),
  object("trigger", "workspace_candidate_current_proof_reverse_guard", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_current_proof_reverse_guard
BEFORE UPDATE ON platform_workspace_manifest_candidates
WHEN OLD.state = 'READY' AND NEW.state <> 'READY' AND EXISTS (
  SELECT 1 FROM platform_session_execution AS execution
  JOIN platform_session_workspace_versions AS proof
    ON proof.org_id = execution.org_id AND proof.agent_id = execution.agent_id AND proof.session_id = execution.session_id
    AND proof.workspace_version = execution.workspace_version
  WHERE execution.org_id = OLD.org_id AND execution.agent_id = OLD.agent_id AND execution.session_id = OLD.session_id
    AND proof.workspace_manifest_id IS OLD.manifest_id
)
BEGIN SELECT RAISE(ABORT, 'current Workspace candidate must be detached through a newer proof first'); END`),
  object("index", "workspace_candidates_by_state", "platform_workspace_manifest_candidates", `CREATE INDEX workspace_candidates_by_state ON platform_workspace_manifest_candidates(state, orphaned_at_ms, manifest_id)`),
  object("index", "workspace_candidates_by_mutation", "platform_workspace_manifest_candidates", `CREATE INDEX workspace_candidates_by_mutation ON platform_workspace_manifest_candidates(mutation_id, state)`),
  object("index", "workspace_candidates_by_build_expiry", "platform_workspace_manifest_candidates", `CREATE INDEX workspace_candidates_by_build_expiry ON platform_workspace_manifest_candidates(state, claim_expires_at_ms, manifest_id)`),
  object("index", "workspace_candidates_by_delete_expiry", "platform_workspace_manifest_candidates", `CREATE INDEX workspace_candidates_by_delete_expiry ON platform_workspace_manifest_candidates(state, deletion_claim_expires_at_ms, manifest_id)`),
  object("index", "workspace_operations_by_state", "workspace_operations", `CREATE INDEX workspace_operations_by_state ON workspace_operations(state, started_at_ms, operation_id)`),
  object("trigger", "workspace_candidate_audit_phase", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_audit_phase
BEFORE UPDATE ON platform_workspace_manifest_candidates
WHEN (NEW.ready_at_ms IS NOT OLD.ready_at_ms AND NOT (OLD.state = 'BUILDING' AND NEW.state = 'READY'))
  OR (NEW.orphaned_at_ms IS NOT OLD.orphaned_at_ms AND NOT (OLD.state IN ('BUILDING', 'READY') AND NEW.state = 'ORPHANED'))
  OR (NEW.deleting_at_ms IS NOT OLD.deleting_at_ms AND NOT (OLD.state = 'ORPHANED' AND NEW.state = 'DELETING'))
  OR (NEW.deleted_at_ms IS NOT OLD.deleted_at_ms AND NOT (OLD.state = 'DELETING' AND NEW.state = 'DELETED'))
BEGIN SELECT RAISE(ABORT, 'Workspace audit times belong to their exact state transition'); END`),
]);
export const SESSION_WORKSPACE_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-workspace-v12",
  install(sql: PublicationMutationSql): void {
    for (const object of SESSION_WORKSPACE_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});
```

### src/platform/session-workspace-v12-declaration.test.ts

`[V]` SHA-256 `3284d538c2f4801354f39ebbde39e1dff224c9e18f1c741e808ca80c62ae1bf4`; 137 LF / 11,969 bytes.

```typescript
/** Complete declaration/expression probes only; no synthetic physical parent or operational API. */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite from "better-sqlite3";
import { SESSION_ROUTE_V12_SCHEMA_OBJECTS } from "./session-route-v12-schema.ts";
import { SESSION_LIFECYCLE_V12_SCHEMA_OBJECTS } from "./session-lifecycle-v12-schema.ts";
import { SESSION_STARTUP_V12_SCHEMA_OBJECTS } from "./session-startup-v12-schema.ts";
type Obj=Readonly<{type:string;name:string;table:string;sql:string}>;
const path="./session-workspace-v12-schema.ts";
let objects:readonly Obj[]=[];
try {objects=(await import(path)).SESSION_WORKSPACE_V12_SCHEMA_OBJECTS;}
catch(error){if((error as {code?:string}).code!=="ERR_MODULE_NOT_FOUND")throw error;}
const S=["org_id","agent_id","session_id"];
const candidate="platform_workspace_manifest_candidates",operation="workspace_operations";
function declared(name:string){const o=objects.find(o=>o.type==="table"&&o.name===name);assert.ok(o,`missing complete Workspace owner: ${name}`);return o;}
function checks(sql:string):string[]{
  const values:string[]=[];
  for(let start=0;(start=sql.indexOf("CHECK (",start))>=0;){
    const from=start+6;let depth=0,end=from,quote=false;
    for(;end<sql.length;end++){
      const c=sql[end];if(c==="'"){if(quote&&sql[end+1]==="'"){end++;continue;}quote=!quote;}
      else if(!quote){if(c==="(")depth++;else if(c===")"&&--depth===0)break;}
    }
    assert.ok(end<sql.length);values.push(sql.slice(from,end+1));start=end+1;
  }return values;
}
for(const driver of ["node:sqlite","better-sqlite3"] as const){
  function open(){const db=driver==="node:sqlite"?new DatabaseSync(":memory:"):new BetterSqlite(":memory:");
    db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF");
    for(const o of [...SESSION_ROUTE_V12_SCHEMA_OBJECTS,...SESSION_LIFECYCLE_V12_SCHEMA_OBJECTS,...SESSION_STARTUP_V12_SCHEMA_OBJECTS,...objects])db.exec(o.sql);
    return db;}
  for(const table of [candidate,operation])test(`${driver}: ${table} exact form and same-Session candidates`,()=>{
    const source=declared(table).sql,db=open();try{
      assert.deepEqual({...db.prepare("SELECT wr,strict FROM pragma_table_list WHERE schema='main' AND name=?").get(table) as object},{wr:table===candidate?1:0,strict:1});
      const cols=db.prepare("SELECT name,[notnull],dflt_value FROM pragma_table_xinfo(?)").all(table) as Array<{name:string;notnull:number;dflt_value:unknown}>;
      for(const s of [...S,table===candidate?"manifest_id":"operation_id"])assert.equal(cols.find(c=>c.name===s)?.notnull,1);
      assert.ok(cols.every(c=>c.dflt_value===null));
      const keys=(db.prepare("SELECT name FROM pragma_index_list(?) WHERE [unique]=1 AND partial=0").all(table) as Array<{name:string}>).map(i=>
        (db.prepare("SELECT name,coll FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno").all(i.name) as Array<{name:string;coll:string}>).map(c=>{assert.equal(c.coll,"BINARY");return c.name;}));
      for(const key of table===candidate?[[...S,"manifest_generation"],[...S,"manifest_id"],["object_key"]]:[[...S,"operation_id"]])
        assert.ok(keys.some(k=>JSON.stringify(k)===JSON.stringify(key)),key.join(","));
      assert.doesNotMatch(source,/\b(?:workspace_session_state|config_revision|PUBLISHED)\b/u);
      assert.equal((db.prepare("SELECT total_changes() AS n").get() as {n:number}).n,0);
    }finally{db.close();}
  });
  test(`${driver}: candidate closes allocator, capture, proof and exact route/C parents`,()=>{
    declared(candidate);const db=open();try{
      const rows=db.prepare("SELECT id,[table],[from],[to] FROM pragma_foreign_key_list(?) ORDER BY id,seq").all(candidate) as Array<{id:number;table:string;from:string;to:string}>;
      for(const [parent,width]of [["platform_workspace_generation_allocators",3],["mutations",4],["workspace_operations",5],["platform_session_workspace_versions",4],["route_generations",10]] as const){
        const edge=rows.filter(r=>r.table===parent);assert.equal(edge.length,width,parent);assert.deepEqual(edge.slice(0,3).map(r=>r.from),S);
      }
      const source=declared(candidate).sql;
      assert.match(source,/REFERENCES workspace_operations\([^)]*\)/u);
      assert.doesNotMatch(source,/REFERENCES workspace_operations\([^)]*\)\s+DEFERRABLE/u);
    }finally{db.close();}
  });
  test(`${driver}: RESTORE cycles have exact typed owner timing, CAPTURE candidate is deferred`,()=>{
    const source=declared(operation).sql;
    assert.match(source,/REFERENCES platform_session_lazy_startups\([^)]*\)\s+DEFERRABLE INITIALLY DEFERRED/u);
    assert.match(source,/REFERENCES platform_workspace_manifest_candidates\([^)]*\)\s+DEFERRABLE INITIALLY DEFERRED/u);
    assert.doesNotMatch(source,/REFERENCES platform_session_lifecycle_recovery_operations\([^)]*\)\s+DEFERRABLE/u);
    const db=open();try{
      for(const parent of ["platform_session_lazy_startups","platform_session_lifecycle_recovery_operations"])
        assert.equal((db.prepare("SELECT * FROM pragma_foreign_key_list(?) WHERE [table]=?").all(operation,parent)).length,17);
    }finally{db.close();}
  });
  test(`${driver}: generation-owned object key rejects cross-Session, generation, digest and path aliases`,()=>{
    const expr=checks(declared(candidate).sql).find(c=>c.includes("object_key = 'org/'"));assert.ok(expr);const db=open();try{
      const q=db.prepare(`WITH proposed(org_id,agent_id,session_id,manifest_generation,bundle_digest,object_key) AS (VALUES (?,?,?,?,?,?)) SELECT ((${expr}) IS NOT 0) AS accepted FROM proposed`);
      const good="org/6f/agent/61/session/73/manifest-generation/7/"+"a".repeat(64);
      assert.equal((q.get("o","a","s",7n,"a".repeat(64),good) as {accepted:number}).accepted,1);
      for(const bad of [good.replace("session/73","session/other"),good.replace("/7/","/07/"),good.replace("/7/","/8/"),good+"\0",good+"/child",good.replace(/a$/u,"b"),"org/o/agent/a/session/s/manifest-generation/7/"+"a".repeat(64)])
        assert.equal((q.get("o","a","s",7n,"a".repeat(64),bad) as {accepted:number}).accepted,0);
      const utf8key="org/"+Buffer.from("组织/一").toString("hex")+"/agent/61/session/73/manifest-generation/7/"+"a".repeat(64);
      assert.equal((q.get("组织/一","a","s",7n,"a".repeat(64),utf8key) as {accepted:number}).accepted,1);
    }finally{db.close();}
  });
  test(`${driver}: candidate route snapshot is all-null or complete, never a short route key`,()=>{
    const expr=checks(declared(candidate).sql).find(c=>c.includes("route_id IS NULL"));assert.ok(expr);const db=open();try{
      const q=db.prepare(`WITH proposed(route_id,route_generation,sandbox_instance_id,route_deployment_epoch) AS (VALUES (?,?,?,?)) SELECT ((${expr}) IS NOT 0) AS accepted FROM proposed`);
      for(let mask=0;mask<16;mask++)assert.equal((q.get(...["route",1,"sandbox",1].map((v,i)=>mask&(1<<i)?v:null)) as {accepted:number}).accepted,mask===0||mask===15?1:0);
    }finally{db.close();}
  });
  test(`${driver}: immutable operation digest cannot silently acquire a later candidate generation`,()=>{
    declared(operation);const o=objects.find(o=>o.name==="workspace_operation_identity_immutable");assert.ok(o);
    assert.match(o.sql,/\n  OR NEW\.candidate_generation IS NOT OLD\.candidate_generation\n/u);
    const source=declared(operation).sql;
    assert.match(source,/kind = 'CAPTURE' AND candidate_generation IS NOT NULL/u);
  });
  test(`${driver}: selected-proof predicate ignores old, future and foreign Session proofs`,()=>{
    declared(candidate);const o=objects.find(o=>o.name==="workspace_candidate_current_proof_reverse_guard");assert.ok(o);
    const predicate=o.sql.slice(o.sql.indexOf("WHEN ")+5,o.sql.indexOf("\nBEGIN"));const db=open();try{
      const q=db.prepare(`WITH platform_session_execution(org_id,agent_id,session_id,workspace_version) AS (VALUES ('o','a','s',7)),
        platform_session_workspace_versions(org_id,agent_id,session_id,workspace_version,workspace_manifest_id) AS (VALUES (?,?,?,?,?)),
        old_values(org_id,agent_id,session_id,state,manifest_id) AS (VALUES ('o','a','s','READY','manifest')),
        new_values(state) AS (VALUES (?)) SELECT (${predicate}) AS reject FROM old_values AS OLD,new_values AS NEW`);
      for(const [org,agent,session,version,manifest,state,expected] of [
        ["o","a","s",7,"manifest","ORPHANED",1],["o","a","s",6,"manifest","ORPHANED",0],
        ["o","a","s",8,"manifest","ORPHANED",0],["o","a","s",7,null,"ORPHANED",0],
        ["other","a","s",7,"manifest","ORPHANED",0],["o","other","s",7,"manifest","ORPHANED",0],
        ["o","a","other",7,"manifest","ORPHANED",0],["o","a","s",7,"manifest","READY",0],
      ] as const)assert.equal((q.get(org,agent,session,version,manifest,state) as {reject:number}).reject,expected);
    }finally{db.close();}
  });
  test(`${driver}: Workspace rotate CHECK rejects every partial tuple and wrong concrete kind`,()=>{
    const expr=checks(declared(operation).sql).find(c=>c.includes("rotate_operation_id IS NULL"));assert.ok(expr);const db=open();try{
      const names=(db.prepare("SELECT name FROM pragma_table_xinfo(?) WHERE name GLOB 'rotate_*' ORDER BY cid").all(operation) as Array<{name:string}>).map(c=>c.name);
      const q=db.prepare(`WITH proposed(operation_id,kind,${names.join(",")}) AS (VALUES (?,?,${names.map(()=>"?").join(",")})) SELECT ((${expr}) IS NOT 0) AS accepted FROM proposed`);
      for(const kind of ["CAPTURE","RESTORE"]){
        const full=names.map(n=>n==="rotate_scope_claim_kind"?"ROTATE":n==="rotate_scope_claim_shape"?"ROTATE_ACTIVE":n==="rotate_child_kind"?"WORKSPACE_"+kind:n==="rotate_child_authority_id"?"owner":"value");
        for(let mask=0;mask<8192;mask++)assert.equal((q.get("owner",kind,...full.map((v,i)=>mask&(1<<i)?v:null)) as {accepted:number}).accepted,mask===0||mask===8191?1:0);
        assert.equal((q.get("other",kind,...full) as {accepted:number}).accepted,0);
        assert.equal((q.get("owner",kind.toLowerCase(),...full) as {accepted:number}).accepted,0);
      }
    }finally{db.close();}
  });
  test(`${driver}: candidate audit times can first appear only in their own state transition`,()=>{
    declared(candidate);const o=objects.find(o=>o.name==="workspace_candidate_audit_phase");assert.ok(o);
    const predicate=o.sql.slice(o.sql.indexOf("WHEN ")+5,o.sql.indexOf("\nBEGIN"));
    const fields=["state","ready_at_ms","orphaned_at_ms","deleting_at_ms","deleted_at_ms"];const db=open();try{
      const q=db.prepare(`WITH old_values(${fields.join(",")}) AS (VALUES (?,?,?,?,?)),new_values(${fields.join(",")}) AS (VALUES (?,?,?,?,?)) SELECT (${predicate}) AS reject FROM old_values AS OLD,new_values AS NEW`);
      for(const [from,to,field,expected] of [["BUILDING","READY","ready_at_ms",0],["BUILDING","ORPHANED","ready_at_ms",1],
        ["BUILDING","ORPHANED","orphaned_at_ms",0],["ORPHANED","DELETING","ready_at_ms",1],
        ["ORPHANED","DELETING","deleting_at_ms",0],["DELETING","DELETED","deleted_at_ms",0]] as const)
        assert.equal((q.get(...fields.map(f=>f==="state"?from:null),...fields.map(f=>f==="state"?to:f===field?1:null)) as {reject:number}).reject,expected);
    }finally{db.close();}
  });
  test(`${driver}: candidate selected-proof reverse guard is reject-only and version-selective`,()=>{
    declared(candidate);const o=objects.find(o=>o.name==="workspace_candidate_current_proof_reverse_guard");assert.ok(o);
    assert.match(o.sql,/proof\.workspace_version = execution\.workspace_version/u);
    assert.match(o.sql,/proof\.workspace_manifest_id IS OLD\.manifest_id/u);
    assert.doesNotMatch(o.sql,/\b(?:SET|INSERT INTO|DELETE FROM)\b/u);
    for(const name of ["workspace_candidate_identity_immutable","workspace_candidate_state_monotonic","workspace_candidate_retained","workspace_candidate_no_replace"])
      assert.ok(objects.some(o=>o.name===name),name);
  });
}
```

## Next continuation

`[U]` Draft complete retirement/drain owners, then compose scope/rotate/recovery and complete candidate/
allocator and all cross-owner guards. Run real-parent positive/negative/fault schedules, retained exact-layout
benchmark and B1/B2/B3/carrier/manifest repairs before the single complete-annex review. Preserve current
Stage-3 outputs. No Stage-5 handoff, Stage-4 completion receipt, new goal or user SHA input is appropriate yet.
