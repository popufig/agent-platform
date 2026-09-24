# Stage-4 mutation Session-birth authority drafting archive

**Status:** `[V] ISOLATED PHYSICAL DRAFT / [U] COMPLETE ANNEX AND IMPLEMENTATION REMAIN`

## Authority and exact change

`[V]` Decisions #60/#62 authorize this ordinary physical-parent closure. The control-plane Session owns the
Turn/Admin pointer, admission topology and proof snapshot; a mutation row cannot grant those facts to itself.
`docs/specs/route-turn-authority.md:885`, `:913`, `:6017` and `:7831` require owner-first birth, the closed
admission-purpose matrix and the Admin post-CAS snapshot. Existing per-Session uniqueness alone cannot prove
that the inserted mutation is the selected owner.

`[V]` One reject-only BEFORE INSERT guard, `mutations_session_birth_authority`, now requires:

- exact Session/Agent identity and product ACTIVE, and current singleton deployment epoch;
- exact current Transcript version/nullable head and Workspace version/nullable manifest;
- for TURN, its exact current Turn pointer, no Admin, OPEN admission, current Agent configuration version
  and current model-profile selector; the existing exact C FK still supplies the immutable configuration;
- for ADMIN, its exact current Admin pointer, no Turn, exact post-CAS row version/lifecycle/nullable prior
  reconciliation, and OPEN for CONFIG_RELOAD/COMPACTION/TREE_NAVIGATION/RESUME_EVENT versus DRAINING for the
  nine declared lifecycle/drain purposes.

`[V]` It does not rewrite source C, add generic target C, replace a typed purpose parent, execute DML, or
introduce an operation/provider/opener. Existing claim-owned, immutable-identity, attribution, birth-clock,
status and lease guards remain independently required. Admin target/source-C transitions remain owned by
their purpose-specific parent and finalizer; they are not silently forced to the Turn current-C rule.

## Tests-first evidence

`[V]` The real positive builds a complete B1 Session and frozen R/P/A parents, CASes the Admin pointer,
inserts the existing nineteen-column ordinary COMPACTION purpose parent, inserts the mutation using actual
database time, and commits with foreign_key_check clean. Both native engines pass this positive.

`[R]` Before the guard, both engines admitted ten wrong statements: absent/wrong owner, wrong expected
version/lifecycle/deployment, wrong Transcript version/head, wrong Workspace version/manifest and wrong
admission. All twenty assertions failed with missing expected exceptions, while the two complete controls
passed. Exact preimage source/test bytes, commands and output are preserved in the RED JSON. The absent/
wrong owner and wrong admission variants omit the ordinary parent because its already-existing birth guard
would otherwise mask the root defect. These are root statement-boundary probes, not valid full-purpose
graphs or claims that every previous prefix could COMMIT.

`[V]` The final real birth suite passes 22/22. Four additional exact SQL-expression cases exercise Turn
product/Session/owner/proof/C/model correlations and every Admin admission-purpose branch, incorrect snapshots,
dual ownership and unknown purpose. CTE inputs are not physical parents. Inactive product and Turn branches
remain expression evidence, not real archive or authenticated Session-message workflows.

`[V]` The initial combined evidence passed 399/399 but recorded TypeScript TS7022 in the new predicate test.
An explicit `Rows` annotation fixes that inference issue without weakening strict checking or introducing
a runtime cast. The verified exact-byte rerun passes all eighteen files, 399/399 with zero skips/todos,
and strict typecheck. The earlier file named `final-drafting-evidence` remains preserved with its nonzero
typecheck result; only `verified-drafting-evidence` is the final passing gate record.

`[V]` Full inventory is 503 explicit objects / 76 tables, no FK/key gaps, zero inventory DML and 228 compiled
programs per driver. The verified record rechecks every unchanged inventory source and raw-output pin after
the type-only repair. Frozen Stage-3 predecessor verification and repository diff checks pass.

## Adversarial review and remaining work

- `[V]` Uniqueness does not prove ownership: require exact selected owner id and mutually exclusive owner shape.
- `[V]` A valid immutable proof can still be stale or have a mismatched null pointer: compare the entire current
  version/nullable selector with IS, not merely FK existence.
- `[V]` Admin row versions are post-admission CAS values: real positive uses v+1 and the wrong-version negative
  reaches mutation insertion after the exact ordinary parent exists.
- `[V]` One generic admission state would admit the wrong purpose topology: exercise all thirteen Admin
  purposes and both matching/refused OPEN/DRAINING cases.
- `[U]` Common birth checks do not prove complete typed purpose XOR/reverse totality, actor-action/ingress
  binding, ordinary scope-claim exclusion, route attachment, renewal/staging/terminal owner checks or
  lifecycle reconciliation. Those remain required coupled-annex work.

`[U]` Continue those owner/purpose/lifecycle/terminal checks and real Session-local/ROTATE/capture schedules,
then B1/B2/B3/carrier/manifest and benchmark closure. The complete-annex single Opus review remains unused;
Stage-4 repository runtime is unapplied, and no Stage-4 receipt or Stage-5 handoff is warranted. Stage-6
prerequisites and Stage-8/9 operational boundaries remain unchanged. No Boss input is required; the full
Stages 1–16 goal remains active.

## Exact evidence and complete literal postimages

- `[V]` `docs/research/stage-04-mutation-birth-authority-drafting-red-20260910.json`: SHA-256 `d3604e481d0917c053b1d9470deddbdf9bb26f8af3818b07e33f836d895539bd`, 51269 bytes.
- `[V]` `docs/research/stage-04-mutation-birth-authority-final-drafting-evidence-20260910.json`: SHA-256 `0bedc480935f4ff662eea7308d46e348311921a1ac537b980885cf7ba551a70b`, 179498 bytes.
- `[V]` `docs/research/stage-04-mutation-birth-authority-verified-drafting-evidence-20260910.json`: SHA-256 `eacb7719857700d5f8ea721af76b1ba69d89846d50ff543a13b48b0ce1705bd5`, 179277 bytes.

### src/platform/session-mutation-v12-schema.ts

`[V]` SHA-256 `006c07f2ffa462c8a7d9e0b82e8b115b89afba4e7d870fe068cecb19db9ab299`; 506 LF / 29356 bytes.

```typescript
/** Final-v12 unified Session mutation parent owned by corrected Stage 4. */
import type {
  PublicationFragment,
  PublicationMutationSql,
} from "./control-plane-publication-kernel.ts";

export interface SessionMutationSchemaObjectV12 {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: "mutations";
  readonly sql: string;
}

function object(
  type: SessionMutationSchemaObjectV12["type"],
  name: string,
  sql: string,
): SessionMutationSchemaObjectV12 {
  return Object.freeze({ type, name, table: "mutations" as const, sql });
}

const NOW = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const UUID_V4 = `(length(CAST(turn_id AS BLOB)) = 36
    AND turn_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-4[0-9a-f][0-9a-f][0-9a-f]-[89ab][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]')`;

const TABLE = object("table", "mutations", `CREATE TABLE mutations (
  mutation_storage_row_id INTEGER PRIMARY KEY CHECK (mutation_storage_row_id > 0),
  turn_id TEXT COLLATE BINARY NOT NULL UNIQUE CHECK (${UUID_V4}),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  kind TEXT COLLATE BINARY NOT NULL CHECK (kind IN ('TURN', 'ADMIN')),
  purpose TEXT COLLATE BINARY NOT NULL CHECK (purpose IN (
    'INTERACTION_TURN', 'CONFIG_RELOAD', 'COMPACTION', 'TREE_NAVIGATION',
    'RESUME_EVENT', 'HIBERNATE', 'RESTORE', 'ROUTE_REPLACE', 'ROUTE_RETIRE',
    'SESSION_LAZY_RECOVERY', 'SCOPE_DRAIN', 'WORKSPACE_CAPTURE', 'STARTUP', 'CLEANUP'
  )),
  lease_verifier BLOB NOT NULL CHECK (typeof(lease_verifier) = 'blob' AND length(lease_verifier) = 32),
  admission_deployment_epoch INTEGER NOT NULL CHECK (
    typeof(admission_deployment_epoch) = 'integer' AND admission_deployment_epoch > 0
  ),
  service_principal_id TEXT COLLATE BINARY,
  actor_assertion_id TEXT COLLATE BINARY,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof(trace_id) = 'text' AND length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024
    AND instr(trace_id, char(0)) = 0
  ),
  config_version INTEGER NOT NULL CHECK (typeof(config_version) = 'integer' AND config_version > 0),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (
    length(CAST(configuration_digest AS BLOB)) = 64
    AND configuration_digest NOT GLOB '*[^0-9a-f]*'
  ),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (
    length(CAST(resolved_bundle_digest AS BLOB)) = 64
    AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'
  ),
  model_profile_digest TEXT COLLATE BINARY,
  route_id TEXT COLLATE BINARY,
  generation INTEGER,
  sandbox_instance_id TEXT COLLATE BINARY,
  route_deployment_epoch INTEGER,
  expected_lifecycle_state TEXT COLLATE BINARY,
  expected_row_version INTEGER,
  expected_previous_reconciliation_id TEXT COLLATE BINARY,
  scope_claim_id TEXT COLLATE BINARY,
  scope_claim_epoch INTEGER,
  scope_claim_scope_id TEXT COLLATE BINARY,
  scope_claim_child_ordinal INTEGER,
  ingress_source_application_id TEXT COLLATE BINARY,
  ingress_source_installation_id TEXT COLLATE BINARY,
  ingress_source_conversation_id TEXT COLLATE BINARY,
  ingress_source_event_id TEXT COLLATE BINARY,
  ingress_digest BLOB,
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN (
    'RUNNING', 'COMMITTING', 'COMMITTED', 'ABORTED_STALE', 'ABORTED_EXPIRED',
    'ABORTED_CRASH', 'FAILED', 'ABORTED', 'EXPIRED'
  )),
  phase TEXT COLLATE BINARY,
  lease_deadline_at_ms INTEGER NOT NULL CHECK (
    typeof(lease_deadline_at_ms) = 'integer' AND lease_deadline_at_ms >= 0
  ),
  transcript_base_head TEXT COLLATE BINARY,
  transcript_base_version INTEGER NOT NULL CHECK (
    typeof(transcript_base_version) = 'integer' AND transcript_base_version >= 0
  ),
  workspace_base_manifest_id TEXT COLLATE BINARY,
  workspace_base_version INTEGER NOT NULL CHECK (
    typeof(workspace_base_version) = 'integer' AND workspace_base_version >= 0
  ),
  next_sequence INTEGER NOT NULL CHECK (typeof(next_sequence) = 'integer' AND next_sequence > 0),
  committed_context_digest TEXT COLLATE BINARY CHECK (
    committed_context_digest IS NULL OR (
      length(CAST(committed_context_digest AS BLOB)) = 64
      AND committed_context_digest NOT GLOB '*[^0-9a-f]*'
    )
  ),
  started_at_ms INTEGER NOT NULL CHECK (typeof(started_at_ms) = 'integer' AND started_at_ms >= 0),
  ended_at_ms INTEGER CHECK (ended_at_ms IS NULL OR (typeof(ended_at_ms) = 'integer' AND ended_at_ms >= 0)),
  UNIQUE (org_id, agent_id, session_id, turn_id),
  UNIQUE (
    org_id, agent_id, session_id, turn_id,
    expected_lifecycle_state, expected_row_version
  ),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (scope_claim_id, scope_claim_epoch, scope_claim_scope_id, scope_claim_child_ordinal)
    REFERENCES fleet_scope_lifecycle_child_ref(scope_claim_id, scope_claim_epoch, scope_id, child_ordinal),
  FOREIGN KEY (
    org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, route_deployment_epoch,
    config_version, configuration_digest, resolved_bundle_digest
  ) REFERENCES route_generations(
    org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch,
    config_version, configuration_digest, resolved_bundle_digest
  ),
  FOREIGN KEY (org_id, agent_id, session_id, expected_previous_reconciliation_id)
    REFERENCES platform_session_lifecycle_reconciliations(org_id, agent_id, session_id, reconciliation_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(
      org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest
    ),
  FOREIGN KEY (model_profile_digest)
    REFERENCES platform_authority_state_model_profile(model_profile_digest),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (actor_assertion_id)
    REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (actor_assertion_id)
    REFERENCES platform_actor_assertion_consumptions(assertion_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (
    org_id, agent_id, session_id,
    ingress_source_application_id, ingress_source_installation_id,
    ingress_source_conversation_id, ingress_source_event_id
  ) REFERENCES platform_interaction_events(
    org_id, agent_id, session_id,
    source_application_id, source_installation_id,
    source_conversation_id, source_event_id
  ) DEFERRABLE INITIALLY DEFERRED,
  CHECK (
    (route_id IS NULL AND generation IS NULL AND sandbox_instance_id IS NULL AND route_deployment_epoch IS NULL)
    OR (route_id IS NOT NULL AND generation IS NOT NULL AND generation > 0
      AND sandbox_instance_id IS NOT NULL AND route_deployment_epoch IS NOT NULL
      AND route_deployment_epoch > 0)
  ),
  CHECK (
    (scope_claim_id IS NULL AND scope_claim_epoch IS NULL
      AND scope_claim_scope_id IS NULL AND scope_claim_child_ordinal IS NULL)
    OR (scope_claim_id IS NOT NULL AND scope_claim_epoch IS NOT NULL AND scope_claim_epoch > 0
      AND scope_claim_scope_id IS NOT NULL AND scope_claim_child_ordinal IS NOT NULL
      AND scope_claim_child_ordinal > 0 AND kind = 'ADMIN' AND phase = 'EXCLUSIVE'
      AND route_id IS NOT NULL AND generation IS NOT NULL
      AND sandbox_instance_id IS NOT NULL AND route_deployment_epoch IS NOT NULL)
  ),
  CHECK (
    (kind = 'TURN'
      AND purpose = 'INTERACTION_TURN'
      AND service_principal_id IS NULL
      AND actor_assertion_id IS NOT NULL
      AND model_profile_digest IS NOT NULL
      AND length(CAST(model_profile_digest AS BLOB)) = 64
      AND model_profile_digest NOT GLOB '*[^0-9a-f]*'
      AND ingress_source_application_id IS NOT NULL
      AND ingress_source_installation_id IS NOT NULL
      AND ingress_source_conversation_id IS NOT NULL
      AND ingress_source_event_id IS NOT NULL
      AND typeof(ingress_digest) = 'blob' AND length(ingress_digest) = 32
      AND expected_lifecycle_state IS NULL AND expected_row_version IS NULL
      AND expected_previous_reconciliation_id IS NULL
      AND scope_claim_id IS NULL AND phase IS NULL
      AND status IN (
        'RUNNING', 'COMMITTING', 'COMMITTED', 'ABORTED_STALE',
        'ABORTED_EXPIRED', 'ABORTED_CRASH', 'FAILED'
      ))
    OR
    (kind = 'ADMIN'
      AND purpose <> 'INTERACTION_TURN'
      AND service_principal_id IS NOT NULL
      AND model_profile_digest IS NULL
      AND ingress_source_application_id IS NULL
      AND ingress_source_installation_id IS NULL
      AND ingress_source_conversation_id IS NULL
      AND ingress_source_event_id IS NULL AND ingress_digest IS NULL
      AND expected_lifecycle_state IS NOT NULL AND expected_lifecycle_state IN (
        'NEW', 'RESTORING', 'HOT', 'WARM', 'CAPTURING', 'COLD', 'EXPIRED', 'FAILED'
      )
      AND typeof(expected_row_version) = 'integer' AND expected_row_version >= 0
      AND phase IS NOT NULL AND phase = 'EXCLUSIVE'
      AND status IN ('RUNNING', 'COMMITTED', 'ABORTED', 'EXPIRED')
      AND (
        (purpose IN ('RESUME_EVENT', 'TREE_NAVIGATION') AND actor_assertion_id IS NOT NULL)
        OR (purpose NOT IN ('RESUME_EVENT', 'TREE_NAVIGATION') AND actor_assertion_id IS NULL)
      ))
  ),
  CHECK (
    (status IN ('RUNNING', 'COMMITTING') AND ended_at_ms IS NULL)
    OR (status NOT IN ('RUNNING', 'COMMITTING') AND ended_at_ms IS NOT NULL)
  ),
  CHECK (
    ((kind = 'TURN' OR purpose = 'WORKSPACE_CAPTURE')
      AND status = 'COMMITTED' AND committed_context_digest IS NOT NULL)
    OR (NOT ((kind = 'TURN' OR purpose = 'WORKSPACE_CAPTURE') AND status = 'COMMITTED')
      AND committed_context_digest IS NULL)
  )
) STRICT`);

const ACTIVE_INDEX = object("index", "one_active_mutation_per_session", `CREATE UNIQUE INDEX one_active_mutation_per_session
ON mutations(org_id COLLATE BINARY, agent_id COLLATE BINARY, session_id COLLATE BINARY)
WHERE status IN ('RUNNING', 'COMMITTING')`);

const GUARDS = Object.freeze([
  object("trigger", "mutations_session_birth_authority", `CREATE TRIGGER mutations_session_birth_authority
BEFORE INSERT ON mutations
WHEN NOT EXISTS (
  SELECT 1 FROM platform_session_execution AS p
  JOIN platform_sessions AS session ON session.org_id IS p.org_id AND session.agent_id IS p.agent_id AND session.session_id IS p.session_id
  JOIN platform_agents AS agent ON agent.org_id IS p.org_id AND agent.agent_id IS p.agent_id
  JOIN platform_authority_state AS authority ON authority.singleton = 1
  WHERE p.org_id IS NEW.org_id AND p.agent_id IS NEW.agent_id AND p.session_id IS NEW.session_id
    AND session.status IS 'ACTIVE' AND agent.status IS 'ACTIVE'
    AND authority.deployment_epoch IS NEW.admission_deployment_epoch
    AND p.transcript_version IS NEW.transcript_base_version AND p.committed_transcript_head IS NEW.transcript_base_head
    AND p.workspace_version IS NEW.workspace_base_version AND p.workspace_manifest_id IS NEW.workspace_base_manifest_id
    AND ((NEW.kind IS 'TURN' AND p.current_turn_id IS NEW.turn_id AND p.current_admin_operation_id IS NULL
      AND p.admission_state IS 'OPEN' AND NEW.config_version IS agent.current_config_version
      AND NEW.model_profile_digest IS authority.model_profile_digest)
    OR (NEW.kind IS 'ADMIN' AND p.current_admin_operation_id IS NEW.turn_id AND p.current_turn_id IS NULL
      AND p.row_version IS NEW.expected_row_version AND p.lifecycle_state IS NEW.expected_lifecycle_state
      AND p.last_lifecycle_reconciliation_id IS NEW.expected_previous_reconciliation_id
      AND ((NEW.purpose IN ('CONFIG_RELOAD', 'COMPACTION', 'TREE_NAVIGATION', 'RESUME_EVENT') AND p.admission_state IS 'OPEN')
        OR (NEW.purpose IN ('HIBERNATE', 'RESTORE', 'ROUTE_REPLACE', 'ROUTE_RETIRE', 'SESSION_LAZY_RECOVERY',
          'SCOPE_DRAIN', 'WORKSPACE_CAPTURE', 'STARTUP', 'CLEANUP') AND p.admission_state IS 'DRAINING'))))
)
BEGIN SELECT RAISE(ABORT, 'mutation birth requires its exact current Session authority'); END`),
  object("trigger", "mutations_claim_owned_parent_running", `CREATE TRIGGER mutations_claim_owned_parent_running
BEFORE INSERT ON mutations
WHEN NEW.scope_claim_id IS NOT NULL AND (
  NEW.kind COLLATE BINARY IS NOT 'ADMIN' OR NEW.phase COLLATE BINARY IS NOT 'EXCLUSIVE'
  OR NEW.status COLLATE BINARY IS NOT 'RUNNING'
  OR NOT EXISTS (
    SELECT 1 FROM fleet_scope_lifecycle_child_ref AS child
    JOIN fleet_scope_command_claim AS claim
      ON claim.claim_id COLLATE BINARY IS child.scope_claim_id COLLATE BINARY
      AND claim.claim_epoch IS child.scope_claim_epoch
      AND claim.scope_id COLLATE BINARY IS child.scope_id COLLATE BINARY
      AND claim.kind COLLATE BINARY IS child.scope_claim_kind COLLATE BINARY
      AND claim.claim_shape COLLATE BINARY IS child.scope_claim_shape COLLATE BINARY
    JOIN route_generations AS route
      ON route.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND route.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND route.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND route.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY
      AND route.generation IS NEW.generation
      AND route.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY
      AND route.deployment_epoch IS NEW.route_deployment_epoch
      AND route.config_version IS NEW.config_version
      AND route.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY
      AND route.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY
      AND route.scope_id COLLATE BINARY IS child.scope_id COLLATE BINARY
      AND route.scope_kind COLLATE BINARY IS 'FLEET'
    JOIN platform_session_execution AS execution
      ON execution.org_id COLLATE BINARY IS route.org_id COLLATE BINARY
      AND execution.agent_id COLLATE BINARY IS route.agent_id COLLATE BINARY
      AND execution.session_id COLLATE BINARY IS route.session_id COLLATE BINARY
      AND execution.row_version IS NEW.expected_row_version
      AND execution.lifecycle_state COLLATE BINARY IS NEW.expected_lifecycle_state COLLATE BINARY
      AND execution.last_lifecycle_reconciliation_id COLLATE BINARY
        IS NEW.expected_previous_reconciliation_id COLLATE BINARY
    JOIN platform_sessions AS session
      ON session.org_id COLLATE BINARY IS route.org_id COLLATE BINARY
      AND session.agent_id COLLATE BINARY IS route.agent_id COLLATE BINARY
      AND session.session_id COLLATE BINARY IS route.session_id COLLATE BINARY
      AND session.status COLLATE BINARY IS 'ACTIVE'
    WHERE child.scope_claim_id COLLATE BINARY IS NEW.scope_claim_id COLLATE BINARY
      AND child.scope_claim_epoch IS NEW.scope_claim_epoch
      AND child.scope_id COLLATE BINARY IS NEW.scope_claim_scope_id COLLATE BINARY
      AND child.child_ordinal IS NEW.scope_claim_child_ordinal
      AND claim.state COLLATE BINARY IS 'RUNNING'
      AND claim.owner_deployment_epoch IS (
        SELECT deployment_epoch FROM platform_authority_state WHERE singleton = 1
      )
      AND claim.lease_deadline_at_ms > ${NOW}
      AND (
        (child.child_kind COLLATE BINARY IS 'DRAIN'
          AND NEW.purpose COLLATE BINARY IN ('SCOPE_DRAIN', 'ROUTE_RETIRE', 'WORKSPACE_CAPTURE')
          AND route.state COLLATE BINARY IS 'DRAINING'
          AND execution.prepared_route_id IS NULL
          AND execution.current_route_id COLLATE BINARY IS route.route_id COLLATE BINARY
          AND execution.current_generation IS route.generation
          AND EXISTS (
            SELECT 1 FROM scope_drains AS drain
            WHERE drain.drain_id COLLATE BINARY IS child.drain_id COLLATE BINARY
              AND drain.batch_id COLLATE BINARY IS route.batch_id COLLATE BINARY
              AND drain.scope_id COLLATE BINARY IS child.scope_id COLLATE BINARY
              AND drain.scope_claim_id COLLATE BINARY IS child.scope_claim_id COLLATE BINARY
              AND drain.scope_claim_epoch IS child.scope_claim_epoch
              AND drain.scope_claim_kind COLLATE BINARY IS child.scope_claim_kind COLLATE BINARY
              AND drain.scope_claim_shape COLLATE BINARY IS child.scope_claim_shape COLLATE BINARY
              AND drain.scope_claim_child_ordinal IS child.child_ordinal
              AND drain.scope_claim_child_kind COLLATE BINARY IS child.child_kind COLLATE BINARY
              AND drain.state COLLATE BINARY IS 'DRAINING'
          ))
        OR (child.child_kind COLLATE BINARY IS 'STARTUP_BATCH'
          AND route.state COLLATE BINARY IS 'PREPARED'
          AND execution.prepared_route_id COLLATE BINARY IS route.route_id COLLATE BINARY
          AND execution.current_route_id IS NULL AND execution.current_generation IS NULL
          AND EXISTS (
            SELECT 1 FROM route_batches AS batch
            WHERE batch.batch_id COLLATE BINARY IS child.batch_id COLLATE BINARY
              AND batch.batch_id COLLATE BINARY IS route.batch_id COLLATE BINARY
              AND batch.scope_id COLLATE BINARY IS child.scope_id COLLATE BINARY
              AND batch.scope_claim_id COLLATE BINARY IS child.scope_claim_id COLLATE BINARY
              AND batch.scope_claim_epoch IS child.scope_claim_epoch
              AND batch.scope_claim_kind COLLATE BINARY IS child.scope_claim_kind COLLATE BINARY
              AND batch.scope_claim_shape COLLATE BINARY IS child.scope_claim_shape COLLATE BINARY
              AND batch.scope_claim_child_ordinal IS child.child_ordinal
              AND batch.scope_claim_child_kind COLLATE BINARY IS child.child_kind COLLATE BINARY
              AND ((NEW.purpose COLLATE BINARY IN ('STARTUP', 'RESTORE') AND batch.state COLLATE BINARY IS 'PREPARED')
                OR (NEW.purpose COLLATE BINARY IS 'CLEANUP' AND batch.state COLLATE BINARY IS 'CLEANING'))
          ))
      )
  )
  OR EXISTS (
    SELECT 1 FROM mutations AS existing
    WHERE existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND existing.status COLLATE BINARY IN ('RUNNING', 'COMMITTING')
  )
)
BEGIN SELECT RAISE(ABORT, 'claim-owned mutation is not executable'); END`),
  object("trigger", "mutations_scope_claim_parent_immutable", `CREATE TRIGGER mutations_scope_claim_parent_immutable
BEFORE UPDATE ON mutations
WHEN NEW.scope_claim_id COLLATE BINARY IS NOT OLD.scope_claim_id COLLATE BINARY
  OR NEW.scope_claim_epoch IS NOT OLD.scope_claim_epoch
  OR NEW.scope_claim_scope_id COLLATE BINARY IS NOT OLD.scope_claim_scope_id COLLATE BINARY
  OR NEW.scope_claim_child_ordinal IS NOT OLD.scope_claim_child_ordinal
BEGIN SELECT RAISE(ABORT, 'mutation scope claim parent is immutable'); END`),
  object("trigger", "mutations_claim_owned_retained", `CREATE TRIGGER mutations_claim_owned_retained
BEFORE DELETE ON mutations WHEN OLD.scope_claim_id IS NOT NULL
BEGIN SELECT RAISE(ABORT, 'claim-owned mutation is retained'); END`),
  object("trigger", "mutations_claim_owned_status_terminal", `CREATE TRIGGER mutations_claim_owned_status_terminal
BEFORE UPDATE ON mutations
WHEN OLD.scope_claim_id IS NOT NULL AND OLD.status COLLATE BINARY IN ('COMMITTED', 'ABORTED', 'EXPIRED')
  AND NEW.status COLLATE BINARY IS NOT OLD.status COLLATE BINARY
BEGIN SELECT RAISE(ABORT, 'claim-owned terminal mutation status is immutable'); END`),
  object("trigger", "mutations_phase_exclusive_immutable", `CREATE TRIGGER mutations_phase_exclusive_immutable
BEFORE UPDATE ON mutations
WHEN NEW.phase COLLATE BINARY IS NOT OLD.phase COLLATE BINARY
  OR (OLD.kind COLLATE BINARY IS 'ADMIN' AND NEW.phase COLLATE BINARY IS NOT 'EXCLUSIVE')
BEGIN SELECT RAISE(ABORT, 'mutation Admin phase must remain EXCLUSIVE'); END`),
  object("trigger", "mutations_birth_exact", `CREATE TRIGGER mutations_birth_exact
BEFORE INSERT ON mutations
WHEN NEW.status COLLATE BINARY IS NOT 'RUNNING'
  OR NEW.next_sequence IS NOT 1
  OR NEW.started_at_ms IS NOT ${NOW}
  OR NEW.ended_at_ms IS NOT NULL
  OR NEW.lease_deadline_at_ms IS NOT ${NOW} + 60000
BEGIN SELECT RAISE(ABORT, 'mutation birth is not exact'); END`),
  object("trigger", "mutations_tree_navigation_binding_exact", `CREATE TRIGGER mutations_tree_navigation_binding_exact
BEFORE INSERT ON mutations
WHEN (NEW.kind = 'ADMIN' AND NEW.purpose = 'TREE_NAVIGATION') IS NOT (
  EXISTS (
    SELECT 1 FROM platform_tree_navigation_attempt_bindings AS binding
    WHERE binding.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND binding.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND binding.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND binding.admin_mutation_id COLLATE BINARY IS NEW.turn_id COLLATE BINARY
      AND binding.actor_assertion_id COLLATE BINARY IS NEW.actor_assertion_id COLLATE BINARY
      AND binding.origin_trace_id COLLATE BINARY IS NEW.trace_id COLLATE BINARY
  )
)
BEGIN SELECT RAISE(ABORT, 'tree-navigation mutation binding is not exact'); END`),
  object("trigger", "mutations_no_replace", `CREATE TRIGGER mutations_no_replace
BEFORE INSERT ON mutations
WHEN EXISTS (
  SELECT 1 FROM mutations AS existing
  WHERE existing.mutation_storage_row_id IS NEW.mutation_storage_row_id
     OR existing.turn_id COLLATE BINARY IS NEW.turn_id COLLATE BINARY
     OR (existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
       AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
       AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
       AND existing.turn_id COLLATE BINARY IS NEW.turn_id COLLATE BINARY)
     OR (NEW.status IN ('RUNNING', 'COMMITTING')
       AND existing.status IN ('RUNNING', 'COMMITTING')
       AND existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
       AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
       AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY)
)
BEGIN SELECT RAISE(ABORT, 'mutation occupied identity cannot be replaced'); END`),
  object("trigger", "mutations_authority_identity_immutable", `CREATE TRIGGER mutations_authority_identity_immutable
BEFORE UPDATE ON mutations
WHEN NEW.mutation_storage_row_id IS NOT OLD.mutation_storage_row_id
  OR NEW.turn_id COLLATE BINARY IS NOT OLD.turn_id COLLATE BINARY
  OR NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
  OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
  OR NEW.session_id COLLATE BINARY IS NOT OLD.session_id COLLATE BINARY
  OR NEW.kind COLLATE BINARY IS NOT OLD.kind COLLATE BINARY
  OR NEW.purpose COLLATE BINARY IS NOT OLD.purpose COLLATE BINARY
  OR NEW.lease_verifier IS NOT OLD.lease_verifier
  OR NEW.admission_deployment_epoch IS NOT OLD.admission_deployment_epoch
  OR NEW.service_principal_id COLLATE BINARY IS NOT OLD.service_principal_id COLLATE BINARY
  OR NEW.actor_assertion_id COLLATE BINARY IS NOT OLD.actor_assertion_id COLLATE BINARY
  OR NEW.trace_id COLLATE BINARY IS NOT OLD.trace_id COLLATE BINARY
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest COLLATE BINARY IS NOT OLD.configuration_digest COLLATE BINARY
  OR NEW.resolved_bundle_digest COLLATE BINARY IS NOT OLD.resolved_bundle_digest COLLATE BINARY
  OR NEW.model_profile_digest COLLATE BINARY IS NOT OLD.model_profile_digest COLLATE BINARY
  OR NOT (
    OLD.kind = 'TURN' AND OLD.status = 'RUNNING'
    AND OLD.route_id IS NULL AND OLD.generation IS NULL
    AND OLD.sandbox_instance_id IS NULL AND OLD.route_deployment_epoch IS NULL
    AND NEW.route_id IS NOT NULL AND NEW.generation > 0
    AND NEW.sandbox_instance_id IS NOT NULL AND NEW.route_deployment_epoch > 0
  ) AND (
    NEW.route_id COLLATE BINARY IS NOT OLD.route_id COLLATE BINARY
    OR NEW.generation IS NOT OLD.generation
    OR NEW.sandbox_instance_id COLLATE BINARY IS NOT OLD.sandbox_instance_id COLLATE BINARY
    OR NEW.route_deployment_epoch IS NOT OLD.route_deployment_epoch
  )
  OR NEW.expected_lifecycle_state COLLATE BINARY IS NOT OLD.expected_lifecycle_state COLLATE BINARY
  OR NEW.expected_row_version IS NOT OLD.expected_row_version
  OR NEW.expected_previous_reconciliation_id COLLATE BINARY IS NOT OLD.expected_previous_reconciliation_id COLLATE BINARY
  OR NEW.scope_claim_id COLLATE BINARY IS NOT OLD.scope_claim_id COLLATE BINARY
  OR NEW.scope_claim_epoch IS NOT OLD.scope_claim_epoch
  OR NEW.scope_claim_scope_id COLLATE BINARY IS NOT OLD.scope_claim_scope_id COLLATE BINARY
  OR NEW.scope_claim_child_ordinal IS NOT OLD.scope_claim_child_ordinal
  OR NEW.ingress_source_application_id COLLATE BINARY IS NOT OLD.ingress_source_application_id COLLATE BINARY
  OR NEW.ingress_source_installation_id COLLATE BINARY IS NOT OLD.ingress_source_installation_id COLLATE BINARY
  OR NEW.ingress_source_conversation_id COLLATE BINARY IS NOT OLD.ingress_source_conversation_id COLLATE BINARY
  OR NEW.ingress_source_event_id COLLATE BINARY IS NOT OLD.ingress_source_event_id COLLATE BINARY
  OR NEW.ingress_digest IS NOT OLD.ingress_digest
  OR NEW.phase COLLATE BINARY IS NOT OLD.phase COLLATE BINARY
  OR NEW.transcript_base_head COLLATE BINARY IS NOT OLD.transcript_base_head COLLATE BINARY
  OR NEW.transcript_base_version IS NOT OLD.transcript_base_version
  OR NEW.workspace_base_manifest_id COLLATE BINARY IS NOT OLD.workspace_base_manifest_id COLLATE BINARY
  OR NEW.workspace_base_version IS NOT OLD.workspace_base_version
  OR NEW.started_at_ms IS NOT OLD.started_at_ms
BEGIN SELECT RAISE(ABORT, 'mutation authority identity changed'); END`),
  object("trigger", "mutations_status_monotonic", `CREATE TRIGGER mutations_status_monotonic
BEFORE UPDATE OF status ON mutations
WHEN NOT (
  (OLD.kind = 'TURN' AND (
    (OLD.status = 'RUNNING' AND NEW.status IN ('COMMITTING', 'ABORTED_STALE', 'ABORTED_EXPIRED', 'ABORTED_CRASH', 'FAILED'))
    OR (OLD.status = 'COMMITTING' AND NEW.status IN ('COMMITTED', 'ABORTED_STALE', 'ABORTED_EXPIRED'))
  ))
  OR (OLD.kind = 'ADMIN' AND OLD.status = 'RUNNING' AND NEW.status IN ('COMMITTED', 'ABORTED', 'EXPIRED'))
)
BEGIN SELECT RAISE(ABORT, 'mutation status transition is not legal'); END`),
  object("trigger", "mutations_terminal_fields_immutable", `CREATE TRIGGER mutations_terminal_fields_immutable
BEFORE UPDATE ON mutations
WHEN (
    NEW.status COLLATE BINARY IS OLD.status COLLATE BINARY
    AND NEW.ended_at_ms IS NOT OLD.ended_at_ms
  ) OR (
    NEW.status COLLATE BINARY IS NOT OLD.status COLLATE BINARY
    AND (
      (NEW.status IN ('RUNNING', 'COMMITTING') AND NEW.ended_at_ms IS NOT NULL)
      OR (NEW.status NOT IN ('RUNNING', 'COMMITTING') AND NEW.ended_at_ms IS NOT ${NOW})
      OR NEW.lease_deadline_at_ms IS NOT OLD.lease_deadline_at_ms
      OR NEW.next_sequence IS NOT OLD.next_sequence
    )
  )
BEGIN SELECT RAISE(ABORT, 'mutation terminal fields are not exact'); END`),
  object("trigger", "mutations_lease_deadline_monotonic", `CREATE TRIGGER mutations_lease_deadline_monotonic
BEFORE UPDATE OF lease_deadline_at_ms ON mutations
WHEN OLD.status IS NOT 'RUNNING' OR NEW.status IS NOT OLD.status
  OR NEW.lease_deadline_at_ms <= OLD.lease_deadline_at_ms
  OR NEW.lease_deadline_at_ms IS NOT ${NOW} + 60000
BEGIN SELECT RAISE(ABORT, 'mutation lease renewal is not monotonic database time'); END`),
  object("trigger", "mutations_terminal_context_digest_transition", `CREATE TRIGGER mutations_terminal_context_digest_transition
BEFORE UPDATE OF committed_context_digest ON mutations
WHEN NOT (
  OLD.committed_context_digest IS NULL
  AND NEW.committed_context_digest IS NOT NULL
  AND NEW.status = 'COMMITTED'
  AND ((OLD.kind = 'TURN' AND OLD.status = 'COMMITTING')
    OR (OLD.kind = 'ADMIN' AND OLD.status = 'RUNNING' AND OLD.purpose = 'WORKSPACE_CAPTURE'))
)
BEGIN SELECT RAISE(ABORT, 'mutation committed context digest transition is not exact'); END`),
  object("trigger", "mutations_next_sequence_exact", `CREATE TRIGGER mutations_next_sequence_exact
BEFORE UPDATE OF next_sequence ON mutations
WHEN NEW.next_sequence <= OLD.next_sequence
  OR NOT EXISTS (
    SELECT 1 FROM platform_transcript_action_attempts AS attempt
    WHERE attempt.org_id COLLATE BINARY IS OLD.org_id COLLATE BINARY
      AND attempt.agent_id COLLATE BINARY IS OLD.agent_id COLLATE BINARY
      AND attempt.session_id COLLATE BINARY IS OLD.session_id COLLATE BINARY
      AND attempt.owner_mutation_id COLLATE BINARY IS OLD.turn_id COLLATE BINARY
      AND attempt.first_mutation_sequence IS OLD.next_sequence
      AND attempt.next_mutation_sequence IS NEW.next_sequence
  )
BEGIN SELECT RAISE(ABORT, 'mutation sequence advance lacks its exact attempt seal'); END`),
  object("trigger", "mutations_retained", `CREATE TRIGGER mutations_retained
BEFORE DELETE ON mutations
BEGIN SELECT RAISE(ABORT, 'mutation is retained'); END`),
]);

export const SESSION_MUTATION_V12_SCHEMA_OBJECTS: readonly SessionMutationSchemaObjectV12[] =
  Object.freeze([TABLE, ACTIVE_INDEX, ...GUARDS]);

export const SESSION_MUTATION_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-mutation-v12",
  install(sql: PublicationMutationSql): void {
    for (const schemaObject of SESSION_MUTATION_V12_SCHEMA_OBJECTS) sql.execute(schemaObject.sql);
  },
});
```

### src/platform/session-mutation-v12-birth-authority.test.ts

`[V]` SHA-256 `9c37af958f613bfdd561edb59cc798c393e697dfb931c7b20669c06a1ef9c807`; 52 LF / 4967 bytes.

```typescript
/** Real ordinary Admin birth graph; no operational Admin API or completed purpose-XOR credit. */
import assert from "node:assert/strict";
import test from "node:test";
import { createRealSessionGraphV12 } from "./session-authority-v12-real-session-test-support.ts";

type Row=Record<string,string|number|bigint|Uint8Array|null>;
const NOW="CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const mutationId="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",otherId="bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
for(const driver of ["node:sqlite","better-sqlite3"] as const)
  for(const variant of ["complete","missing-owner","wrong-owner","wrong-version","wrong-lifecycle","wrong-deployment",
    "wrong-transcript-version","wrong-transcript-head","wrong-workspace-version","wrong-workspace-manifest","wrong-admission"] as const)
  test(driver+": real Admin birth authority "+variant,async t=>{
    const {db,all,insert,S,C,c}=await createRealSessionGraphV12(t,driver);
    try{
      const before=all("SELECT * FROM platform_session_execution");
      db.exec("BEGIN IMMEDIATE");
      if(variant!=="missing-owner")
        db.prepare("UPDATE platform_session_execution SET current_admin_operation_id=?,admission_state=?,row_version=row_version+1,updated_at_ms=max(updated_at_ms,"+NOW+") WHERE org_id=? AND agent_id=? AND session_id=?").run(variant==="wrong-owner"?otherId:mutationId,variant==="wrong-admission"?"DRAINING":"OPEN",S.org_id,S.agent_id,S.session_id);
      if(!["missing-owner","wrong-owner","wrong-admission"].includes(variant))
        insert("platform_ordinary_admin_mutation_purposes",{...S,...C,admin_operation_id:mutationId,purpose:"COMPACTION",
          admission_deployment_epoch:1,expected_lifecycle_state:"NEW",expected_row_version:1,expected_previous_reconciliation_id:null,
          route_id:null,generation:null,sandbox_instance_id:null,route_deployment_epoch:null,
          target_config_version:null,target_configuration_digest:null,target_resolved_bundle_digest:null});
      const row:Row={...S,...C,mutation_storage_row_id:1,turn_id:mutationId,kind:"ADMIN",purpose:"COMPACTION",
        lease_verifier:Buffer.alloc(32,1),admission_deployment_epoch:1,service_principal_id:c.servicePrincipalId,actor_assertion_id:null,
        trace_id:"real-admin-birth",model_profile_digest:null,route_id:null,generation:null,sandbox_instance_id:null,route_deployment_epoch:null,
        expected_lifecycle_state:"NEW",expected_row_version:variant==="missing-owner"?0:1,expected_previous_reconciliation_id:null,
        scope_claim_id:null,scope_claim_epoch:null,scope_claim_scope_id:null,scope_claim_child_ordinal:null,
        ingress_source_application_id:null,ingress_source_installation_id:null,ingress_source_conversation_id:null,ingress_source_event_id:null,ingress_digest:null,
        status:"RUNNING",phase:"EXCLUSIVE",lease_deadline_at_ms:0,transcript_base_head:null,transcript_base_version:0,
        workspace_base_manifest_id:null,workspace_base_version:0,next_sequence:1,committed_context_digest:null,started_at_ms:0,ended_at_ms:null};
      if(variant==="wrong-version")row.expected_row_version=2;
      if(variant==="wrong-lifecycle")row.expected_lifecycle_state="COLD";
      if(variant==="wrong-deployment")row.admission_deployment_epoch=2;
      if(variant==="wrong-transcript-version")row.transcript_base_version=1;
      if(variant==="wrong-transcript-head")row.transcript_base_head=otherId;
      if(variant==="wrong-workspace-version")row.workspace_base_version=1;
      if(variant==="wrong-workspace-manifest")row.workspace_base_manifest_id=otherId;
      const columns=Object.keys(row),clock=["started_at_ms","lease_deadline_at_ms"];
      const birth=()=>db.prepare("INSERT INTO mutations ("+columns.join(",")+") VALUES ("+columns.map(k=>k==="started_at_ms"?NOW:k==="lease_deadline_at_ms"?NOW+"+60000":"?").join(",")+")").run(...columns.filter(k=>!clock.includes(k)).map(k=>row[k]!));
      if(variant!=="complete"){
        assert.throws(birth,/mutation birth requires its exact current Session authority/u);
        db.exec("ROLLBACK");assert.deepEqual(all("SELECT * FROM platform_session_execution"),before);
        assert.deepEqual(all("SELECT * FROM mutations"),[]);assert.deepEqual(all("SELECT * FROM platform_ordinary_admin_mutation_purposes"),[]);
        assert.deepEqual(all("PRAGMA foreign_key_check"),[]);return;
      }
      birth();assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
      assert.equal(all("SELECT current_admin_operation_id FROM platform_session_execution")[0]!.current_admin_operation_id,mutationId);
      assert.equal(all("SELECT * FROM mutations WHERE status='RUNNING' AND kind='ADMIN' AND purpose='COMPACTION'").length,1);
      assert.equal(all("SELECT * FROM platform_ordinary_admin_mutation_purposes WHERE admin_operation_id=?",[mutationId]).length,1);
    }finally{if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
  });
```

### src/platform/session-mutation-v12-birth-predicates.test.ts

`[V]` SHA-256 `ae50e7d47476d64c27561813f3522ff6b7b6de33793fda6925d7b008a6bcc943`; 63 LF / 5168 bytes.

```typescript
/** Exact mutation-birth predicate matrix; CTE evidence is not real Turn or lifecycle admission. */
import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite from "better-sqlite3";
import { SESSION_MUTATION_V12_SCHEMA_OBJECTS } from "./session-mutation-v12-schema.ts";

type Row=Record<string,string|number|null>;
type Rows=Record<string,Row>;
const object=SESSION_MUTATION_V12_SCHEMA_OBJECTS.find(o=>o.name==="mutations_session_birth_authority");assert.ok(object);
assert.match(object.sql,/BEFORE INSERT/u);assert.doesNotMatch(object.sql,/\b(?:UPDATE|DELETE)\b/u);
const condition=object.sql.slice(object.sql.indexOf("WHEN ")+5,object.sql.indexOf("\nBEGIN"));
for(const driver of ["node:sqlite","better-sqlite3"] as const){
  function open(){return driver==="node:sqlite"?new DatabaseSync(":memory:"):new BetterSqlite(":memory:");}
  function rows():Rows{return{
    proposed:{org_id:"o",agent_id:"a",session_id:"s",turn_id:"m",kind:"TURN",purpose:"INTERACTION_TURN",admission_deployment_epoch:4,
      transcript_base_version:0,transcript_base_head:null,workspace_base_version:0,workspace_base_manifest_id:null,
      config_version:3,model_profile_digest:"model",expected_row_version:null,expected_lifecycle_state:null,expected_previous_reconciliation_id:null},
    platform_session_execution:{org_id:"o",agent_id:"a",session_id:"s",current_turn_id:"m",current_admin_operation_id:null,admission_state:"OPEN",
      transcript_version:0,committed_transcript_head:null,workspace_version:0,workspace_manifest_id:null,row_version:1,lifecycle_state:"NEW",last_lifecycle_reconciliation_id:null},
    platform_sessions:{org_id:"o",agent_id:"a",session_id:"s",status:"ACTIVE"},
    platform_agents:{org_id:"o",agent_id:"a",status:"ACTIVE",current_config_version:3},
    platform_authority_state:{singleton:1,deployment_epoch:4,model_profile_digest:"model"},
  };}
  function rejects(db:ReturnType<typeof open>,data:Rows):number{
    const params=Object.values(data).flatMap(row=>Object.values(row));
    const ctes=Object.entries(data).map(([name,row])=>name+"("+Object.keys(row).join(",")+") AS (VALUES ("+Object.keys(row).map(()=>"?").join(",")+"))");
    return(db.prepare("WITH "+ctes.join(",")+" SELECT ("+condition+") AS rejected FROM proposed AS NEW").get(...params) as {rejected:number}).rejected;
  }
  test(driver+": Turn birth requires exact current product, owner, proof, C and model selectors",()=>{
    const db=open(),data=rows();
    try{
      assert.equal(rejects(db,data),0);
      for(const table of ["platform_sessions","platform_agents","platform_authority_state"])
        for(const [field,value]of Object.entries(data[table]!))
          assert.equal(rejects(db,{...data,[table]:{...data[table],[field]:typeof value==="number"?value+1:"wrong"}}),1,table+"."+field);
      for(const field of ["org_id","agent_id","session_id","current_turn_id","current_admin_operation_id","admission_state",
        "transcript_version","committed_transcript_head","workspace_version","workspace_manifest_id"])
        assert.equal(rejects(db,{...data,platform_session_execution:{...data.platform_session_execution,[field]:"wrong"}}),1,field);
      for(const field of ["config_version","model_profile_digest"])
        assert.equal(rejects(db,{...data,proposed:{...data.proposed,[field]:null}}),1,field);
    }finally{db.close();}
  });
  test(driver+": Admin birth admits only its exact post-CAS snapshot and closed admission-purpose matrix",()=>{
    const db=open(),data=rows();
    data.proposed={...data.proposed,kind:"ADMIN",purpose:"COMPACTION",model_profile_digest:null,expected_row_version:1,expected_lifecycle_state:"NEW"};
    data.platform_session_execution={...data.platform_session_execution,current_turn_id:null,current_admin_operation_id:"m"};
    try{
      assert.equal(rejects(db,data),0);
      for(const field of ["expected_row_version","expected_lifecycle_state","expected_previous_reconciliation_id"])
        assert.equal(rejects(db,{...data,proposed:{...data.proposed,[field]:"wrong"}}),1,field);
      for(const purpose of ["CONFIG_RELOAD","COMPACTION","TREE_NAVIGATION","RESUME_EVENT","HIBERNATE","RESTORE","ROUTE_REPLACE",
        "ROUTE_RETIRE","SESSION_LAZY_RECOVERY","SCOPE_DRAIN","WORKSPACE_CAPTURE","STARTUP","CLEANUP"]){
        const admission=["CONFIG_RELOAD","COMPACTION","TREE_NAVIGATION","RESUME_EVENT"].includes(purpose)?"OPEN":"DRAINING";
        const candidate:Rows={...data,proposed:{...data.proposed,purpose},platform_session_execution:{...data.platform_session_execution,admission_state:admission}};
        assert.equal(rejects(db,candidate),0,purpose);
        assert.equal(rejects(db,{...candidate,platform_session_execution:{...candidate.platform_session_execution,admission_state:admission==="OPEN"?"DRAINING":"OPEN"}}),1,purpose+" wrong admission");
      }
      assert.equal(rejects(db,{...data,proposed:{...data.proposed,purpose:"OTHER_DECLARED"}}),1);
      assert.equal(rejects(db,{...data,platform_session_execution:{...data.platform_session_execution,current_turn_id:"m"}}),1,"dual ownership");
    }finally{db.close();}
  });
}
```
