/** Final-v12 retained interaction-event parent owned by corrected Stage 4. */
import type {
  PublicationFragment,
  PublicationMutationSql,
} from "./control-plane-publication-kernel.ts";

export interface SessionInteractionEventSchemaObjectV12 {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: "platform_interaction_events";
  readonly sql: string;
}

function object(
  type: SessionInteractionEventSchemaObjectV12["type"],
  name: string,
  sql: string,
): SessionInteractionEventSchemaObjectV12 {
  return Object.freeze({ type, name, table: "platform_interaction_events" as const, sql });
}

const NOW = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const TABLE = object("table", "platform_interaction_events", `CREATE TABLE platform_interaction_events (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  source_application_id TEXT COLLATE BINARY NOT NULL CHECK (
    length(CAST(source_application_id AS BLOB)) BETWEEN 1 AND 1024
    AND instr(source_application_id, char(0)) = 0
  ),
  source_installation_id TEXT COLLATE BINARY NOT NULL CHECK (
    length(CAST(source_installation_id AS BLOB)) BETWEEN 1 AND 1024
    AND instr(source_installation_id, char(0)) = 0
  ),
  source_conversation_id TEXT COLLATE BINARY NOT NULL CHECK (
    length(CAST(source_conversation_id AS BLOB)) BETWEEN 1 AND 1024
    AND instr(source_conversation_id, char(0)) = 0
  ),
  source_event_id TEXT COLLATE BINARY NOT NULL CHECK (
    length(CAST(source_event_id AS BLOB)) BETWEEN 1 AND 1024
    AND instr(source_event_id, char(0)) = 0
  ),
  event_kind TEXT COLLATE BINARY NOT NULL CHECK (event_kind IN ('INGRESS', 'STEERING')),
  canonical_request_bytes BLOB NOT NULL CHECK (
    typeof(canonical_request_bytes) = 'blob'
    AND length(canonical_request_bytes) BETWEEN 1 AND 16760832
  ),
  canonical_request_digest BLOB NOT NULL CHECK (
    typeof(canonical_request_digest) = 'blob' AND length(canonical_request_digest) = 32
  ),
  accepted_owner_mutation_id TEXT COLLATE BINARY NOT NULL,
  queue_ordinal INTEGER CHECK (
    queue_ordinal IS NULL OR (typeof(queue_ordinal) = 'integer' AND queue_ordinal > 0)
  ),
  origin_actor_id TEXT COLLATE BINARY NOT NULL,
  origin_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  origin_trace_id TEXT COLLATE BINARY NOT NULL,
  delivery_state TEXT COLLATE BINARY NOT NULL CHECK (
    delivery_state IN ('ACCEPTED', 'CONSUMED', 'UNDELIVERED')
  ),
  accepted_at_ms INTEGER NOT NULL CHECK (
    typeof(accepted_at_ms) = 'integer' AND accepted_at_ms >= 0
  ),
  PRIMARY KEY (
    org_id, agent_id, session_id,
    source_application_id, source_installation_id,
    source_conversation_id, source_event_id
  ),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, accepted_owner_mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (origin_actor_assertion_id)
    REFERENCES platform_actor_assertions(assertion_id),
  CHECK (
    (event_kind = 'INGRESS' AND queue_ordinal IS NULL)
    OR (event_kind = 'STEERING' AND queue_ordinal IS NOT NULL)
  )
) STRICT, WITHOUT ROWID`);

const INDEXES = Object.freeze([
  object("index", "platform_interaction_events_one_ingress_per_owner", `CREATE UNIQUE INDEX platform_interaction_events_one_ingress_per_owner
ON platform_interaction_events(org_id, agent_id, session_id, accepted_owner_mutation_id)
WHERE event_kind = 'INGRESS'`),
  object("index", "platform_interaction_events_steering_queue", `CREATE UNIQUE INDEX platform_interaction_events_steering_queue
ON platform_interaction_events(org_id, agent_id, session_id, accepted_owner_mutation_id, queue_ordinal)
WHERE event_kind = 'STEERING'`),
]);

const GUARDS = Object.freeze([
  object("trigger", "platform_interaction_events_birth_exact", `CREATE TRIGGER platform_interaction_events_birth_exact
BEFORE INSERT ON platform_interaction_events
WHEN NEW.delivery_state COLLATE BINARY IS NOT 'ACCEPTED'
  OR NEW.accepted_at_ms IS NOT ${NOW}
  OR NOT EXISTS (
    SELECT 1 FROM platform_actor_assertions AS assertion
    WHERE assertion.assertion_id COLLATE BINARY IS NEW.origin_actor_assertion_id COLLATE BINARY
      AND assertion.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND assertion.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND assertion.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND assertion.actor_id COLLATE BINARY IS NEW.origin_actor_id COLLATE BINARY
      AND assertion.trace_id COLLATE BINARY IS NEW.origin_trace_id COLLATE BINARY
      AND assertion.action = 'SESSION_MESSAGE'
  )
  OR NOT EXISTS (
    SELECT 1 FROM mutations AS mutation
    WHERE mutation.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND mutation.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND mutation.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND mutation.turn_id COLLATE BINARY IS NEW.accepted_owner_mutation_id COLLATE BINARY
      AND mutation.kind = 'TURN' AND mutation.purpose = 'INTERACTION_TURN'
      AND (
        NEW.event_kind = 'STEERING'
        OR (
          mutation.actor_assertion_id COLLATE BINARY IS NEW.origin_actor_assertion_id COLLATE BINARY
          AND mutation.trace_id COLLATE BINARY IS NEW.origin_trace_id COLLATE BINARY
          AND
          mutation.ingress_source_application_id COLLATE BINARY IS NEW.source_application_id COLLATE BINARY
          AND mutation.ingress_source_installation_id COLLATE BINARY IS NEW.source_installation_id COLLATE BINARY
          AND mutation.ingress_source_conversation_id COLLATE BINARY IS NEW.source_conversation_id COLLATE BINARY
          AND mutation.ingress_source_event_id COLLATE BINARY IS NEW.source_event_id COLLATE BINARY
          AND mutation.ingress_digest IS NEW.canonical_request_digest
        )
      )
  )
  OR (
    NEW.event_kind = 'STEERING'
    AND NEW.queue_ordinal IS NOT COALESCE((
      SELECT max(existing.queue_ordinal) + 1
      FROM platform_interaction_events AS existing
      WHERE existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
        AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
        AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
        AND existing.accepted_owner_mutation_id COLLATE BINARY IS NEW.accepted_owner_mutation_id COLLATE BINARY
        AND existing.event_kind = 'STEERING'
    ), 1)
  )
BEGIN SELECT RAISE(ABORT, 'interaction-event birth is not exact'); END`),
  object("trigger", "platform_interaction_events_no_replace", `CREATE TRIGGER platform_interaction_events_no_replace
BEFORE INSERT ON platform_interaction_events
WHEN EXISTS (
  SELECT 1 FROM platform_interaction_events AS existing
  WHERE (
    existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND existing.source_application_id COLLATE BINARY IS NEW.source_application_id COLLATE BINARY
    AND existing.source_installation_id COLLATE BINARY IS NEW.source_installation_id COLLATE BINARY
    AND existing.source_conversation_id COLLATE BINARY IS NEW.source_conversation_id COLLATE BINARY
    AND existing.source_event_id COLLATE BINARY IS NEW.source_event_id COLLATE BINARY
  ) OR (
    NEW.event_kind = 'INGRESS' AND existing.event_kind = 'INGRESS'
    AND existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND existing.accepted_owner_mutation_id COLLATE BINARY IS NEW.accepted_owner_mutation_id COLLATE BINARY
  ) OR (
    NEW.event_kind = 'STEERING' AND existing.event_kind = 'STEERING'
    AND existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND existing.accepted_owner_mutation_id COLLATE BINARY IS NEW.accepted_owner_mutation_id COLLATE BINARY
    AND existing.queue_ordinal IS NEW.queue_ordinal
  )
)
BEGIN SELECT RAISE(ABORT, 'interaction-event occupied identity cannot be replaced'); END`),
  object("trigger", "platform_interaction_events_immutable", `CREATE TRIGGER platform_interaction_events_immutable
BEFORE UPDATE ON platform_interaction_events
WHEN NOT (
  OLD.delivery_state = 'ACCEPTED'
  AND NEW.delivery_state IN ('CONSUMED', 'UNDELIVERED')
  AND (OLD.event_kind = 'STEERING' OR NEW.delivery_state = 'CONSUMED')
  AND NEW.org_id COLLATE BINARY IS OLD.org_id COLLATE BINARY
  AND NEW.agent_id COLLATE BINARY IS OLD.agent_id COLLATE BINARY
  AND NEW.session_id COLLATE BINARY IS OLD.session_id COLLATE BINARY
  AND NEW.source_application_id COLLATE BINARY IS OLD.source_application_id COLLATE BINARY
  AND NEW.source_installation_id COLLATE BINARY IS OLD.source_installation_id COLLATE BINARY
  AND NEW.source_conversation_id COLLATE BINARY IS OLD.source_conversation_id COLLATE BINARY
  AND NEW.source_event_id COLLATE BINARY IS OLD.source_event_id COLLATE BINARY
  AND NEW.event_kind COLLATE BINARY IS OLD.event_kind COLLATE BINARY
  AND NEW.canonical_request_bytes IS OLD.canonical_request_bytes
  AND NEW.canonical_request_digest IS OLD.canonical_request_digest
  AND NEW.accepted_owner_mutation_id COLLATE BINARY IS OLD.accepted_owner_mutation_id COLLATE BINARY
  AND NEW.queue_ordinal IS OLD.queue_ordinal
  AND NEW.origin_actor_id COLLATE BINARY IS OLD.origin_actor_id COLLATE BINARY
  AND NEW.origin_actor_assertion_id COLLATE BINARY IS OLD.origin_actor_assertion_id COLLATE BINARY
  AND NEW.origin_trace_id COLLATE BINARY IS OLD.origin_trace_id COLLATE BINARY
  AND NEW.accepted_at_ms IS OLD.accepted_at_ms
)
BEGIN SELECT RAISE(ABORT, 'interaction-event transition or immutable bytes changed'); END`),
  object("trigger", "platform_interaction_events_retained", `CREATE TRIGGER platform_interaction_events_retained
BEFORE DELETE ON platform_interaction_events
BEGIN SELECT RAISE(ABORT, 'interaction event is retained'); END`),
]);

export const SESSION_INTERACTION_EVENT_V12_SCHEMA_OBJECTS: readonly SessionInteractionEventSchemaObjectV12[] =
  Object.freeze([TABLE, ...INDEXES, ...GUARDS]);

export const SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-interaction-event-v12",
  install(sql: PublicationMutationSql): void {
    for (const schemaObject of SESSION_INTERACTION_EVENT_V12_SCHEMA_OBJECTS) sql.execute(schemaObject.sql);
  },
});
