/** Final-v12 retained tree-navigation Request and attempt-binding parents. */
import type {
  PublicationFragment,
  PublicationMutationSql,
} from "./control-plane-publication-kernel.ts";

export interface SessionTreeNavigationSchemaObjectV12 {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly table:
    | "platform_tree_navigation_requests"
    | "platform_tree_navigation_attempt_bindings";
  readonly sql: string;
}

function object(
  type: SessionTreeNavigationSchemaObjectV12["type"],
  name: string,
  table: SessionTreeNavigationSchemaObjectV12["table"],
  sql: string,
): SessionTreeNavigationSchemaObjectV12 {
  return Object.freeze({ type, name, table, sql });
}

const REQUEST = "platform_tree_navigation_requests";
const BINDING = "platform_tree_navigation_attempt_bindings";
const NOW = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const TABLES = Object.freeze([
  object("table", REQUEST, REQUEST, `CREATE TABLE platform_tree_navigation_requests (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  navigation_request_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof(navigation_request_id) = 'text'
    AND length(CAST(navigation_request_id AS BLOB)) = 26
    AND substr(navigation_request_id, 1, 4) = 'tnr_'
    AND substr(navigation_request_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'
  ),
  canonical_request_bytes BLOB NOT NULL CHECK (
    typeof(canonical_request_bytes) = 'blob'
    AND length(canonical_request_bytes) BETWEEN 1 AND 16760832
  ),
  canonical_request_digest BLOB NOT NULL CHECK (
    typeof(canonical_request_digest) = 'blob' AND length(canonical_request_digest) = 32
  ),
  requested_target_entry_id TEXT COLLATE BINARY,
  canonical_options_bytes BLOB NOT NULL CHECK (
    typeof(canonical_options_bytes) = 'blob' AND length(canonical_options_bytes) BETWEEN 2 AND 65536
  ),
  caller_summary_text TEXT COLLATE BINARY CHECK (
    caller_summary_text IS NULL OR (
      typeof(caller_summary_text) = 'text'
      AND length(CAST(caller_summary_text AS BLOB)) BETWEEN 1 AND 65536
      AND instr(caller_summary_text, char(0)) = 0
    )
  ),
  origin_actor_id TEXT COLLATE BINARY NOT NULL,
  origin_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  origin_trace_id TEXT COLLATE BINARY NOT NULL,
  base_transcript_version INTEGER NOT NULL CHECK (
    typeof(base_transcript_version) = 'integer' AND base_transcript_version >= 0
  ),
  base_physical_head_entry_id TEXT COLLATE BINARY,
  base_semantic_leaf_entry_id TEXT COLLATE BINARY,
  first_binding_ordinal INTEGER NOT NULL CHECK (first_binding_ordinal = 1),
  accepted_at_ms INTEGER NOT NULL CHECK (typeof(accepted_at_ms) = 'integer' AND accepted_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id, navigation_request_id),
  UNIQUE (navigation_request_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (origin_actor_assertion_id)
    REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (
    org_id, agent_id, session_id,
    base_transcript_version, base_physical_head_entry_id
  ) REFERENCES platform_session_transcript_versions(
    org_id, agent_id, session_id,
    transcript_version, committed_transcript_head
  ),
  FOREIGN KEY (org_id, agent_id, session_id, navigation_request_id, first_binding_ordinal)
    REFERENCES platform_tree_navigation_attempt_bindings(
      org_id, agent_id, session_id, navigation_request_id, attempt_ordinal
    ) DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID`),
  object("table", BINDING, BINDING, `CREATE TABLE platform_tree_navigation_attempt_bindings (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  navigation_request_id TEXT COLLATE BINARY NOT NULL,
  attempt_ordinal INTEGER NOT NULL CHECK (typeof(attempt_ordinal) = 'integer' AND attempt_ordinal > 0),
  admin_mutation_id TEXT COLLATE BINARY NOT NULL,
  actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  origin_trace_id TEXT COLLATE BINARY NOT NULL,
  bound_at_ms INTEGER NOT NULL CHECK (typeof(bound_at_ms) = 'integer' AND bound_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id, navigation_request_id, attempt_ordinal),
  UNIQUE (org_id, agent_id, session_id, navigation_request_id, admin_mutation_id),
  UNIQUE (org_id, agent_id, session_id, admin_mutation_id),
  FOREIGN KEY (org_id, agent_id, session_id, navigation_request_id)
    REFERENCES platform_tree_navigation_requests(org_id, agent_id, session_id, navigation_request_id),
  FOREIGN KEY (org_id, agent_id, session_id, admin_mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (actor_assertion_id)
    REFERENCES platform_actor_assertions(assertion_id)
) STRICT, WITHOUT ROWID`),
]);

function immutable(table: SessionTreeNavigationSchemaObjectV12["table"]): SessionTreeNavigationSchemaObjectV12 {
  return object("trigger", `${table}_immutable`, table,
    `CREATE TRIGGER ${table}_immutable BEFORE UPDATE ON ${table}
BEGIN SELECT RAISE(ABORT, '${table} is immutable'); END`);
}

function retained(table: SessionTreeNavigationSchemaObjectV12["table"]): SessionTreeNavigationSchemaObjectV12 {
  return object("trigger", `${table}_retained`, table,
    `CREATE TRIGGER ${table}_retained BEFORE DELETE ON ${table}
BEGIN SELECT RAISE(ABORT, '${table} is retained'); END`);
}

const GUARDS = Object.freeze([
  object("trigger", "platform_tree_navigation_requests_birth_exact", REQUEST,
    `CREATE TRIGGER platform_tree_navigation_requests_birth_exact
BEFORE INSERT ON platform_tree_navigation_requests
WHEN NEW.first_binding_ordinal IS NOT 1
  OR NEW.accepted_at_ms IS NOT ${NOW}
  OR NOT EXISTS (
    SELECT 1 FROM platform_actor_assertions AS assertion
    WHERE assertion.assertion_id COLLATE BINARY IS NEW.origin_actor_assertion_id COLLATE BINARY
      AND assertion.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND assertion.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND assertion.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND assertion.actor_id COLLATE BINARY IS NEW.origin_actor_id COLLATE BINARY
      AND assertion.trace_id COLLATE BINARY IS NEW.origin_trace_id COLLATE BINARY
      AND assertion.action = 'SESSION_TREE_NAVIGATION'
  )
BEGIN SELECT RAISE(ABORT, 'tree-navigation Request birth is not exact'); END`),
  object("trigger", "platform_tree_navigation_requests_no_replace", REQUEST,
    `CREATE TRIGGER platform_tree_navigation_requests_no_replace
BEFORE INSERT ON platform_tree_navigation_requests
WHEN EXISTS (
  SELECT 1 FROM platform_tree_navigation_requests AS existing
  WHERE existing.navigation_request_id COLLATE BINARY IS NEW.navigation_request_id COLLATE BINARY
     OR (existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
       AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
       AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
       AND existing.navigation_request_id COLLATE BINARY IS NEW.navigation_request_id COLLATE BINARY)
)
BEGIN SELECT RAISE(ABORT, 'tree-navigation Request occupied identity cannot be replaced'); END`),
  immutable(REQUEST), retained(REQUEST),
  object("trigger", "platform_tree_navigation_attempt_bindings_birth_exact", BINDING,
    `CREATE TRIGGER platform_tree_navigation_attempt_bindings_birth_exact
BEFORE INSERT ON platform_tree_navigation_attempt_bindings
WHEN NEW.bound_at_ms IS NOT ${NOW}
  OR NEW.attempt_ordinal IS NOT COALESCE((
    SELECT max(existing.attempt_ordinal) + 1
    FROM platform_tree_navigation_attempt_bindings AS existing
    WHERE existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND existing.navigation_request_id COLLATE BINARY IS NEW.navigation_request_id COLLATE BINARY
  ), 1)
  OR NOT EXISTS (
    SELECT 1 FROM platform_tree_navigation_requests AS request
    WHERE request.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND request.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND request.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND request.navigation_request_id COLLATE BINARY IS NEW.navigation_request_id COLLATE BINARY
      AND request.origin_actor_id COLLATE BINARY IS (
        SELECT assertion.actor_id FROM platform_actor_assertions AS assertion
        WHERE assertion.assertion_id COLLATE BINARY IS NEW.actor_assertion_id COLLATE BINARY
          AND assertion.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
          AND assertion.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
          AND assertion.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
          AND assertion.trace_id COLLATE BINARY IS NEW.origin_trace_id COLLATE BINARY
          AND assertion.action = 'SESSION_TREE_NAVIGATION'
      )
  )
BEGIN SELECT RAISE(ABORT, 'tree-navigation attempt binding is not exact'); END`),
  object("trigger", "platform_tree_navigation_attempt_bindings_no_replace", BINDING,
    `CREATE TRIGGER platform_tree_navigation_attempt_bindings_no_replace
BEFORE INSERT ON platform_tree_navigation_attempt_bindings
WHEN EXISTS (
  SELECT 1 FROM platform_tree_navigation_attempt_bindings AS existing
  WHERE (existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND (
      (existing.navigation_request_id COLLATE BINARY IS NEW.navigation_request_id COLLATE BINARY
        AND existing.attempt_ordinal IS NEW.attempt_ordinal)
      OR (existing.navigation_request_id COLLATE BINARY IS NEW.navigation_request_id COLLATE BINARY
        AND existing.admin_mutation_id COLLATE BINARY IS NEW.admin_mutation_id COLLATE BINARY)
      OR existing.admin_mutation_id COLLATE BINARY IS NEW.admin_mutation_id COLLATE BINARY
    ))
)
BEGIN SELECT RAISE(ABORT, 'tree-navigation binding occupied identity cannot be replaced'); END`),
  immutable(BINDING), retained(BINDING),
]);

export const SESSION_TREE_NAVIGATION_V12_SCHEMA_OBJECTS: readonly SessionTreeNavigationSchemaObjectV12[] =
  Object.freeze([...TABLES, ...GUARDS]);

export const SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-tree-navigation-v12",
  install(sql: PublicationMutationSql): void {
    for (const schemaObject of SESSION_TREE_NAVIGATION_V12_SCHEMA_OBJECTS) sql.execute(schemaObject.sql);
  },
});
