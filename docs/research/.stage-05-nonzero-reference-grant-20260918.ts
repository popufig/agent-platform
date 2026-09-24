// GENERATED exact frozen asset grant setup; not a production identity provider.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';
type RegistryAdminPolicyV12MainlineTestContext = any;
const utf8 = (s: string) => new TextEncoder().encode(s);
const sha256 = (b: Uint8Array) => new Uint8Array(createHash('sha256').update(b).digest());
const bigintStatement = (db: DatabaseSync, sql: string) => {const s=db.prepare(sql);s.setReadBigInts(true);return s;};
export function seedAssetPublishGrant(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
  agentId: string,
): void {
  const operationId = "rwo_ZZZZZZZZZZZZZZZZZZZZZZ";
  const assertionId = "asn_ZZZZZZZZZZZZZZZZZZZZZZ";
  const auditEventId = "aud_ZZZZZZZZZZZZZZZZZZZZZZ";
  const traceId = "trc_ZZZZZZZZZZZZZZZZZZZZZZ";
  const requestBytes = utf8("asset-test-seeded-agent-grant-v1");
  const requestDigest = sha256(requestBytes);
  const time = bigintStatement(
    database,
    `SELECT
       CAST(unixepoch('subsec') * 1000 AS INTEGER) AS issued_at_ms,
       expires_at_ms
     FROM main.web_auth_sessions
     WHERE org_id COLLATE BINARY = ? COLLATE BINARY
       AND application_id COLLATE BINARY = ? COLLATE BINARY
       AND installation_id COLLATE BINARY = ? COLLATE BINARY
       AND auth_session_id COLLATE BINARY = ? COLLATE BINARY`,
  ).get(
    context.orgId,
    context.applicationId,
    context.installationId,
    context.authSessionId,
  );
  assert.equal(typeof time?.issued_at_ms, "bigint");
  assert.equal(typeof time?.expires_at_ms, "bigint");
  const issuedAtMs = time!.issued_at_ms as bigint;
  const expiresAtMs = time!.expires_at_ms as bigint;

  database.exec("BEGIN IMMEDIATE");
  try {
    const operation = bigintStatement(
      database,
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
         ?, ?, ?, ?, ?, ?, ?, ?,
         CAST(unixepoch('subsec') * 1000 AS INTEGER),
         ?, 'ASSET_PUBLISH', 'ACTOR', '', ?, 'ACTIVE', NULL, 1, ?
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
      issuedAtMs,
      expiresAtMs,
      agentId,
      context.actorId,
      operationId,
    );
    assert.equal(typeof operation?.committed_at_ms, "bigint");
    const committedAtMs = operation!.committed_at_ms as bigint;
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
      expiresAtMs,
      committedAtMs,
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
         NULL, NULL, NULL, ?, NULL, NULL, NULL, NULL, NULL, NULL, NULL,
         'ASSET_PUBLISH', 'ACTOR', '', ?, 'ACTIVE'
       )`,
    ).run(
      auditEventId,
      assertionId,
      operationId,
      context.orgId,
      context.actorId,
      context.servicePrincipalId,
      traceId,
      committedAtMs,
      agentId,
      context.actorId,
    );
    database.prepare(
      `INSERT INTO main.platform_agent_admin_action_grants(
         org_id, agent_id, action, subject_kind, subject_issuer, subject_id, current_revision
       ) VALUES (?, ?, 'ASSET_PUBLISH', 'ACTOR', '', ?, 1)`,
    ).run(context.orgId, agentId, context.actorId);
    database.prepare(
      `INSERT INTO main.platform_agent_admin_action_grant_revisions(
         org_id, agent_id, action, subject_kind, subject_issuer, subject_id,
         revision, status, write_operation_id,
         changed_by_actor_id, changed_by_actor_assertion_id,
         changed_by_audit_event_id, change_trace_id, changed_at_ms
       ) VALUES (
         ?, ?, 'ASSET_PUBLISH', 'ACTOR', '', ?,
         1, 'ACTIVE', ?, ?, ?, ?, ?, ?
       )`,
    ).run(
      context.orgId,
      agentId,
      context.actorId,
      operationId,
      context.actorId,
      assertionId,
      auditEventId,
      traceId,
      committedAtMs,
    );
    database.exec("COMMIT");
  } catch (error) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw error;
  }
}
