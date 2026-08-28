import { createHash, createHmac, hkdfSync, timingSafeEqual } from "node:crypto";
import BetterSqlite3 from "better-sqlite3";

import {
  RegistryWriterErrorV12,
  inspectCanonicalRegistryRequestV12,
  type RegistryAdminPolicyLocalReopenPortV12,
} from "./registry-admin-policy-v12.ts";
import {
  assertRegistryAdminPolicyV12Schema,
} from "./registry-admin-policy-v12-schema.ts";
import {
  assertRegistryOperationsCrossGuardsV12Schema,
} from "./registry-operations-cross-guards-v12-schema.ts";

export interface RegistryAdminPolicyLocalReopenSqliteFactoryInputV12 {
  readonly openFreshExistingOnlyConnection: () => unknown;
  readonly registryRequestRoot: Uint8Array;
}

type SqlBinding = null | string | bigint | Uint8Array;
type SqlRow = Readonly<Record<string, unknown>>;

const TEXT_ENCODER = new TextEncoder();
const TEXT_DECODER = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
const SEEN_REOPEN_CONNECTIONS = new WeakSet<BetterSqlite3.Database>();
const PROFILE_SCAN_SQL = `SELECT
  CAST(p.org_id AS BLOB) AS org_id_bytes,
  CAST(p.application_id AS BLOB) AS application_id_bytes,
  CAST(p.installation_id AS BLOB) AS installation_id_bytes,
  p.registry_request_key_verifier AS verifier
FROM main.web_registry_request_key_profiles AS p
ORDER BY
  p.org_id COLLATE BINARY ASC,
  p.application_id COLLATE BINARY ASC,
  p.installation_id COLLATE BINARY ASC`;

const HISTORY_VIOLATIONS_SQL = `WITH
org_ranked AS (
  SELECT r.*,
    lag(r.revision) OVER (
      PARTITION BY r.org_id, r.action, r.subject_kind, r.subject_issuer, r.subject_id
      ORDER BY r.revision
    ) AS previous_revision,
    lag(r.status) OVER (
      PARTITION BY r.org_id, r.action, r.subject_kind, r.subject_issuer, r.subject_id
      ORDER BY r.revision
    ) AS previous_status
  FROM main.platform_org_admin_action_grant_revisions AS r
),
agent_ranked AS (
  SELECT r.*,
    lag(r.revision) OVER (
      PARTITION BY r.org_id, r.agent_id, r.action, r.subject_kind, r.subject_issuer, r.subject_id
      ORDER BY r.revision
    ) AS previous_revision,
    lag(r.status) OVER (
      PARTITION BY r.org_id, r.agent_id, r.action, r.subject_kind, r.subject_issuer, r.subject_id
      ORDER BY r.revision
    ) AS previous_status
  FROM main.platform_agent_admin_action_grant_revisions AS r
),
conversation_ranked AS (
  SELECT r.*,
    lag(r.revision) OVER (
      PARTITION BY r.org_id, r.application_id, r.installation_id, r.conversation_id
      ORDER BY r.revision
    ) AS previous_revision,
    lag(r.status) OVER (
      PARTITION BY r.org_id, r.application_id, r.installation_id, r.conversation_id
      ORDER BY r.revision
    ) AS previous_status
  FROM main.web_conversation_revisions AS r
),
conversation_agent_ranked AS (
  SELECT r.*,
    lag(r.revision) OVER (
      PARTITION BY r.org_id, r.application_id, r.installation_id, r.conversation_id, r.agent_id
      ORDER BY r.revision
    ) AS previous_revision,
    lag(r.status) OVER (
      PARTITION BY r.org_id, r.application_id, r.installation_id, r.conversation_id, r.agent_id
      ORDER BY r.revision
    ) AS previous_status
  FROM main.web_conversation_agent_revisions AS r
),
interaction_ranked AS (
  SELECT r.*,
    lag(r.revision) OVER (
      PARTITION BY r.org_id, r.application_id, r.installation_id, r.conversation_id,
                   r.agent_id, r.action, r.subject_kind, r.subject_issuer, r.subject_id
      ORDER BY r.revision
    ) AS previous_revision,
    lag(r.status) OVER (
      PARTITION BY r.org_id, r.application_id, r.installation_id, r.conversation_id,
                   r.agent_id, r.action, r.subject_kind, r.subject_issuer, r.subject_id
      ORDER BY r.revision
    ) AS previous_status
  FROM main.web_interaction_action_grant_revisions AS r
),
violations AS (
  SELECT 1 AS violation FROM org_ranked
   WHERE (previous_revision IS NULL AND (revision <> 1 OR status <> 'ACTIVE'))
      OR (previous_revision IS NOT NULL AND
          (revision <> previous_revision + 1 OR status = previous_status))
  UNION ALL
  SELECT 1 FROM agent_ranked
   WHERE (previous_revision IS NULL AND (revision <> 1 OR status <> 'ACTIVE'))
      OR (previous_revision IS NOT NULL AND
          (revision <> previous_revision + 1 OR status = previous_status))
  UNION ALL
  SELECT 1 FROM conversation_ranked
   WHERE (previous_revision IS NULL AND (revision <> 1 OR status <> 'ACTIVE'))
      OR (previous_revision IS NOT NULL AND
          (revision <> previous_revision + 1 OR status = previous_status))
  UNION ALL
  SELECT 1 FROM conversation_agent_ranked
   WHERE (previous_revision IS NULL AND (revision <> 1 OR status <> 'ACTIVE'))
      OR (previous_revision IS NOT NULL AND
          (revision <> previous_revision + 1 OR status = previous_status))
  UNION ALL
  SELECT 1 FROM interaction_ranked
   WHERE (previous_revision IS NULL AND (revision <> 1 OR status <> 'ACTIVE'))
      OR (previous_revision IS NOT NULL AND
          (revision <> previous_revision + 1 OR status = previous_status))
  UNION ALL
  SELECT 1
    FROM main.platform_org_admin_action_grants AS s
   WHERE s.current_revision <> (
     SELECT max(r.revision)
       FROM main.platform_org_admin_action_grant_revisions AS r
      WHERE r.org_id = s.org_id
        AND r.action = s.action
        AND r.subject_kind = s.subject_kind
        AND r.subject_issuer = s.subject_issuer
        AND r.subject_id = s.subject_id
   )
  UNION ALL
  SELECT 1
    FROM main.platform_agent_admin_action_grants AS s
   WHERE s.current_revision <> (
     SELECT max(r.revision)
       FROM main.platform_agent_admin_action_grant_revisions AS r
      WHERE r.org_id = s.org_id
        AND r.agent_id = s.agent_id
        AND r.action = s.action
        AND r.subject_kind = s.subject_kind
        AND r.subject_issuer = s.subject_issuer
        AND r.subject_id = s.subject_id
   )
  UNION ALL
  SELECT 1
    FROM main.web_conversations AS s
   WHERE s.current_revision <> (
     SELECT max(r.revision)
       FROM main.web_conversation_revisions AS r
      WHERE r.org_id = s.org_id
        AND r.application_id = s.application_id
        AND r.installation_id = s.installation_id
        AND r.conversation_id = s.conversation_id
   )
  UNION ALL
  SELECT 1
    FROM main.web_conversation_agents AS s
   WHERE s.current_revision <> (
     SELECT max(r.revision)
       FROM main.web_conversation_agent_revisions AS r
      WHERE r.org_id = s.org_id
        AND r.application_id = s.application_id
        AND r.installation_id = s.installation_id
        AND r.conversation_id = s.conversation_id
        AND r.agent_id = s.agent_id
   )
  UNION ALL
  SELECT 1
    FROM main.web_interaction_action_grants AS s
   WHERE s.current_revision <> (
     SELECT max(r.revision)
       FROM main.web_interaction_action_grant_revisions AS r
      WHERE r.org_id = s.org_id
        AND r.application_id = s.application_id
        AND r.installation_id = s.installation_id
        AND r.conversation_id = s.conversation_id
        AND r.agent_id = s.agent_id
        AND r.action = s.action
        AND r.subject_kind = s.subject_kind
        AND r.subject_issuer = s.subject_issuer
        AND r.subject_id = s.subject_id
   )
)
SELECT count(*) AS violation_count FROM violations`;

const ACTOR_FACT_VIOLATIONS_SQL = `SELECT count(*) AS violation_count
FROM main.web_registry_write_operations AS o
LEFT JOIN main.platform_actor_assertions AS a
  ON a.assertion_id = o.assertion_id
LEFT JOIN main.platform_actor_audit_events AS e
  ON e.audit_event_id = o.audit_event_id
WHERE a.assertion_id IS NULL
   OR e.audit_event_id IS NULL
   OR a.write_operation_id IS NOT o.operation_id
   OR a.org_id IS NOT o.org_id
   OR a.auth_session_id IS NOT o.auth_session_id
   OR a.actor_id IS NOT o.actor_id
   OR a.action IS NOT o.authorizing_action
   OR a.authorizing_action IS NOT o.authorizing_action
   OR a.trace_id IS NOT o.trace_id
   OR a.expires_at_ms IS NOT o.expires_at_ms
   OR a.created_at_ms IS NOT o.committed_at_ms
   OR e.actor_assertion_id IS NOT o.assertion_id
   OR e.write_operation_id IS NOT o.operation_id
   OR e.org_id IS NOT o.org_id
   OR e.actor_id IS NOT o.actor_id
   OR e.executor_service_principal_id IS NOT o.executor_service_principal_id
   OR e.trace_id IS NOT o.trace_id
   OR e.created_at_ms IS NOT o.committed_at_ms
   OR e.audit_action IS NOT CASE o.fact_kind
        WHEN 'AGENT' THEN 'AGENT_CREATED'
        WHEN 'ORG_GRANT_REVISION' THEN 'ORG_ADMIN_GRANT_CHANGED'
        WHEN 'AGENT_GRANT_REVISION' THEN 'AGENT_ADMIN_GRANT_CHANGED'
        WHEN 'CONFIGURATION' THEN 'CONFIG_PUBLISHED'
        WHEN 'ASSET' THEN 'ASSET_PUBLISHED'
        WHEN 'CONVERSATION_REVISION' THEN 'CONVERSATION_CHANGED'
        WHEN 'CONVERSATION_AGENT_REVISION' THEN 'CONVERSATION_AGENT_CHANGED'
        WHEN 'INTERACTION_GRANT_REVISION' THEN 'INTERACTION_GRANT_CHANGED'
        WHEN 'SESSION_BINDING' THEN 'SESSION_CREATED'
      END
   OR e.application_id IS NOT CASE
        WHEN o.fact_kind IN ('CONVERSATION_REVISION','CONVERSATION_AGENT_REVISION',
                             'INTERACTION_GRANT_REVISION','SESSION_BINDING')
          THEN o.application_id ELSE NULL END
   OR e.installation_id IS NOT CASE
        WHEN o.fact_kind IN ('CONVERSATION_REVISION','CONVERSATION_AGENT_REVISION',
                             'INTERACTION_GRANT_REVISION','SESSION_BINDING')
          THEN o.installation_id ELSE NULL END
   OR e.conversation_id IS NOT o.conversation_id
   OR e.agent_id IS NOT o.agent_id
   OR e.session_id IS NOT o.session_id
   OR e.fact_revision IS NOT CASE
        WHEN o.fact_kind IN ('ORG_GRANT_REVISION','AGENT_GRANT_REVISION',
                             'CONVERSATION_REVISION','CONVERSATION_AGENT_REVISION',
                             'INTERACTION_GRANT_REVISION')
          THEN o.resulting_revision ELSE NULL END
   OR e.config_version IS NOT CASE
        WHEN o.fact_kind IN ('CONFIGURATION','SESSION_BINDING')
          THEN o.config_version ELSE NULL END
   OR e.configuration_digest IS NOT CASE
        WHEN o.fact_kind IN ('CONFIGURATION','SESSION_BINDING')
          THEN o.configuration_digest ELSE NULL END
   OR e.resolved_bundle_digest IS NOT CASE
        WHEN o.fact_kind IN ('CONFIGURATION','SESSION_BINDING')
          THEN o.resolved_bundle_digest ELSE NULL END
   OR e.asset_version_id IS NOT o.asset_version_id
   OR e.asset_kind IS NOT o.asset_kind
   OR e.asset_digest IS NOT o.asset_digest
   OR e.policy_action IS NOT CASE
        WHEN o.fact_kind IN ('ORG_GRANT_REVISION','AGENT_GRANT_REVISION')
          THEN o.target_admin_action
        WHEN o.fact_kind = 'INTERACTION_GRANT_REVISION'
          THEN o.target_interaction_action
        ELSE NULL END
   OR e.subject_kind IS NOT o.subject_kind
   OR e.subject_issuer IS NOT o.subject_issuer
   OR e.subject_id IS NOT o.subject_id
   OR e.resulting_status IS NOT o.desired_status`;

const FACT_REVERSE_VIOLATIONS_SQL = `WITH violations AS (
  SELECT 1 AS violation
    FROM main.web_registry_write_operations AS o
   WHERE CASE o.fact_kind
    WHEN 'AGENT' THEN NOT EXISTS (
      SELECT 1 FROM main.platform_agents AS f
       WHERE f.org_id = o.org_id
         AND f.agent_id = o.agent_id
         AND f.created_by_actor_id = o.actor_id
         AND f.created_by_actor_assertion_id = o.assertion_id
         AND f.created_by_write_operation_id = o.operation_id
         AND f.created_trace_id = o.trace_id
         AND f.created_at_ms = o.committed_at_ms
    )
    WHEN 'ORG_GRANT_REVISION' THEN NOT EXISTS (
      SELECT 1 FROM main.platform_org_admin_action_grant_revisions AS f
       WHERE f.org_id = o.org_id
         AND f.action = o.target_admin_action
         AND f.subject_kind = o.subject_kind
         AND f.subject_issuer = o.subject_issuer
         AND f.subject_id = o.subject_id
         AND f.revision = o.resulting_revision
         AND f.status = o.desired_status
         AND f.write_operation_id = o.operation_id
         AND f.changed_by_actor_id = o.actor_id
         AND f.changed_by_actor_assertion_id = o.assertion_id
         AND f.changed_by_audit_event_id = o.audit_event_id
         AND f.change_trace_id = o.trace_id
         AND f.changed_at_ms = o.committed_at_ms
    )
    WHEN 'AGENT_GRANT_REVISION' THEN NOT EXISTS (
      SELECT 1 FROM main.platform_agent_admin_action_grant_revisions AS f
       WHERE f.org_id = o.org_id
         AND f.agent_id = o.agent_id
         AND f.action = o.target_admin_action
         AND f.subject_kind = o.subject_kind
         AND f.subject_issuer = o.subject_issuer
         AND f.subject_id = o.subject_id
         AND f.revision = o.resulting_revision
         AND f.status = o.desired_status
         AND f.write_operation_id = o.operation_id
         AND f.changed_by_actor_id = o.actor_id
         AND f.changed_by_actor_assertion_id = o.assertion_id
         AND f.changed_by_audit_event_id = o.audit_event_id
         AND f.change_trace_id = o.trace_id
         AND f.changed_at_ms = o.committed_at_ms
    )
    WHEN 'CONFIGURATION' THEN NOT EXISTS (
      SELECT 1 FROM main.platform_agent_config_versions AS f
       WHERE f.org_id = o.org_id
         AND f.agent_id = o.agent_id
         AND f.config_version = o.config_version
         AND f.configuration_digest = o.configuration_digest
         AND f.resolved_bundle_digest = o.resolved_bundle_digest
         AND f.created_by_actor_id = o.actor_id
         AND f.created_by_actor_assertion_id = o.assertion_id
         AND f.created_trace_id = o.trace_id
         AND f.created_at_ms = o.committed_at_ms
    )
    WHEN 'ASSET' THEN NOT EXISTS (
      SELECT 1 FROM main.platform_agent_asset_versions AS f
       WHERE f.org_id = o.org_id
         AND f.agent_id = o.agent_id
         AND f.asset_version_id = o.asset_version_id
         AND f.asset_kind = o.asset_kind
         AND f.asset_digest = o.asset_digest
         AND f.created_by_actor_id = o.actor_id
         AND f.created_by_actor_assertion_id = o.assertion_id
         AND f.created_by_service_principal_id = o.executor_service_principal_id
         AND f.created_trace_id = o.trace_id
         AND f.created_at_ms = o.committed_at_ms
    )
    WHEN 'CONVERSATION_REVISION' THEN NOT EXISTS (
      SELECT 1 FROM main.web_conversation_revisions AS f
       WHERE f.org_id = o.org_id
         AND f.application_id = o.application_id
         AND f.installation_id = o.installation_id
         AND f.conversation_id = o.conversation_id
         AND f.revision = o.resulting_revision
         AND f.status = o.desired_status
         AND f.write_operation_id = o.operation_id
         AND f.changed_by_actor_id = o.actor_id
         AND f.changed_by_actor_assertion_id = o.assertion_id
         AND f.changed_by_audit_event_id = o.audit_event_id
         AND f.change_trace_id = o.trace_id
         AND f.changed_at_ms = o.committed_at_ms
    )
    WHEN 'CONVERSATION_AGENT_REVISION' THEN NOT EXISTS (
      SELECT 1 FROM main.web_conversation_agent_revisions AS f
       WHERE f.org_id = o.org_id
         AND f.application_id = o.application_id
         AND f.installation_id = o.installation_id
         AND f.conversation_id = o.conversation_id
         AND f.agent_id = o.agent_id
         AND f.revision = o.resulting_revision
         AND f.status = o.desired_status
         AND f.write_operation_id = o.operation_id
         AND f.changed_by_actor_id = o.actor_id
         AND f.changed_by_actor_assertion_id = o.assertion_id
         AND f.changed_by_audit_event_id = o.audit_event_id
         AND f.change_trace_id = o.trace_id
         AND f.changed_at_ms = o.committed_at_ms
    )
    WHEN 'INTERACTION_GRANT_REVISION' THEN NOT EXISTS (
      SELECT 1 FROM main.web_interaction_action_grant_revisions AS f
       WHERE f.org_id = o.org_id
         AND f.application_id = o.application_id
         AND f.installation_id = o.installation_id
         AND f.conversation_id = o.conversation_id
         AND f.agent_id = o.agent_id
         AND f.action = o.target_interaction_action
         AND f.subject_kind = o.subject_kind
         AND f.subject_issuer = o.subject_issuer
         AND f.subject_id = o.subject_id
         AND f.revision = o.resulting_revision
         AND f.status = o.desired_status
         AND f.write_operation_id = o.operation_id
         AND f.changed_by_actor_id = o.actor_id
         AND f.changed_by_actor_assertion_id = o.assertion_id
         AND f.changed_by_audit_event_id = o.audit_event_id
         AND f.change_trace_id = o.trace_id
         AND f.changed_at_ms = o.committed_at_ms
    )
    WHEN 'SESSION_BINDING' THEN NOT EXISTS (
      SELECT 1
        FROM main.web_session_bindings AS b
        JOIN main.platform_sessions AS f
          ON f.org_id = b.org_id
         AND f.agent_id = b.agent_id
         AND f.session_id = b.session_id
       WHERE b.org_id = o.org_id
         AND b.application_id = o.application_id
         AND b.installation_id = o.installation_id
         AND b.conversation_id = o.conversation_id
         AND b.agent_id = o.agent_id
         AND b.session_id = o.session_id
         AND b.write_operation_id = o.operation_id
         AND f.created_config_version = o.config_version
         AND f.created_configuration_digest = o.configuration_digest
         AND f.created_resolved_bundle_digest = o.resolved_bundle_digest
         AND f.created_by_actor_id = o.actor_id
         AND f.created_by_actor_assertion_id = o.assertion_id
         AND f.created_trace_id = o.trace_id
         AND f.created_at_ms = o.committed_at_ms
    )
    ELSE 1
   END
  UNION ALL
  SELECT 1
    FROM main.platform_actor_assertions AS a
   WHERE a.write_operation_id IS NOT NULL
     AND NOT EXISTS (
       SELECT 1 FROM main.web_registry_write_operations AS o
        WHERE o.operation_id = a.write_operation_id
          AND o.assertion_id = a.assertion_id
     )
  UNION ALL
  SELECT 1
    FROM main.platform_actor_audit_events AS e
   WHERE NOT EXISTS (
     SELECT 1 FROM main.web_registry_write_operations AS o
      WHERE o.operation_id = e.write_operation_id
        AND o.audit_event_id = e.audit_event_id
        AND o.assertion_id = e.actor_assertion_id
   )
)
SELECT count(*) AS violation_count FROM violations`;

const OPERATION_DIGEST_SCAN_SQL = `SELECT
  CAST(o.operation_id AS BLOB) AS operation_id_bytes,
  CAST(o.authorizing_action AS BLOB) AS authorizing_action_bytes,
  CAST(o.fact_kind AS BLOB) AS fact_kind_bytes,
  o.canonical_request_bytes,
  o.canonical_request_digest,
  CAST(o.agent_id AS BLOB) AS agent_id_bytes,
  CAST(o.session_id AS BLOB) AS session_id_bytes,
  CAST(o.conversation_id AS BLOB) AS conversation_id_bytes,
  CAST(o.target_admin_action AS BLOB) AS target_admin_action_bytes,
  CAST(o.target_interaction_action AS BLOB) AS target_interaction_action_bytes,
  CAST(o.subject_kind AS BLOB) AS subject_kind_bytes,
  CAST(o.subject_issuer AS BLOB) AS subject_issuer_bytes,
  CAST(o.subject_id AS BLOB) AS subject_id_bytes,
  CAST(o.desired_status AS BLOB) AS desired_status_bytes,
  o.expected_revision,
  o.expected_agent_row_version,
  CAST(a.display_name AS BLOB) AS fact_agent_display_name_bytes,
  CAST(o.asset_kind AS BLOB) AS asset_kind_bytes,
  CAST(s.title AS BLOB) AS session_title_bytes
FROM main.web_registry_write_operations AS o
LEFT JOIN main.platform_agents AS a
  ON a.org_id = o.org_id
 AND a.agent_id = o.agent_id
LEFT JOIN main.platform_sessions AS s
  ON s.org_id = o.org_id
 AND s.agent_id = o.agent_id
 AND s.session_id = o.session_id
ORDER BY o.operation_id COLLATE BINARY ASC`;

function corrupt(message: string): never {
  throw new RegistryWriterErrorV12("CORRUPT_STORED_STATE", message);
}

function unavailable(message: string): never {
  throw new RegistryWriterErrorV12("UNAVAILABLE", message);
}

function exactFactoryInput(
  value: RegistryAdminPolicyLocalReopenSqliteFactoryInputV12,
): Readonly<{
  readonly openFreshExistingOnlyConnection: () => unknown;
  readonly registryRequestRoot: Uint8Array;
}> {
  if (typeof value !== "object" || value === null) {
    throw new TypeError("R-local reopen factory input must be an object");
  }
  const descriptors = Object.getOwnPropertyDescriptors(value);
  const keys = Reflect.ownKeys(descriptors);
  const expected = ["openFreshExistingOnlyConnection", "registryRequestRoot"] as const;
  if (
    keys.length !== expected.length ||
    keys.some((key, index) => key !== expected[index])
  ) {
    throw new TypeError("R-local reopen factory input has an invalid property set or order");
  }
  for (const key of expected) {
    const descriptor = descriptors[key];
    if (
      descriptor === undefined ||
      !("value" in descriptor) ||
      descriptor.enumerable !== true
    ) {
      throw new TypeError(`R-local reopen input.${key} must be an enumerable own data property`);
    }
  }
  const opener = descriptors.openFreshExistingOnlyConnection!.value;
  const rootValue = descriptors.registryRequestRoot!.value;
  if (typeof opener !== "function") {
    throw new TypeError("R-local reopen opener must be a synchronous function");
  }
  if (
    typeof rootValue !== "object" ||
    rootValue === null ||
    Object.getPrototypeOf(rootValue) !== Uint8Array.prototype ||
    rootValue.byteLength !== 32 ||
    rootValue.byteOffset < 0 ||
    Object.getPrototypeOf(rootValue.buffer) !== ArrayBuffer.prototype ||
    (rootValue.buffer as ArrayBuffer & { readonly resizable?: boolean }).resizable === true
  ) {
    throw new TypeError("R-local reopen root must be an exact 32-byte Uint8Array");
  }
  let root: Uint8Array;
  try {
    root = new Uint8Array(rootValue);
  } catch {
    throw new TypeError("R-local reopen root is detached");
  }
  return Object.freeze({
    openFreshExistingOnlyConnection: opener as () => unknown,
    registryRequestRoot: root,
  });
}

function adoptFreshConnection(value: unknown): BetterSqlite3.Database {
  if (
    typeof value !== "object" || value === null ||
    Object.getPrototypeOf(value) !== BetterSqlite3.prototype
  ) {
    unavailable("R-local reopen opener returned the wrong driver arm");
  }
  const database = value as BetterSqlite3.Database;
  if (SEEN_REOPEN_CONNECTIONS.has(database)) {
    unavailable("R-local reopen connection was reused");
  }
  SEEN_REOPEN_CONNECTIONS.add(database);
  return database;
}

function statement(
  database: BetterSqlite3.Database,
  sql: string,
): BetterSqlite3.Statement {
  const prepared = database.prepare(sql);
  prepared.safeIntegers(true);
  return prepared;
}

function configure(database: BetterSqlite3.Database): void {
  if (!database.open || database.inTransaction || !database.readonly) {
    unavailable("R-local reopen did not receive a fresh read-only Better connection");
  }
  database.exec(`PRAGMA foreign_keys = ON;
PRAGMA recursive_triggers = ON;
PRAGMA ignore_check_constraints = OFF;
PRAGMA defer_foreign_keys = OFF;
PRAGMA trusted_schema = OFF;
PRAGMA synchronous = FULL;
PRAGMA query_only = ON;`);
  const expected = [
    ["foreign_keys", 1n],
    ["recursive_triggers", 1n],
    ["ignore_check_constraints", 0n],
    ["defer_foreign_keys", 0n],
    ["trusted_schema", 0n],
    ["query_only", 1n],
    ["synchronous", 2n],
  ] as const;
  for (const [name, expectedValue] of expected) {
    const row = statement(database, `PRAGMA ${name}`).get() as SqlRow | undefined;
    if (row?.[name] !== expectedValue) unavailable(`R-local reopen rejected PRAGMA ${name}`);
  }
  const databases = statement(database, "PRAGMA database_list").all() as SqlRow[];
  if (databases.length !== 1 || databases[0]?.name !== "main") {
    unavailable("R-local reopen has an unexpected attached namespace");
  }
  const journal = statement(database, "PRAGMA journal_mode").get() as SqlRow | undefined;
  if (journal?.journal_mode !== "wal") {
    unavailable("R-local reopen rejected PRAGMA journal_mode");
  }
}

function u32(value: number): Uint8Array {
  const bytes = new Uint8Array(4);
  new DataView(bytes.buffer).setUint32(0, value, false);
  return bytes;
}

function frameText(value: string): Uint8Array {
  const bytes = TEXT_ENCODER.encode(value);
  const result = new Uint8Array(4 + bytes.byteLength);
  result.set(u32(bytes.byteLength), 0);
  result.set(bytes, 4);
  return result;
}

function verifierFor(
  verifierKey: Uint8Array,
  orgId: string,
  applicationId: string,
  installationId: string,
): Uint8Array {
  const mac = createHmac("sha256", verifierKey);
  mac.update(TEXT_ENCODER.encode("agent-platform/registry-request-root-key-verifier/v1\0"));
  mac.update(frameText(orgId));
  mac.update(frameText(applicationId));
  mac.update(frameText(installationId));
  return new Uint8Array(mac.digest());
}

function storedBytes(value: unknown, minimum: number, maximum: number, label: string): Uint8Array {
  if (!(value instanceof Uint8Array) || value.byteLength < minimum || value.byteLength > maximum) {
    corrupt(`${label} has an invalid BLOB representation`);
  }
  return new Uint8Array(value);
}

function storedText(value: unknown, minimum: number, maximum: number, label: string): string {
  const bytes = storedBytes(value, minimum, maximum, label);
  let text: string;
  try {
    text = TEXT_DECODER.decode(bytes);
  } catch {
    corrupt(`${label} is not well-formed UTF-8`);
  }
  if (TEXT_ENCODER.encode(text).byteLength !== bytes.byteLength || text.includes("\0")) {
    corrupt(`${label} is not canonical stored text`);
  }
  return text;
}

function nullableStoredText(
  value: unknown,
  minimum: number,
  maximum: number,
  label: string,
): string | null {
  return value === null ? null : storedText(value, minimum, maximum, label);
}

function storedNullablePositiveInteger(value: unknown, label: string): bigint | null {
  if (value === null) return null;
  if (typeof value !== "bigint" || value < 1n || value > 9_223_372_036_854_775_807n) {
    corrupt(`${label} is outside the stored positive-int64 domain`);
  }
  return value;
}

function assertCountZero(database: BetterSqlite3.Database, sql: string, label: string): void {
  const row = statement(database, sql).get() as SqlRow | undefined;
  if (row?.violation_count !== 0n) corrupt(`${label} is not exact`);
}

function assertSchema(database: BetterSqlite3.Database): void {
  const read = {
    queryOne<Row extends object>(sql: string, bindings: readonly SqlBinding[] = []): Row | undefined {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings: readonly SqlBinding[] = []): readonly Row[] {
      return database.prepare(sql).all(...bindings) as Row[];
    },
  };
  try {
    assertRegistryAdminPolicyV12Schema(read);
    assertRegistryOperationsCrossGuardsV12Schema(read);
  } catch {
    corrupt("R-local schema or cross-owner guards differ from the exact manifest");
  }
}

function assertIntegrity(database: BetterSqlite3.Database): void {
  const integrityRows = statement(database, "PRAGMA integrity_check").all() as SqlRow[];
  if (integrityRows.length !== 1 || integrityRows[0]?.integrity_check !== "ok") {
    corrupt("R-local SQLite integrity_check failed");
  }
  const foreignKeys = statement(database, "PRAGMA foreign_key_check").all();
  if (foreignKeys.length !== 0) corrupt("R-local foreign-key graph is not exact");
}

function assertProfiles(database: BetterSqlite3.Database, verifierKey: Uint8Array): void {
  const rows = statement(database, PROFILE_SCAN_SQL).all() as SqlRow[];
  let previous: string | null = null;
  for (const row of rows) {
    const orgId = storedText(row.org_id_bytes, 1, 1_024, "profile org id");
    const applicationId = storedText(
      row.application_id_bytes,
      1,
      1_024,
      "profile application id",
    );
    const installationId = storedText(
      row.installation_id_bytes,
      26,
      26,
      "profile installation id",
    );
    if (!/^ins_[A-Za-z0-9_-]{22}$/.test(installationId)) {
      corrupt("profile installation id is not canonical");
    }
    const key = `${orgId}\0${applicationId}\0${installationId}`;
    if (previous !== null && Buffer.compare(Buffer.from(previous), Buffer.from(key)) >= 0) {
      corrupt("request-key profiles are not in strict BINARY order");
    }
    previous = key;
    const storedVerifier = storedBytes(row.verifier, 32, 32, "profile verifier");
    const expected = verifierFor(verifierKey, orgId, applicationId, installationId);
    if (!timingSafeEqual(storedVerifier, expected)) {
      corrupt("request-key profile does not match the configured Registry root");
    }
  }
}

function assertOperationDigests(database: BetterSqlite3.Database): void {
  const rows = statement(database, OPERATION_DIGEST_SCAN_SQL).all() as SqlRow[];
  let previous: string | null = null;
  for (const row of rows) {
    const operationId = storedText(
      row.operation_id_bytes,
      26,
      26,
      "stored operation id",
    );
    if (!/^rwo_[A-Za-z0-9_-]{22}$/.test(operationId)) {
      corrupt("stored operation id is not canonical");
    }
    if (previous !== null && Buffer.compare(Buffer.from(previous), Buffer.from(operationId)) >= 0) {
      corrupt("stored operation stream is not in strict BINARY order");
    }
    previous = operationId;
    const request = storedBytes(row.canonical_request_bytes, 1, 67_108_864, "canonical request");
    const digest = storedBytes(row.canonical_request_digest, 32, 32, "canonical request digest");
    const expected = new Uint8Array(createHash("sha256").update(request).digest());
    if (!timingSafeEqual(digest, expected)) {
      corrupt("stored canonical request digest is not exact");
    }

    let routeTag: number;
    let values: readonly unknown[];
    try {
      const inspection = inspectCanonicalRegistryRequestV12(request);
      routeTag = inspection.routeTag;
      values = inspection.values;
    } catch (cause) {
      if (cause instanceof RegistryWriterErrorV12 || cause instanceof TypeError) {
        corrupt("stored canonical request bytes are not an exact Registry request");
      }
      throw cause;
    }

    const authorizingAction = storedText(
      row.authorizing_action_bytes,
      1,
      64,
      "operation authorizing action",
    );
    const factKind = storedText(row.fact_kind_bytes, 1, 64, "operation fact kind");
    const routeFacts = [
      ["AGENT_CREATE", "AGENT"],
      ["ORG_ADMIN_GRANT_MANAGE", "ORG_GRANT_REVISION"],
      ["AGENT_ADMIN_GRANT_MANAGE", "AGENT_GRANT_REVISION"],
      ["CONFIG_PUBLISH", "CONFIGURATION"],
      ["ASSET_PUBLISH", "ASSET"],
      ["ASSET_PUBLISH", "ASSET"],
      ["CONVERSATION_MANAGE", "CONVERSATION_REVISION"],
      ["CONVERSATION_MANAGE", "CONVERSATION_REVISION"],
      ["INTERACTION_POLICY_MANAGE", "CONVERSATION_AGENT_REVISION"],
      ["INTERACTION_POLICY_MANAGE", "INTERACTION_GRANT_REVISION"],
      ["SESSION_CREATE", "SESSION_BINDING"],
    ] as const;
    const expectedRouteFact = routeFacts[routeTag - 1];
    if (
      expectedRouteFact === undefined ||
      authorizingAction !== expectedRouteFact[0] ||
      factKind !== expectedRouteFact[1]
    ) {
      corrupt("stored request route does not match its operation action and fact kind");
    }

    const agentId = nullableStoredText(row.agent_id_bytes, 26, 26, "operation Agent id");
    const conversationId = nullableStoredText(
      row.conversation_id_bytes,
      26,
      26,
      "operation conversation id",
    );
    const targetAdminAction = nullableStoredText(
      row.target_admin_action_bytes,
      1,
      1_024,
      "operation target Admin action",
    );
    const targetInteractionAction = nullableStoredText(
      row.target_interaction_action_bytes,
      1,
      1_024,
      "operation target interaction action",
    );
    const subjectKind = nullableStoredText(
      row.subject_kind_bytes,
      1,
      16,
      "operation subject kind",
    );
    const subjectIssuer = nullableStoredText(
      row.subject_issuer_bytes,
      0,
      1_024,
      "operation subject issuer",
    );
    const subjectId = nullableStoredText(
      row.subject_id_bytes,
      1,
      1_024,
      "operation subject id",
    );
    const desiredStatus = nullableStoredText(
      row.desired_status_bytes,
      1,
      8,
      "operation desired status",
    );
    const expectedRevision = storedNullablePositiveInteger(
      row.expected_revision,
      "operation expected revision",
    );
    const expectedAgentRowVersion = storedNullablePositiveInteger(
      row.expected_agent_row_version,
      "operation expected Agent row version",
    );

    let requestMatchesOperation = false;
    switch (routeTag) {
      case 0x01:
        requestMatchesOperation = values[0] === nullableStoredText(
          row.fact_agent_display_name_bytes,
          1,
          256,
          "stored Agent display name",
        );
        break;
      case 0x02:
        requestMatchesOperation =
          values[0] === targetAdminAction && values[1] === subjectKind &&
          values[2] === subjectIssuer && values[3] === subjectId &&
          values[4] === desiredStatus && values[5] === expectedRevision;
        break;
      case 0x03:
        requestMatchesOperation =
          values[0] === agentId && values[1] === targetAdminAction &&
          values[2] === subjectKind && values[3] === subjectIssuer &&
          values[4] === subjectId && values[5] === desiredStatus &&
          values[6] === expectedRevision;
        break;
      case 0x04:
        requestMatchesOperation =
          values[0] === agentId && values[1] === expectedAgentRowVersion;
        break;
      case 0x05:
      case 0x06:
        requestMatchesOperation =
          values[0] === agentId &&
          nullableStoredText(row.asset_kind_bytes, 1, 32, "operation asset kind") ===
            (routeTag === 0x05 ? "TOOL_MANIFEST" : "SKILL");
        break;
      case 0x07:
        requestMatchesOperation = values.length === 0;
        break;
      case 0x08:
        requestMatchesOperation =
          values[0] === conversationId && values[1] === desiredStatus &&
          values[2] === expectedRevision;
        break;
      case 0x09:
        requestMatchesOperation =
          values[0] === conversationId && values[1] === agentId &&
          values[2] === desiredStatus && values[3] === expectedRevision;
        break;
      case 0x0a:
        requestMatchesOperation =
          values[0] === conversationId && values[1] === agentId &&
          values[2] === targetInteractionAction && values[3] === subjectKind &&
          values[4] === subjectIssuer && values[5] === subjectId &&
          values[6] === desiredStatus && values[7] === expectedRevision;
        break;
      case 0x0b:
        requestMatchesOperation =
          values[0] === conversationId && values[1] === agentId &&
          values[2] === nullableStoredText(
            row.session_title_bytes,
            1,
            512,
            "stored Session title",
          );
        break;
    }
    if (!requestMatchesOperation) {
      corrupt("stored canonical request does not match its operation fields");
    }
  }
}

function assertZeroLogicalWrites(database: BetterSqlite3.Database, before: bigint): void {
  const row = statement(database, "SELECT total_changes() AS total_changes").get() as SqlRow | undefined;
  if (row?.total_changes !== before) corrupt("R-local reopen performed a logical write");
}

/**
 * Creates the R-common exact-complete verifier. Each invocation owns one fresh,
 * existing-only, query-only snapshot and releases no database or row surface.
 */
export function createRegistryAdminPolicyLocalReopenSqliteV12(
  input: RegistryAdminPolicyLocalReopenSqliteFactoryInputV12,
): RegistryAdminPolicyLocalReopenPortV12 {
  const captured = exactFactoryInput(input);
  const salt = TEXT_ENCODER.encode("agent-platform/registry-request-key-schedule/v1");
  const info = TEXT_ENCODER.encode("agent-platform/registry-request-key-verifier-key/v1");
  const verifierKey = new Uint8Array(
    hkdfSync("sha256", captured.registryRequestRoot, salt, info, 32),
  );
  const brand = new WeakSet<object>();
  const reopen = Object.create(null) as RegistryAdminPolicyLocalReopenPortV12;
  Object.defineProperty(reopen, "assertAllRegistryAdminPolicyFactsExact", {
    enumerable: true,
    value: function assertAllRegistryAdminPolicyFactsExact(
      this: RegistryAdminPolicyLocalReopenPortV12,
    ): void {
      if (!brand.has(this as object)) {
        throw new TypeError("invalid R-local reopen receiver");
      }
      let database: BetterSqlite3.Database | undefined;
      let snapshotOpen = false;
      let primary: unknown;
      try {
        let opened: unknown;
        try {
          opened = Reflect.apply(
            captured.openFreshExistingOnlyConnection,
            undefined,
            [],
          );
        } catch {
          unavailable("R-local reopen connection could not be opened");
        }
        database = adoptFreshConnection(opened);
        configure(database);
        database.exec("BEGIN");
        snapshotOpen = true;
        const beforeRow = statement(
          database,
          "SELECT total_changes() AS total_changes",
        ).get() as SqlRow | undefined;
        if (typeof beforeRow?.total_changes !== "bigint") {
          unavailable("R-local total_changes representation is invalid");
        }
        const before = beforeRow.total_changes;
        assertSchema(database);
        assertIntegrity(database);
        assertProfiles(database, verifierKey);
        assertCountZero(database, HISTORY_VIOLATIONS_SQL, "R-local policy history");
        assertOperationDigests(database);
        assertCountZero(database, ACTOR_FACT_VIOLATIONS_SQL, "R-local O/A/E graph");
        assertCountZero(database, FACT_REVERSE_VIOLATIONS_SQL, "R-local fact reverse graph");
        assertZeroLogicalWrites(database, before);
      } catch (cause) {
        primary = cause;
      }

      const cleanupErrors: unknown[] = [];
      if (database !== undefined) {
        if (snapshotOpen) {
          try {
            database.exec("ROLLBACK");
            if (database.inTransaction) {
              throw new Error("R-local reopen rollback left a transaction open");
            }
          } catch (cause) {
            cleanupErrors.push(cause);
          }
        }
        try {
          database.close();
        } catch (cause) {
          cleanupErrors.push(cause);
        }
      }
      if (primary !== undefined) {
        if (cleanupErrors.length !== 0) {
          throw new AggregateError(
            [primary, ...cleanupErrors],
            "R-local reopen and cleanup both failed",
          );
        }
        throw primary;
      }
      if (cleanupErrors.length !== 0) {
        throw new AggregateError(cleanupErrors, "R-local reopen cleanup failed");
      }
    },
  });
  brand.add(reopen as object);
  return Object.freeze(reopen);
}
