/** Final-v12 B3 Action, Transcript and effect physical schema owner. */
import type {
  PublicationFragment,
  PublicationMutationSql,
} from "./control-plane-publication-kernel.ts";

export interface SessionTranscriptActionSchemaObjectV12 {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

function object(
  type: SessionTranscriptActionSchemaObjectV12["type"],
  name: string,
  table: string,
  sql: string,
): SessionTranscriptActionSchemaObjectV12 {
  return Object.freeze({ type, name, table, sql });
}

const ACTION = "platform_transcript_actions";
const FIRST_PLAN = "platform_transcript_action_first_plans";
const ATTEMPT = "platform_transcript_action_attempts";
const ENTRY = "platform_transcript_entries";
const PRODUCER = "platform_transcript_runtime_producers";
const EFFECT = "platform_effect_intents";
const EFFECT_AUDIT = "platform_effect_audit_events";
const NOW = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";

const TABLES = Object.freeze([
  object("table", ACTION, ACTION, `CREATE TABLE platform_transcript_actions (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  action_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof(action_id) = 'text' AND length(CAST(action_id AS BLOB)) = 26
    AND substr(action_id, 1, 4) = 'tac_'
    AND substr(action_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  action_kind TEXT COLLATE BINARY NOT NULL CHECK (action_kind IN (
    'TURN_INGRESS_USER', 'TURN_STEERING_USER',
    'TURN_RUNTIME_OUTPUT', 'ADMIN_TREE_NAVIGATION'
  )),
  author_kind TEXT COLLATE BINARY NOT NULL CHECK (author_kind IN ('ACTOR', 'AGENT')),
  origin_actor_id TEXT COLLATE BINARY NOT NULL,
  origin_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  origin_trace_id TEXT COLLATE BINARY NOT NULL,
  producer_service_identity TEXT COLLATE BINARY,
  contributing_actor_ids_bytes BLOB NOT NULL CHECK (
    typeof(contributing_actor_ids_bytes) = 'blob'
    AND length(contributing_actor_ids_bytes) BETWEEN 2 AND 7425
  ),
  round_seq INTEGER NOT NULL CHECK (typeof(round_seq) = 'integer' AND round_seq >= 0),
  source_application_id TEXT COLLATE BINARY,
  source_installation_id TEXT COLLATE BINARY,
  source_conversation_id TEXT COLLATE BINARY,
  source_event_id TEXT COLLATE BINARY,
  navigation_request_id TEXT COLLATE BINARY,
  action_input_digest BLOB,
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id, action_id),
  UNIQUE (action_id),
  UNIQUE (
    org_id, agent_id, session_id,
    source_application_id, source_installation_id, source_conversation_id, source_event_id
  ),
  UNIQUE (org_id, agent_id, session_id, navigation_request_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (origin_actor_assertion_id)
    REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (
    org_id, agent_id, session_id,
    source_application_id, source_installation_id, source_conversation_id, source_event_id
  ) REFERENCES platform_interaction_events(
    org_id, agent_id, session_id,
    source_application_id, source_installation_id, source_conversation_id, source_event_id
  ),
  FOREIGN KEY (org_id, agent_id, session_id, navigation_request_id)
    REFERENCES platform_tree_navigation_requests(
      org_id, agent_id, session_id, navigation_request_id
    ),
  FOREIGN KEY (org_id, agent_id, session_id, action_id)
    REFERENCES platform_transcript_action_first_plans(org_id, agent_id, session_id, action_id)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
    (action_kind IN ('TURN_INGRESS_USER', 'TURN_STEERING_USER')
      AND author_kind = 'ACTOR' AND producer_service_identity IS NULL
      AND round_seq > 0
      AND source_application_id IS NOT NULL AND source_installation_id IS NOT NULL
      AND source_conversation_id IS NOT NULL AND source_event_id IS NOT NULL
      AND navigation_request_id IS NULL AND action_input_digest IS NOT NULL
      AND typeof(action_input_digest) = 'blob' AND length(action_input_digest) = 32)
    OR (action_kind = 'TURN_RUNTIME_OUTPUT'
      AND author_kind = 'AGENT' AND producer_service_identity IS NOT NULL
      AND length(CAST(producer_service_identity AS BLOB)) BETWEEN 1 AND 1024
      AND instr(producer_service_identity, char(0)) = 0 AND round_seq > 0
      AND source_application_id IS NULL AND source_installation_id IS NULL
      AND source_conversation_id IS NULL AND source_event_id IS NULL
      AND navigation_request_id IS NULL AND action_input_digest IS NULL)
    OR (action_kind = 'ADMIN_TREE_NAVIGATION'
      AND author_kind = 'ACTOR' AND producer_service_identity IS NULL AND round_seq = 0
      AND source_application_id IS NULL AND source_installation_id IS NULL
      AND source_conversation_id IS NULL AND source_event_id IS NULL
      AND navigation_request_id IS NOT NULL AND action_input_digest IS NOT NULL
      AND typeof(action_input_digest) = 'blob' AND length(action_input_digest) = 32)
  )
) STRICT, WITHOUT ROWID`),
  object("table", ATTEMPT, ATTEMPT, `CREATE TABLE platform_transcript_action_attempts (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  action_id TEXT COLLATE BINARY NOT NULL,
  owner_mutation_id TEXT COLLATE BINARY NOT NULL,
  expected_entry_count INTEGER NOT NULL CHECK (typeof(expected_entry_count) = 'integer' AND expected_entry_count > 0),
  entry_plan_digest BLOB NOT NULL CHECK (typeof(entry_plan_digest) = 'blob' AND length(entry_plan_digest) = 32),
  first_mutation_sequence INTEGER NOT NULL CHECK (typeof(first_mutation_sequence) = 'integer' AND first_mutation_sequence > 0),
  next_mutation_sequence INTEGER NOT NULL CHECK (typeof(next_mutation_sequence) = 'integer' AND next_mutation_sequence > 1),
  sealed_at_ms INTEGER NOT NULL CHECK (typeof(sealed_at_ms) = 'integer' AND sealed_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id, action_id, owner_mutation_id),
  UNIQUE (org_id, agent_id, session_id, owner_mutation_id, first_mutation_sequence),
  FOREIGN KEY (org_id, agent_id, session_id, action_id)
    REFERENCES platform_transcript_actions(org_id, agent_id, session_id, action_id),
  FOREIGN KEY (org_id, agent_id, session_id, owner_mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  CHECK (next_mutation_sequence - first_mutation_sequence = expected_entry_count)
) STRICT, WITHOUT ROWID`),
  object("table", FIRST_PLAN, FIRST_PLAN, `CREATE TABLE platform_transcript_action_first_plans (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  action_id TEXT COLLATE BINARY NOT NULL,
  first_owner_mutation_id TEXT COLLATE BINARY NOT NULL,
  expected_entry_count INTEGER NOT NULL CHECK (typeof(expected_entry_count) = 'integer' AND expected_entry_count > 0),
  entry_plan_digest BLOB NOT NULL CHECK (typeof(entry_plan_digest) = 'blob' AND length(entry_plan_digest) = 32),
  sealed_at_ms INTEGER NOT NULL CHECK (typeof(sealed_at_ms) = 'integer' AND sealed_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id, action_id),
  UNIQUE (org_id, agent_id, session_id, action_id, first_owner_mutation_id),
  FOREIGN KEY (org_id, agent_id, session_id, action_id)
    REFERENCES platform_transcript_actions(org_id, agent_id, session_id, action_id),
  FOREIGN KEY (org_id, agent_id, session_id, action_id, first_owner_mutation_id)
    REFERENCES platform_transcript_action_attempts(
      org_id, agent_id, session_id, action_id, owner_mutation_id
    )
) STRICT, WITHOUT ROWID`),
  object("table", ENTRY, ENTRY, `CREATE TABLE platform_transcript_entries (
  storage_row_id INTEGER PRIMARY KEY CHECK (storage_row_id > 0),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  entry_id TEXT COLLATE BINARY NOT NULL,
  owner_mutation_id TEXT COLLATE BINARY NOT NULL,
  action_id TEXT COLLATE BINARY NOT NULL,
  action_entry_ordinal INTEGER NOT NULL CHECK (typeof(action_entry_ordinal) = 'integer' AND action_entry_ordinal > 0),
  mutation_sequence INTEGER NOT NULL CHECK (typeof(mutation_sequence) = 'integer' AND mutation_sequence > 0),
  publication_version INTEGER CHECK (publication_version IS NULL OR (typeof(publication_version) = 'integer' AND publication_version > 0)),
  visibility TEXT COLLATE BINARY NOT NULL CHECK (visibility IN ('PENDING', 'COMMITTED', 'ABORTED')),
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms >= 0),
  committed_at_ms INTEGER CHECK (committed_at_ms IS NULL OR (typeof(committed_at_ms) = 'integer' AND committed_at_ms >= 0)),
  parent_entry_id TEXT COLLATE BINARY,
  entry_type TEXT COLLATE BINARY NOT NULL CHECK (entry_type IN (
    'message', 'thinking_level_change', 'model_change', 'active_tools_change',
    'compaction', 'branch_summary', 'custom', 'custom_message', 'label',
    'session_info', 'leaf'
  )),
  entry_timestamp TEXT COLLATE BINARY NOT NULL CHECK (
    length(CAST(entry_timestamp AS BLOB)) = 24
    AND entry_timestamp GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]T[0-9][0-9]:[0-9][0-9]:[0-9][0-9].[0-9][0-9][0-9]Z'
    AND strftime('%Y-%m-%dT%H:%M:%fZ', entry_timestamp) = entry_timestamp
  ),
  message_role TEXT COLLATE BINARY CHECK (message_role IS NULL OR message_role IN (
    'user', 'assistant', 'toolResult', 'bashExecution', 'custom',
    'branchSummary', 'compactionSummary'
  )),
  custom_type TEXT COLLATE BINARY,
  leaf_target_entry_id TEXT COLLATE BINARY,
  label_target_entry_id TEXT COLLATE BINARY,
  compaction_first_kept_entry_id TEXT COLLATE BINARY,
  canonical_body_bytes BLOB NOT NULL CHECK (typeof(canonical_body_bytes) = 'blob' AND length(canonical_body_bytes) <= 16760832),
  entry_content_digest BLOB NOT NULL CHECK (typeof(entry_content_digest) = 'blob' AND length(entry_content_digest) = 32),
  UNIQUE (org_id, agent_id, session_id, entry_id),
  UNIQUE (org_id, agent_id, session_id, owner_mutation_id, mutation_sequence),
  UNIQUE (org_id, agent_id, session_id, action_id, owner_mutation_id, action_entry_ordinal),
  UNIQUE (org_id, agent_id, session_id, publication_version, mutation_sequence),
  FOREIGN KEY (org_id, agent_id, session_id, action_id)
    REFERENCES platform_transcript_actions(org_id, agent_id, session_id, action_id),
  FOREIGN KEY (org_id, agent_id, session_id, action_id, owner_mutation_id)
    REFERENCES platform_transcript_action_attempts(
      org_id, agent_id, session_id, action_id, owner_mutation_id
    ) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, parent_entry_id)
    REFERENCES platform_transcript_entries(org_id, agent_id, session_id, entry_id),
  CHECK (
    (visibility = 'PENDING' AND publication_version IS NULL AND committed_at_ms IS NULL)
    OR (visibility = 'COMMITTED' AND publication_version IS NOT NULL AND committed_at_ms IS NOT NULL)
    OR (visibility = 'ABORTED' AND publication_version IS NULL AND committed_at_ms IS NULL)
  ),
  CHECK ((entry_type = 'message') = (message_role IS NOT NULL)),
  CHECK (custom_type IS NULL OR (
    typeof(custom_type) = 'text' AND length(CAST(custom_type AS BLOB)) BETWEEN 1 AND 128
    AND custom_type NOT GLOB '*[^ -~]*'
  )),
  CHECK (
    ((entry_type IN ('custom', 'custom_message') OR message_role = 'custom')
      AND custom_type IS NOT NULL)
    OR ((entry_type NOT IN ('custom', 'custom_message') AND message_role IS NOT 'custom')
      AND custom_type IS NULL)
  ),
  CHECK (entry_type = 'leaf' OR leaf_target_entry_id IS NULL),
  CHECK ((entry_type = 'label') = (label_target_entry_id IS NOT NULL)),
  CHECK ((entry_type = 'compaction') = (compaction_first_kept_entry_id IS NOT NULL))
) STRICT`),
  object("table", PRODUCER, PRODUCER, `CREATE TABLE platform_transcript_runtime_producers (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  action_id TEXT COLLATE BINARY NOT NULL,
  owner_mutation_id TEXT COLLATE BINARY NOT NULL,
  producer_evidence_id TEXT COLLATE BINARY NOT NULL,
  producer_service_identity TEXT COLLATE BINARY NOT NULL CHECK (
    length(CAST(producer_service_identity AS BLOB)) BETWEEN 1 AND 1024
    AND instr(producer_service_identity, char(0)) = 0
  ),
  canonical_message_bytes BLOB NOT NULL CHECK (
    typeof(canonical_message_bytes) = 'blob' AND length(canonical_message_bytes) <= 16760832
  ),
  canonical_message_digest BLOB NOT NULL CHECK (typeof(canonical_message_digest) = 'blob' AND length(canonical_message_digest) = 32),
  consumption_nonce BLOB NOT NULL CHECK (typeof(consumption_nonce) = 'blob' AND length(consumption_nonce) = 32),
  consumed_at_ms INTEGER NOT NULL CHECK (typeof(consumed_at_ms) = 'integer' AND consumed_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id, producer_evidence_id),
  UNIQUE (org_id, agent_id, session_id, action_id),
  UNIQUE (org_id, agent_id, session_id, owner_mutation_id, consumption_nonce),
  FOREIGN KEY (org_id, agent_id, session_id, action_id)
    REFERENCES platform_transcript_actions(org_id, agent_id, session_id, action_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, action_id, owner_mutation_id)
    REFERENCES platform_transcript_action_attempts(
      org_id, agent_id, session_id, action_id, owner_mutation_id
    ) DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID`),
  object("table", EFFECT, EFFECT, `CREATE TABLE platform_effect_intents (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  owner_mutation_id TEXT COLLATE BINARY NOT NULL,
  effect_id TEXT COLLATE BINARY NOT NULL,
  effect_sequence INTEGER NOT NULL CHECK (typeof(effect_sequence) = 'integer' AND effect_sequence > 0),
  operation_kind TEXT COLLATE BINARY NOT NULL CHECK (
    typeof(operation_kind) = 'text' AND length(CAST(operation_kind AS BLOB)) BETWEEN 1 AND 128
    AND operation_kind NOT GLOB '*[^A-Z0-9_:-]*'
  ),
  canonical_request_bytes BLOB NOT NULL CHECK (
    typeof(canonical_request_bytes) = 'blob' AND length(canonical_request_bytes) <= 16760832
  ),
  request_digest BLOB NOT NULL CHECK (typeof(request_digest) = 'blob' AND length(request_digest) = 32),
  provider_idempotency_key TEXT COLLATE BINARY CHECK (
    provider_idempotency_key IS NULL OR (
      length(CAST(provider_idempotency_key AS BLOB)) BETWEEN 1 AND 1024
      AND instr(provider_idempotency_key, char(0)) = 0
    )
  ),
  dispatch_class TEXT COLLATE BINARY NOT NULL CHECK (dispatch_class IN ('DEFERRED', 'SYNCHRONOUS')),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN (
    'PENDING', 'DISPATCHABLE', 'DISPATCHING', 'SUCCEEDED',
    'FAILED', 'UNKNOWN', 'CANCELLED'
  )),
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms >= 0),
  updated_at_ms INTEGER NOT NULL CHECK (typeof(updated_at_ms) = 'integer' AND updated_at_ms >= created_at_ms),
  PRIMARY KEY (org_id, agent_id, session_id, effect_id),
  UNIQUE (org_id, agent_id, session_id, owner_mutation_id, effect_sequence),
  UNIQUE (org_id, agent_id, provider_idempotency_key),
  FOREIGN KEY (org_id, agent_id, session_id, owner_mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id)
) STRICT, WITHOUT ROWID`),
  object("table", EFFECT_AUDIT, EFFECT_AUDIT, `CREATE TABLE platform_effect_audit_events (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  effect_id TEXT COLLATE BINARY NOT NULL,
  audit_sequence INTEGER NOT NULL CHECK (typeof(audit_sequence) = 'integer' AND audit_sequence > 0),
  audit_event_id TEXT COLLATE BINARY NOT NULL,
  service_principal_id TEXT COLLATE BINARY NOT NULL,
  audit_kind TEXT COLLATE BINARY NOT NULL CHECK (audit_kind IN (
    'AUTHORIZED', 'CLAIMED', 'SUCCEEDED', 'FAILED', 'UNKNOWN', 'LATE_SUCCEEDED', 'LATE_FAILED'
  )),
  canonical_payload_bytes BLOB NOT NULL CHECK (typeof(canonical_payload_bytes) = 'blob'),
  payload_digest BLOB NOT NULL CHECK (typeof(payload_digest) = 'blob' AND length(payload_digest) = 32),
  observed_at_ms INTEGER NOT NULL CHECK (typeof(observed_at_ms) = 'integer' AND observed_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id, effect_id, audit_sequence),
  UNIQUE (audit_event_id),
  FOREIGN KEY (org_id, agent_id, session_id, effect_id)
    REFERENCES platform_effect_intents(org_id, agent_id, session_id, effect_id)
) STRICT, WITHOUT ROWID`),
]);

function retained(table: string): SessionTranscriptActionSchemaObjectV12 {
  return object("trigger", `${table}_retained`, table,
    `CREATE TRIGGER ${table}_retained BEFORE DELETE ON ${table}
BEGIN SELECT RAISE(ABORT, '${table} is retained'); END`);
}

function immutable(table: string): SessionTranscriptActionSchemaObjectV12 {
  return object("trigger", `${table}_immutable`, table,
    `CREATE TRIGGER ${table}_immutable BEFORE UPDATE ON ${table}
BEGIN SELECT RAISE(ABORT, '${table} is immutable'); END`);
}

function pkNoReplace(
  table: string,
  predicate: string,
): SessionTranscriptActionSchemaObjectV12 {
  return object("trigger", `${table}_birth_no_replace`, table,
    `CREATE TRIGGER ${table}_birth_no_replace BEFORE INSERT ON ${table}
WHEN EXISTS (SELECT 1 FROM ${table} AS existing WHERE ${predicate})
BEGIN SELECT RAISE(ABORT, '${table} occupied identity cannot be replaced'); END`);
}

const COMMON_SCOPE_PREDICATE = `existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
  AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
  AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY`;

const GUARDS = Object.freeze([
  pkNoReplace(ACTION, `existing.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY OR (
    ${COMMON_SCOPE_PREDICATE}
    AND (
      (NEW.source_event_id IS NOT NULL
        AND existing.source_application_id COLLATE BINARY IS NEW.source_application_id COLLATE BINARY
        AND existing.source_installation_id COLLATE BINARY IS NEW.source_installation_id COLLATE BINARY
        AND existing.source_conversation_id COLLATE BINARY IS NEW.source_conversation_id COLLATE BINARY
        AND existing.source_event_id COLLATE BINARY IS NEW.source_event_id COLLATE BINARY)
      OR (NEW.navigation_request_id IS NOT NULL
        AND existing.navigation_request_id COLLATE BINARY IS NEW.navigation_request_id COLLATE BINARY)
    )
  )`),
  object("trigger", "platform_transcript_actions_origin_exact", ACTION,
    `CREATE TRIGGER platform_transcript_actions_origin_exact
BEFORE INSERT ON platform_transcript_actions
WHEN NOT EXISTS (
  SELECT 1 FROM platform_actor_assertions AS assertion
  WHERE assertion.assertion_id COLLATE BINARY IS NEW.origin_actor_assertion_id COLLATE BINARY
    AND assertion.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND assertion.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND assertion.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND assertion.actor_id COLLATE BINARY IS NEW.origin_actor_id COLLATE BINARY
    AND assertion.trace_id COLLATE BINARY IS NEW.origin_trace_id COLLATE BINARY
    AND assertion.action COLLATE BINARY IS CASE
      WHEN NEW.action_kind = 'ADMIN_TREE_NAVIGATION' THEN 'SESSION_TREE_NAVIGATION'
      ELSE 'SESSION_MESSAGE'
    END COLLATE BINARY
)
BEGIN SELECT RAISE(ABORT, 'B3 Action origin assertion is not exact'); END`),
  object("trigger", "platform_transcript_actions_source_exact", ACTION,
    `CREATE TRIGGER platform_transcript_actions_source_exact
BEFORE INSERT ON platform_transcript_actions
WHEN (
  NEW.action_kind IN ('TURN_INGRESS_USER', 'TURN_STEERING_USER')
  AND NOT EXISTS (
    SELECT 1 FROM platform_interaction_events AS event
    WHERE event.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND event.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND event.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND event.source_application_id COLLATE BINARY IS NEW.source_application_id COLLATE BINARY
      AND event.source_installation_id COLLATE BINARY IS NEW.source_installation_id COLLATE BINARY
      AND event.source_conversation_id COLLATE BINARY IS NEW.source_conversation_id COLLATE BINARY
      AND event.source_event_id COLLATE BINARY IS NEW.source_event_id COLLATE BINARY
      AND event.event_kind COLLATE BINARY IS CASE NEW.action_kind
        WHEN 'TURN_INGRESS_USER' THEN 'INGRESS' ELSE 'STEERING' END COLLATE BINARY
      AND event.delivery_state COLLATE BINARY IS 'ACCEPTED'
      AND event.origin_actor_id COLLATE BINARY IS NEW.origin_actor_id COLLATE BINARY
      AND event.origin_actor_assertion_id COLLATE BINARY IS NEW.origin_actor_assertion_id COLLATE BINARY
      AND event.origin_trace_id COLLATE BINARY IS NEW.origin_trace_id COLLATE BINARY
      AND event.canonical_request_digest IS NEW.action_input_digest
  )
)
OR (
  NEW.action_kind = 'ADMIN_TREE_NAVIGATION'
  AND NOT EXISTS (
    SELECT 1 FROM platform_tree_navigation_requests AS request
    WHERE request.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND request.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND request.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND request.navigation_request_id COLLATE BINARY IS NEW.navigation_request_id COLLATE BINARY
      AND request.origin_actor_id COLLATE BINARY IS NEW.origin_actor_id COLLATE BINARY
      AND request.origin_actor_assertion_id COLLATE BINARY IS NEW.origin_actor_assertion_id COLLATE BINARY
      AND request.origin_trace_id COLLATE BINARY IS NEW.origin_trace_id COLLATE BINARY
      AND request.canonical_request_digest IS NEW.action_input_digest
  )
)
BEGIN SELECT RAISE(ABORT, 'B3 Action source parent is not exact'); END`),
  object("trigger", "platform_transcript_actions_runtime_producer_exact", ACTION,
    `CREATE TRIGGER platform_transcript_actions_runtime_producer_exact
BEFORE INSERT ON platform_transcript_actions
WHEN (
  NEW.action_kind = 'TURN_RUNTIME_OUTPUT'
  AND NOT EXISTS (
    SELECT 1 FROM platform_transcript_runtime_producers AS producer
    WHERE producer.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND producer.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND producer.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND producer.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
      AND producer.producer_service_identity COLLATE BINARY
            IS NEW.producer_service_identity COLLATE BINARY
  )
)
OR (
  NEW.action_kind <> 'TURN_RUNTIME_OUTPUT'
  AND EXISTS (
    SELECT 1 FROM platform_transcript_runtime_producers AS producer
    WHERE producer.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND producer.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND producer.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND producer.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
  )
)
BEGIN SELECT RAISE(ABORT, 'B3 Action Runtime producer evidence is not exact'); END`),
  immutable(ACTION), retained(ACTION),
  pkNoReplace(ATTEMPT, `${COMMON_SCOPE_PREDICATE}
    AND existing.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
    AND existing.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY`),
  object("trigger", "platform_transcript_action_attempts_totality", ATTEMPT,
    `CREATE TRIGGER platform_transcript_action_attempts_totality
BEFORE INSERT ON platform_transcript_action_attempts
WHEN NEW.sealed_at_ms IS NOT ${NOW}
  OR (SELECT count(*) FROM platform_transcript_entries AS entry
      WHERE entry.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
        AND entry.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
        AND entry.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
        AND entry.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
        AND entry.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY)
     IS NOT NEW.expected_entry_count
  OR EXISTS (
    SELECT 1 FROM platform_transcript_entries AS entry
    WHERE entry.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND entry.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND entry.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND entry.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
      AND entry.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY
      AND entry.mutation_sequence IS NOT NEW.first_mutation_sequence + entry.action_entry_ordinal - 1
  )
  OR (SELECT min(entry.action_entry_ordinal) FROM platform_transcript_entries AS entry
      WHERE entry.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
        AND entry.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
        AND entry.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
        AND entry.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
        AND entry.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY) IS NOT 1
  OR (SELECT max(entry.action_entry_ordinal) FROM platform_transcript_entries AS entry
      WHERE entry.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
        AND entry.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
        AND entry.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
        AND entry.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
        AND entry.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY)
     IS NOT NEW.expected_entry_count
  OR EXISTS (
    SELECT 1 FROM platform_transcript_actions AS action
    WHERE action.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND action.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND action.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND action.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
      AND action.action_kind IN ('TURN_INGRESS_USER', 'TURN_STEERING_USER')
      AND NOT EXISTS (
        SELECT 1 FROM platform_interaction_events AS event
        WHERE event.org_id COLLATE BINARY IS action.org_id COLLATE BINARY
          AND event.agent_id COLLATE BINARY IS action.agent_id COLLATE BINARY
          AND event.session_id COLLATE BINARY IS action.session_id COLLATE BINARY
          AND event.source_application_id COLLATE BINARY IS action.source_application_id COLLATE BINARY
          AND event.source_installation_id COLLATE BINARY IS action.source_installation_id COLLATE BINARY
          AND event.source_conversation_id COLLATE BINARY IS action.source_conversation_id COLLATE BINARY
          AND event.source_event_id COLLATE BINARY IS action.source_event_id COLLATE BINARY
          AND event.delivery_state = 'CONSUMED'
      )
  )
BEGIN SELECT RAISE(ABORT, 'B3 attempt seal does not cover a complete dense plan'); END`),
  immutable(ATTEMPT), retained(ATTEMPT),
  pkNoReplace(FIRST_PLAN, `${COMMON_SCOPE_PREDICATE}
    AND existing.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY`),
  object("trigger", "platform_transcript_action_first_plans_anchor_exact", FIRST_PLAN,
    `CREATE TRIGGER platform_transcript_action_first_plans_anchor_exact
BEFORE INSERT ON platform_transcript_action_first_plans
WHEN NEW.sealed_at_ms IS NOT ${NOW}
  OR NOT EXISTS (
    SELECT 1 FROM platform_transcript_action_attempts AS attempt
    WHERE attempt.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND attempt.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND attempt.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND attempt.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
      AND attempt.owner_mutation_id COLLATE BINARY IS NEW.first_owner_mutation_id COLLATE BINARY
      AND attempt.expected_entry_count IS NEW.expected_entry_count
      AND attempt.entry_plan_digest IS NEW.entry_plan_digest
  )
BEGIN SELECT RAISE(ABORT, 'B3 first-plan header lacks its prior exact attempt seal'); END`),
  immutable(FIRST_PLAN), retained(FIRST_PLAN),
  pkNoReplace(ENTRY, `existing.storage_row_id IS NEW.storage_row_id OR (
    ${COMMON_SCOPE_PREDICATE} AND (
    existing.entry_id COLLATE BINARY IS NEW.entry_id COLLATE BINARY
    OR (existing.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY
      AND existing.mutation_sequence IS NEW.mutation_sequence)
    OR (existing.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
      AND existing.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY
      AND existing.action_entry_ordinal IS NEW.action_entry_ordinal)
    OR (NEW.publication_version IS NOT NULL
      AND existing.publication_version IS NEW.publication_version
      AND existing.mutation_sequence IS NEW.mutation_sequence)
  ))`),
  object("trigger", "platform_transcript_entries_birth_exact", ENTRY,
    `CREATE TRIGGER platform_transcript_entries_birth_exact BEFORE INSERT ON platform_transcript_entries
WHEN NEW.visibility COLLATE BINARY IS NOT 'PENDING'
  OR NEW.publication_version IS NOT NULL OR NEW.committed_at_ms IS NOT NULL
  OR NEW.created_at_ms IS NOT ${NOW}
BEGIN SELECT RAISE(ABORT, 'B3 Transcript entry must be born PENDING at database time'); END`),
  object("trigger", "platform_transcript_entries_runtime_producer_exact", ENTRY,
    `CREATE TRIGGER platform_transcript_entries_runtime_producer_exact
BEFORE INSERT ON platform_transcript_entries
WHEN EXISTS (
  SELECT 1 FROM platform_transcript_actions AS action
  WHERE action.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND action.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND action.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND action.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
    AND action.action_kind = 'TURN_RUNTIME_OUTPUT'
)
AND NOT EXISTS (
  SELECT 1 FROM platform_transcript_runtime_producers AS producer
  WHERE producer.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND producer.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND producer.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND producer.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
    AND producer.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY
    AND producer.canonical_message_bytes IS NEW.canonical_body_bytes
)
BEGIN SELECT RAISE(ABORT, 'B3 Runtime entry lacks exact producer evidence'); END`),
  object("trigger", "platform_transcript_entries_no_append_after_seal", ENTRY,
    `CREATE TRIGGER platform_transcript_entries_no_append_after_seal
BEFORE INSERT ON platform_transcript_entries
WHEN EXISTS (
  SELECT 1 FROM platform_transcript_action_attempts AS attempt
  WHERE attempt.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND attempt.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND attempt.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND attempt.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
    AND attempt.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY
)
BEGIN SELECT RAISE(ABORT, 'B3 entry cannot attach to a sealed attempt'); END`),
  object("trigger", "platform_transcript_entries_publication_slot_unoccupied", ENTRY,
    `CREATE TRIGGER platform_transcript_entries_publication_slot_unoccupied
BEFORE UPDATE ON platform_transcript_entries
WHEN NEW.publication_version IS NOT NULL AND EXISTS (
  SELECT 1 FROM platform_transcript_entries AS existing
  WHERE existing.storage_row_id IS NOT OLD.storage_row_id
    AND existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND existing.publication_version IS NEW.publication_version
    AND existing.mutation_sequence IS NEW.mutation_sequence
)
BEGIN SELECT RAISE(ABORT, 'B3 occupied publication slot cannot be replaced'); END`),
  object("trigger", "platform_transcript_entries_immutable", ENTRY,
    `CREATE TRIGGER platform_transcript_entries_immutable BEFORE UPDATE ON platform_transcript_entries
WHEN NOT (
  OLD.visibility = 'PENDING'
  AND (
    ((NEW.publication_version > 0) IS TRUE
      AND NEW.visibility = 'COMMITTED' AND NEW.committed_at_ms IS ${NOW})
    OR (NEW.visibility = 'ABORTED' AND NEW.publication_version IS NULL AND NEW.committed_at_ms IS NULL)
  )
  AND NEW.storage_row_id IS OLD.storage_row_id
  AND NEW.org_id COLLATE BINARY IS OLD.org_id COLLATE BINARY
  AND NEW.agent_id COLLATE BINARY IS OLD.agent_id COLLATE BINARY
  AND NEW.session_id COLLATE BINARY IS OLD.session_id COLLATE BINARY
  AND NEW.entry_id COLLATE BINARY IS OLD.entry_id COLLATE BINARY
  AND NEW.owner_mutation_id COLLATE BINARY IS OLD.owner_mutation_id COLLATE BINARY
  AND NEW.action_id COLLATE BINARY IS OLD.action_id COLLATE BINARY
  AND NEW.action_entry_ordinal IS OLD.action_entry_ordinal
  AND NEW.mutation_sequence IS OLD.mutation_sequence
  AND NEW.created_at_ms IS OLD.created_at_ms
  AND NEW.parent_entry_id COLLATE BINARY IS OLD.parent_entry_id COLLATE BINARY
  AND NEW.entry_type COLLATE BINARY IS OLD.entry_type COLLATE BINARY
  AND NEW.entry_timestamp COLLATE BINARY IS OLD.entry_timestamp COLLATE BINARY
  AND NEW.message_role COLLATE BINARY IS OLD.message_role COLLATE BINARY
  AND NEW.custom_type COLLATE BINARY IS OLD.custom_type COLLATE BINARY
  AND NEW.leaf_target_entry_id COLLATE BINARY IS OLD.leaf_target_entry_id COLLATE BINARY
  AND NEW.label_target_entry_id COLLATE BINARY IS OLD.label_target_entry_id COLLATE BINARY
  AND NEW.compaction_first_kept_entry_id COLLATE BINARY IS OLD.compaction_first_kept_entry_id COLLATE BINARY
  AND NEW.canonical_body_bytes IS OLD.canonical_body_bytes
  AND NEW.entry_content_digest IS OLD.entry_content_digest
)
BEGIN SELECT RAISE(ABORT, 'B3 Transcript entry transition or immutable bytes are invalid'); END`),
  retained(ENTRY),
  pkNoReplace(PRODUCER, `${COMMON_SCOPE_PREDICATE} AND (
    existing.producer_evidence_id COLLATE BINARY IS NEW.producer_evidence_id COLLATE BINARY
    OR existing.action_id COLLATE BINARY IS NEW.action_id COLLATE BINARY
    OR (existing.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY
      AND existing.consumption_nonce IS NEW.consumption_nonce)
  )`),
  immutable(PRODUCER), retained(PRODUCER),
  pkNoReplace(EFFECT, `${COMMON_SCOPE_PREDICATE} AND (
    existing.effect_id COLLATE BINARY IS NEW.effect_id COLLATE BINARY
    OR (existing.owner_mutation_id COLLATE BINARY IS NEW.owner_mutation_id COLLATE BINARY
      AND existing.effect_sequence IS NEW.effect_sequence)
    OR (NEW.provider_idempotency_key IS NOT NULL
      AND existing.provider_idempotency_key COLLATE BINARY IS NEW.provider_idempotency_key COLLATE BINARY)
  )`),
  object("trigger", "platform_effect_intents_birth_exact", EFFECT,
    `CREATE TRIGGER platform_effect_intents_birth_exact BEFORE INSERT ON platform_effect_intents
WHEN NEW.state COLLATE BINARY IS NOT 'PENDING'
  OR NEW.created_at_ms IS NOT ${NOW} OR NEW.updated_at_ms IS NOT NEW.created_at_ms
BEGIN SELECT RAISE(ABORT, 'B3 effect intent must be born PENDING at database time'); END`),
  object("trigger", "platform_effect_intents_immutable", EFFECT,
    `CREATE TRIGGER platform_effect_intents_immutable BEFORE UPDATE ON platform_effect_intents
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
  OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
  OR NEW.session_id COLLATE BINARY IS NOT OLD.session_id COLLATE BINARY
  OR NEW.owner_mutation_id COLLATE BINARY IS NOT OLD.owner_mutation_id COLLATE BINARY
  OR NEW.effect_id COLLATE BINARY IS NOT OLD.effect_id COLLATE BINARY
  OR NEW.effect_sequence IS NOT OLD.effect_sequence
  OR NEW.operation_kind COLLATE BINARY IS NOT OLD.operation_kind COLLATE BINARY
  OR NEW.canonical_request_bytes IS NOT OLD.canonical_request_bytes
  OR NEW.request_digest IS NOT OLD.request_digest
  OR NEW.provider_idempotency_key COLLATE BINARY IS NOT OLD.provider_idempotency_key COLLATE BINARY
  OR NEW.dispatch_class COLLATE BINARY IS NOT OLD.dispatch_class COLLATE BINARY
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
BEGIN SELECT RAISE(ABORT, 'B3 effect intent immutable fields changed'); END`),
  object("trigger", "platform_effect_intents_legal_transition", EFFECT,
    `CREATE TRIGGER platform_effect_intents_legal_transition BEFORE UPDATE ON platform_effect_intents
WHEN NEW.updated_at_ms IS NOT ${NOW}
  OR NOT (
    (OLD.state = 'PENDING' AND NEW.state IN ('DISPATCHABLE', 'SUCCEEDED', 'FAILED', 'UNKNOWN', 'CANCELLED'))
    OR (OLD.state = 'DISPATCHABLE' AND NEW.state IN ('DISPATCHING', 'CANCELLED'))
    OR (OLD.state = 'DISPATCHING' AND NEW.state IN ('SUCCEEDED', 'FAILED', 'UNKNOWN'))
    OR (OLD.state = 'UNKNOWN' AND NEW.state IN ('SUCCEEDED', 'FAILED'))
  )
BEGIN SELECT RAISE(ABORT, 'B3 effect intent transition is not in the closed state graph'); END`),
  object("trigger", "platform_effect_intents_late_result_authority", EFFECT,
    `CREATE TRIGGER platform_effect_intents_late_result_authority BEFORE UPDATE ON platform_effect_intents
WHEN OLD.state='UNKNOWN' AND NOT EXISTS (
  SELECT 1 FROM platform_effect_audit_events AS audit
  WHERE audit.org_id IS OLD.org_id AND audit.agent_id IS OLD.agent_id AND audit.session_id IS OLD.session_id
    AND audit.effect_id IS OLD.effect_id AND audit.audit_kind='UNKNOWN'
)
BEGIN SELECT RAISE(ABORT, 'B3 late result requires retained honest UNKNOWN audit'); END`),
  retained(EFFECT),
  pkNoReplace(EFFECT_AUDIT, `${COMMON_SCOPE_PREDICATE}
    AND existing.effect_id COLLATE BINARY IS NEW.effect_id COLLATE BINARY
    AND existing.audit_sequence IS NEW.audit_sequence
    OR existing.audit_event_id COLLATE BINARY IS NEW.audit_event_id COLLATE BINARY`),
  object("trigger", "platform_effect_audit_events_dense_birth", EFFECT_AUDIT,
    `CREATE TRIGGER platform_effect_audit_events_dense_birth BEFORE INSERT ON platform_effect_audit_events
WHEN NEW.observed_at_ms IS NOT ${NOW}
  OR NEW.audit_sequence IS NOT COALESCE((
    SELECT max(existing.audit_sequence) + 1
    FROM platform_effect_audit_events AS existing
    WHERE existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND existing.effect_id COLLATE BINARY IS NEW.effect_id COLLATE BINARY
  ), 1)
BEGIN SELECT RAISE(ABORT, 'B3 effect audit sequence is not positive and dense'); END`),
  object("trigger", "platform_effect_audit_events_state_exact", EFFECT_AUDIT,
    `CREATE TRIGGER platform_effect_audit_events_state_exact
BEFORE INSERT ON platform_effect_audit_events
WHEN NOT EXISTS (
  SELECT 1 FROM platform_effect_intents AS effect
  WHERE effect.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND effect.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND effect.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND effect.effect_id COLLATE BINARY IS NEW.effect_id COLLATE BINARY
    AND (
      (NEW.audit_kind = 'AUTHORIZED' AND effect.state = 'PENDING')
      OR (NEW.audit_kind = 'CLAIMED' AND effect.state = 'DISPATCHING')
      OR (NEW.audit_kind = 'SUCCEEDED' AND effect.state = 'SUCCEEDED' AND NOT EXISTS (SELECT 1 FROM platform_effect_audit_events AS prior WHERE prior.org_id IS NEW.org_id AND prior.agent_id IS NEW.agent_id AND prior.session_id IS NEW.session_id AND prior.effect_id IS NEW.effect_id AND prior.audit_kind='UNKNOWN'))
      OR (NEW.audit_kind = 'FAILED' AND effect.state = 'FAILED' AND NOT EXISTS (SELECT 1 FROM platform_effect_audit_events AS prior WHERE prior.org_id IS NEW.org_id AND prior.agent_id IS NEW.agent_id AND prior.session_id IS NEW.session_id AND prior.effect_id IS NEW.effect_id AND prior.audit_kind='UNKNOWN'))
      OR (NEW.audit_kind = 'UNKNOWN' AND effect.state = 'UNKNOWN')
      OR (NEW.audit_kind = 'LATE_SUCCEEDED' AND effect.state = 'SUCCEEDED' AND EXISTS (SELECT 1 FROM platform_effect_audit_events AS prior WHERE prior.org_id IS NEW.org_id AND prior.agent_id IS NEW.agent_id AND prior.session_id IS NEW.session_id AND prior.effect_id IS NEW.effect_id AND prior.audit_kind='UNKNOWN'))
      OR (NEW.audit_kind = 'LATE_FAILED' AND effect.state = 'FAILED' AND EXISTS (SELECT 1 FROM platform_effect_audit_events AS prior WHERE prior.org_id IS NEW.org_id AND prior.agent_id IS NEW.agent_id AND prior.session_id IS NEW.session_id AND prior.effect_id IS NEW.effect_id AND prior.audit_kind='UNKNOWN'))
    )
)
BEGIN SELECT RAISE(ABORT, 'B3 effect audit does not match retained effect state'); END`),
  immutable(EFFECT_AUDIT), retained(EFFECT_AUDIT),
]);

export const SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_OBJECTS: readonly SessionTranscriptActionSchemaObjectV12[] =
  Object.freeze([...TABLES, ...GUARDS]);

export const SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-transcript-action-v12",
  install(sql: PublicationMutationSql): void {
    for (const schemaObject of SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_OBJECTS) sql.execute(schemaObject.sql);
  },
});

export const SESSION_TRANSCRIPT_ACTION_V12_TABLE_NAMES = Object.freeze([
  ACTION, FIRST_PLAN, ATTEMPT, ENTRY, PRODUCER, EFFECT, EFFECT_AUDIT,
]);
