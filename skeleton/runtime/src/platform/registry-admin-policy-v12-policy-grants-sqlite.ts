import { isAbsolute } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { StatementSync } from "node:sqlite";
import { types as utilTypes } from "node:util";

import type {
  RegistryAgentAdminGrantAdmissionV12,
  RegistryAgentAdminGrantCommittedFactV12,
  RegistryAgentAdminGrantOperationInsertV12,
  RegistryAuthenticatedRequestContextV12,
  RegistryOrgAdminGrantAdmissionV12,
  RegistryOrgAdminGrantCommittedFactV12,
  RegistryOrgAdminGrantOperationInsertV12,
  RegistryPolicyGrantConfiguredWriteRoleV12,
  RegistryPolicyGrantFreshClassifierRoleFactoryV12,
  RegistryPolicyGrantFreshClassifierRoleV12,
  RegistryPolicyGrantFreshDisclosureRoleFactoryV12,
  RegistryPolicyGrantFreshDisclosureRoleV12,
  RegistryPolicyGrantIdentifiersV12,
  RegistryPolicyGrantIdOccupancyV12,
  RegistrySetAgentAdminActionGrantInputV12,
  RegistrySetOrgAdminActionGrantInputV12,
  RegistryStoredAgentAdminGrantGraphV12,
  RegistryStoredOrgAdminGrantGraphV12,
} from "./registry-admin-policy-v12.ts";

const objectCreate = Object.create;
const objectDefineProperties = Object.defineProperties;
const objectFreeze = Object.freeze;
const objectGetOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
const objectGetPrototypeOf = Object.getPrototypeOf;
const objectPrototype = Object.prototype;
const reflectApply = Reflect.apply;
const reflectOwnKeys = Reflect.ownKeys;
const arrayPush = Array.prototype.push;
const setHas = Set.prototype.has;
const weakSetAdd = WeakSet.prototype.add;
const weakSetHas = WeakSet.prototype.has;
const stringIncludes = String.prototype.includes;
const regExpTest = RegExp.prototype.test;
const uint8ArraySet = Uint8Array.prototype.set;

const INT64_MAX = 9_223_372_036_854_775_807n;
const PLATFORM_ID = /^(?:rwo_|agt_|asn_|aud_|trc_|ins_|was_|act_)[A-Za-z0-9_-]{22}$/;
const ORG_TARGET_ACTIONS = new Set([
  "ADMIN_AGENT_LIST", "ADMIN_AGENT_READ", "AGENT_CREATE", "CONVERSATION_MANAGE",
  "ORG_ADMIN_GRANT_MANAGE", "AGENT_ADMIN_GRANT_MANAGE",
]);
const AGENT_TARGET_ACTIONS = new Set([
  "CONFIG_PUBLISH", "INTERACTION_POLICY_MANAGE", "ASSET_PUBLISH",
]);

function setContains(values: Set<string>, value: string): boolean {
  return reflectApply(setHas, values, [value]) as boolean;
}

const ORG_ADMIN_GRANT_ADMISSION_SQL = `WITH
  args AS MATERIALIZED (
    SELECT
      ? AS org_id, ? AS application_id, ? AS installation_id,
      ? AS auth_session_id, ? AS actor_id, ? AS provider_issuer,
      ? AS service_principal_id, ? AS target_action,
      ? AS target_subject_kind, ? AS target_subject_issuer, ? AS target_subject_id
  ),
  clock AS MATERIALIZED (
    SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms
  ),
  identity AS MATERIALIZED (
    SELECT
      clock.now_ms AS now_ms,
      min(auth.expires_at_ms, auth.provider_expires_at_ms) AS authority_expires_at_ms,
      auth.issuer AS issuer,
      auth.org_id AS org_id,
      auth.application_id AS application_id,
      auth.installation_id AS installation_id,
      auth.auth_session_id AS auth_session_id,
      auth.actor_id AS actor_id
    FROM args, clock
    JOIN main.web_auth_sessions AS auth
      ON auth.org_id COLLATE BINARY = args.org_id COLLATE BINARY
     AND auth.application_id COLLATE BINARY = args.application_id COLLATE BINARY
     AND auth.installation_id COLLATE BINARY = args.installation_id COLLATE BINARY
     AND auth.auth_session_id COLLATE BINARY = args.auth_session_id COLLATE BINARY
     AND auth.actor_id COLLATE BINARY = args.actor_id COLLATE BINARY
     AND auth.issuer COLLATE BINARY = args.provider_issuer COLLATE BINARY
    JOIN main.web_application_installations AS installation
      ON installation.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
     AND installation.application_id COLLATE BINARY = auth.application_id COLLATE BINARY
     AND installation.installation_id COLLATE BINARY = auth.installation_id COLLATE BINARY
    JOIN main.platform_actor_identities AS actor
      ON actor.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
     AND actor.actor_id COLLATE BINARY = auth.actor_id COLLATE BINARY
     AND actor.issuer COLLATE BINARY = auth.issuer COLLATE BINARY
    JOIN main.platform_service_principals AS service
      ON service.service_principal_id COLLATE BINARY = args.service_principal_id COLLATE BINARY
    WHERE auth.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
      AND actor.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
      AND auth.created_at_ms <= clock.now_ms
      AND clock.now_ms < auth.expires_at_ms
      AND clock.now_ms < auth.provider_expires_at_ms
    LIMIT 1
  ),
  grant_candidates AS MATERIALIZED (
    SELECT
      CASE subject.subject_kind WHEN 'GROUP' THEN 1 WHEN 'ROLE' THEN 2 END AS priority,
      selector.subject_kind, selector.subject_issuer, selector.subject_id,
      selector.current_revision AS authorization_revision
    FROM identity
    JOIN main.web_auth_session_subjects AS subject
      ON subject.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
     AND subject.application_id COLLATE BINARY = identity.application_id COLLATE BINARY
     AND subject.installation_id COLLATE BINARY = identity.installation_id COLLATE BINARY
     AND subject.auth_session_id COLLATE BINARY = identity.auth_session_id COLLATE BINARY
     AND subject.subject_kind COLLATE BINARY IN ('GROUP' COLLATE BINARY, 'ROLE' COLLATE BINARY)
    JOIN main.platform_org_admin_action_grants AS selector
      ON selector.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
     AND selector.action COLLATE BINARY IS 'ORG_ADMIN_GRANT_MANAGE' COLLATE BINARY
     AND selector.subject_kind COLLATE BINARY = subject.subject_kind COLLATE BINARY
     AND selector.subject_issuer COLLATE BINARY = identity.issuer COLLATE BINARY
     AND selector.subject_id COLLATE BINARY = subject.subject_id COLLATE BINARY
    JOIN main.platform_org_admin_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision IS selector.current_revision
     AND revision.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
     AND revision.changed_at_ms <= identity.now_ms
    UNION ALL
    SELECT 0, selector.subject_kind, selector.subject_issuer, selector.subject_id,
      selector.current_revision
    FROM identity
    JOIN main.platform_org_admin_action_grants AS selector
      ON selector.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
     AND selector.action COLLATE BINARY IS 'ORG_ADMIN_GRANT_MANAGE' COLLATE BINARY
     AND selector.subject_kind COLLATE BINARY IS 'ACTOR' COLLATE BINARY
     AND selector.subject_issuer COLLATE BINARY IS '' COLLATE BINARY
     AND selector.subject_id COLLATE BINARY = identity.actor_id COLLATE BINARY
    JOIN main.platform_org_admin_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision IS selector.current_revision
     AND revision.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
     AND revision.changed_at_ms <= identity.now_ms
  ),
  chosen AS MATERIALIZED (
    SELECT subject_kind, subject_issuer, subject_id, authorization_revision
    FROM grant_candidates
    ORDER BY priority, subject_issuer COLLATE BINARY, subject_id COLLATE BINARY
    LIMIT 1
  ),
  target AS MATERIALIZED (
    SELECT selector.current_revision, revision.status
    FROM args
    JOIN main.platform_org_admin_action_grants AS selector
      ON selector.org_id COLLATE BINARY = args.org_id COLLATE BINARY
     AND selector.action COLLATE BINARY = args.target_action COLLATE BINARY
     AND selector.subject_kind COLLATE BINARY = args.target_subject_kind COLLATE BINARY
     AND selector.subject_issuer COLLATE BINARY = args.target_subject_issuer COLLATE BINARY
     AND selector.subject_id COLLATE BINARY = args.target_subject_id COLLATE BINARY
    JOIN main.platform_org_admin_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision IS selector.current_revision
    LIMIT 1
  )
SELECT
  CASE WHEN identity.now_ms IS NULL THEN 'UNAUTHENTICATED'
       WHEN chosen.subject_kind IS NULL THEN 'FORBIDDEN'
       ELSE 'AUTHORIZED' END AS kind,
  clock.now_ms AS now_ms,
  identity.authority_expires_at_ms AS authority_expires_at_ms,
  chosen.subject_kind AS matched_subject_kind,
  chosen.subject_issuer AS matched_subject_issuer,
  chosen.subject_id AS matched_subject_id,
  chosen.authorization_revision AS authorization_revision,
  CASE WHEN chosen.subject_kind IS NOT NULL THEN target.current_revision END AS target_current_revision,
  CASE WHEN chosen.subject_kind IS NOT NULL THEN target.status END AS target_current_status
FROM clock
LEFT JOIN identity ON 1 = 1
LEFT JOIN chosen ON 1 = 1
LEFT JOIN target ON 1 = 1`;

const AGENT_ADMIN_GRANT_ADMISSION_SQL = `WITH
  args AS MATERIALIZED (
    SELECT
      ? AS org_id, ? AS application_id, ? AS installation_id,
      ? AS auth_session_id, ? AS actor_id, ? AS provider_issuer,
      ? AS service_principal_id, ? AS agent_id, ? AS target_action,
      ? AS target_subject_kind, ? AS target_subject_issuer, ? AS target_subject_id
  ),
  clock AS MATERIALIZED (
    SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms
  ),
  identity AS MATERIALIZED (
    SELECT
      clock.now_ms AS now_ms,
      min(auth.expires_at_ms, auth.provider_expires_at_ms) AS authority_expires_at_ms,
      auth.issuer AS issuer,
      auth.org_id AS org_id,
      auth.application_id AS application_id,
      auth.installation_id AS installation_id,
      auth.auth_session_id AS auth_session_id,
      auth.actor_id AS actor_id
    FROM args, clock
    JOIN main.web_auth_sessions AS auth
      ON auth.org_id COLLATE BINARY = args.org_id COLLATE BINARY
     AND auth.application_id COLLATE BINARY = args.application_id COLLATE BINARY
     AND auth.installation_id COLLATE BINARY = args.installation_id COLLATE BINARY
     AND auth.auth_session_id COLLATE BINARY = args.auth_session_id COLLATE BINARY
     AND auth.actor_id COLLATE BINARY = args.actor_id COLLATE BINARY
     AND auth.issuer COLLATE BINARY = args.provider_issuer COLLATE BINARY
    JOIN main.web_application_installations AS installation
      ON installation.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
     AND installation.application_id COLLATE BINARY = auth.application_id COLLATE BINARY
     AND installation.installation_id COLLATE BINARY = auth.installation_id COLLATE BINARY
    JOIN main.platform_actor_identities AS actor
      ON actor.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
     AND actor.actor_id COLLATE BINARY = auth.actor_id COLLATE BINARY
     AND actor.issuer COLLATE BINARY = auth.issuer COLLATE BINARY
    JOIN main.platform_service_principals AS service
      ON service.service_principal_id COLLATE BINARY = args.service_principal_id COLLATE BINARY
    WHERE auth.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
      AND actor.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
      AND auth.created_at_ms <= clock.now_ms
      AND clock.now_ms < auth.expires_at_ms
      AND clock.now_ms < auth.provider_expires_at_ms
    LIMIT 1
  ),
  grant_candidates AS MATERIALIZED (
    SELECT
      CASE subject.subject_kind WHEN 'GROUP' THEN 1 WHEN 'ROLE' THEN 2 END AS priority,
      selector.subject_kind, selector.subject_issuer, selector.subject_id,
      selector.current_revision AS authorization_revision
    FROM identity
    JOIN main.web_auth_session_subjects AS subject
      ON subject.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
     AND subject.application_id COLLATE BINARY = identity.application_id COLLATE BINARY
     AND subject.installation_id COLLATE BINARY = identity.installation_id COLLATE BINARY
     AND subject.auth_session_id COLLATE BINARY = identity.auth_session_id COLLATE BINARY
     AND subject.subject_kind COLLATE BINARY IN ('GROUP' COLLATE BINARY, 'ROLE' COLLATE BINARY)
    JOIN main.platform_org_admin_action_grants AS selector
      ON selector.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
     AND selector.action COLLATE BINARY IS 'AGENT_ADMIN_GRANT_MANAGE' COLLATE BINARY
     AND selector.subject_kind COLLATE BINARY = subject.subject_kind COLLATE BINARY
     AND selector.subject_issuer COLLATE BINARY = identity.issuer COLLATE BINARY
     AND selector.subject_id COLLATE BINARY = subject.subject_id COLLATE BINARY
    JOIN main.platform_org_admin_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision IS selector.current_revision
     AND revision.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
     AND revision.changed_at_ms <= identity.now_ms
    UNION ALL
    SELECT 0, selector.subject_kind, selector.subject_issuer, selector.subject_id,
      selector.current_revision
    FROM identity
    JOIN main.platform_org_admin_action_grants AS selector
      ON selector.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
     AND selector.action COLLATE BINARY IS 'AGENT_ADMIN_GRANT_MANAGE' COLLATE BINARY
     AND selector.subject_kind COLLATE BINARY IS 'ACTOR' COLLATE BINARY
     AND selector.subject_issuer COLLATE BINARY IS '' COLLATE BINARY
     AND selector.subject_id COLLATE BINARY = identity.actor_id COLLATE BINARY
    JOIN main.platform_org_admin_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision IS selector.current_revision
     AND revision.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
     AND revision.changed_at_ms <= identity.now_ms
  ),
  chosen AS MATERIALIZED (
    SELECT subject_kind, subject_issuer, subject_id, authorization_revision
    FROM grant_candidates
    ORDER BY priority, subject_issuer COLLATE BINARY, subject_id COLLATE BINARY
    LIMIT 1
  ),
  active_agent AS MATERIALIZED (
    SELECT agent.agent_id
    FROM args
    JOIN main.platform_agents AS agent
      ON agent.org_id COLLATE BINARY = args.org_id COLLATE BINARY
     AND agent.agent_id COLLATE BINARY = args.agent_id COLLATE BINARY
     AND agent.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
    LIMIT 1
  ),
  target AS MATERIALIZED (
    SELECT selector.current_revision, revision.status
    FROM args
    JOIN main.platform_agent_admin_action_grants AS selector
      ON selector.org_id COLLATE BINARY = args.org_id COLLATE BINARY
     AND selector.agent_id COLLATE BINARY = args.agent_id COLLATE BINARY
     AND selector.action COLLATE BINARY = args.target_action COLLATE BINARY
     AND selector.subject_kind COLLATE BINARY = args.target_subject_kind COLLATE BINARY
     AND selector.subject_issuer COLLATE BINARY = args.target_subject_issuer COLLATE BINARY
     AND selector.subject_id COLLATE BINARY = args.target_subject_id COLLATE BINARY
    JOIN main.platform_agent_admin_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.agent_id COLLATE BINARY = selector.agent_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision IS selector.current_revision
    LIMIT 1
  )
SELECT
  CASE WHEN identity.now_ms IS NULL THEN 'UNAUTHENTICATED'
       WHEN chosen.subject_kind IS NULL THEN 'FORBIDDEN'
       WHEN active_agent.agent_id IS NULL THEN 'INACTIVE_AGENT'
       ELSE 'AUTHORIZED' END AS kind,
  clock.now_ms AS now_ms,
  identity.authority_expires_at_ms AS authority_expires_at_ms,
  chosen.subject_kind AS matched_subject_kind,
  chosen.subject_issuer AS matched_subject_issuer,
  chosen.subject_id AS matched_subject_id,
  chosen.authorization_revision AS authorization_revision,
  CASE WHEN active_agent.agent_id IS NOT NULL AND chosen.subject_kind IS NOT NULL
       THEN target.current_revision END AS target_current_revision,
  CASE WHEN active_agent.agent_id IS NOT NULL AND chosen.subject_kind IS NOT NULL
       THEN target.status END AS target_current_status
FROM clock
LEFT JOIN identity ON 1 = 1
LEFT JOIN chosen ON 1 = 1
LEFT JOIN active_agent ON 1 = 1
LEFT JOIN target ON 1 = 1`;

const SELECT_REQUEST_KEY_VERIFIER_SQL = `SELECT registry_request_key_verifier
FROM main.web_registry_request_key_profiles
WHERE org_id COLLATE BINARY = ? COLLATE BINARY
  AND application_id COLLATE BINARY = ? COLLATE BINARY
  AND installation_id COLLATE BINARY = ? COLLATE BINARY`;

const INSERT_REQUEST_KEY_PROFILE_SQL = `INSERT INTO main.web_registry_request_key_profiles(
  org_id, application_id, installation_id, registry_request_key_verifier,
  created_by_service_principal_id, created_trace_id, created_at_ms
) VALUES (?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER))`;

const SELECT_ORG_ADMIN_GRANT_ID_OCCUPANCY_SQL = `SELECT
  (SELECT count(*) FROM main.web_registry_write_operations
    WHERE operation_id COLLATE BINARY = ? COLLATE BINARY) AS operation_id_count,
  (SELECT count(*) FROM main.platform_actor_assertions
    WHERE assertion_id COLLATE BINARY = ? COLLATE BINARY) AS assertion_id_count,
  (SELECT count(*) FROM main.platform_actor_audit_events
    WHERE audit_event_id COLLATE BINARY = ? COLLATE BINARY) AS audit_event_id_count,
  (SELECT count(*) FROM main.web_registry_write_operations
    WHERE trace_id COLLATE BINARY = ? COLLATE BINARY) AS trace_id_count`;

const SELECT_AGENT_ADMIN_GRANT_ID_OCCUPANCY_SQL = `SELECT
  (SELECT count(*) FROM main.web_registry_write_operations
    WHERE operation_id COLLATE BINARY = ? COLLATE BINARY) AS operation_id_count,
  (SELECT count(*) FROM main.platform_actor_assertions
    WHERE assertion_id COLLATE BINARY = ? COLLATE BINARY) AS assertion_id_count,
  (SELECT count(*) FROM main.platform_actor_audit_events
    WHERE audit_event_id COLLATE BINARY = ? COLLATE BINARY) AS audit_event_id_count,
  (SELECT count(*) FROM main.web_registry_write_operations
    WHERE trace_id COLLATE BINARY = ? COLLATE BINARY) AS trace_id_count`;

const SELECT_ORG_ADMIN_GRANT_GRAPH_SQL = `SELECT
  operation.operation_id AS operation_id, operation.org_id AS org_id,
  operation.application_id AS application_id, operation.installation_id AS installation_id,
  operation.auth_session_id AS auth_session_id, operation.actor_id AS actor_id,
  operation.canonical_request_bytes AS canonical_request_bytes,
  operation.canonical_request_digest AS canonical_request_digest,
  operation.assertion_id AS assertion_id, operation.audit_event_id AS audit_event_id,
  operation.trace_id AS trace_id,
  operation.executor_service_principal_id AS executor_service_principal_id,
  operation.issued_at_ms AS issued_at_ms, operation.expires_at_ms AS expires_at_ms,
  operation.committed_at_ms AS committed_at_ms, operation.agent_id AS agent_id,
  operation.target_admin_action AS target_action, operation.subject_kind AS subject_kind,
  operation.subject_issuer AS subject_issuer, operation.subject_id AS subject_id,
  operation.desired_status AS desired_status, operation.expected_revision AS expected_revision,
  operation.resulting_revision AS resulting_revision,
  assertion.matched_subject_kind AS matched_subject_kind,
  assertion.matched_subject_issuer AS matched_subject_issuer,
  assertion.matched_subject_id AS matched_subject_id,
  assertion.authorization_revision AS authorization_revision,
  revision.status AS revision_status, revision.write_operation_id AS revision_operation_id,
  revision.changed_by_actor_id AS revision_actor_id,
  revision.changed_by_actor_assertion_id AS revision_assertion_id,
  revision.changed_by_audit_event_id AS revision_audit_event_id,
  revision.change_trace_id AS revision_trace_id, revision.changed_at_ms AS revision_changed_at_ms
FROM main.web_registry_write_operations AS operation
JOIN main.platform_actor_assertions AS assertion
  ON assertion.assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
 AND assertion.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
 AND assertion.org_id COLLATE BINARY = operation.org_id COLLATE BINARY
 AND assertion.auth_session_id COLLATE BINARY = operation.auth_session_id COLLATE BINARY
 AND assertion.actor_id COLLATE BINARY = operation.actor_id COLLATE BINARY
 AND assertion.action COLLATE BINARY IS 'ORG_ADMIN_GRANT_MANAGE' COLLATE BINARY
 AND assertion.authorization_plane COLLATE BINARY IS 'ORG_ADMIN' COLLATE BINARY
 AND assertion.authorizing_action COLLATE BINARY IS 'ORG_ADMIN_GRANT_MANAGE' COLLATE BINARY
 AND assertion.application_id IS NULL AND assertion.installation_id IS NULL
 AND assertion.agent_id IS NULL AND assertion.session_id IS NULL AND assertion.conversation_id IS NULL
 AND assertion.expected_target_revision IS operation.expected_revision
 AND assertion.expected_agent_row_version IS NULL
 AND assertion.trace_id COLLATE BINARY = operation.trace_id COLLATE BINARY
 AND assertion.expires_at_ms IS operation.expires_at_ms
 AND assertion.created_at_ms IS operation.committed_at_ms
JOIN main.platform_actor_audit_events AS audit
  ON audit.audit_event_id COLLATE BINARY = operation.audit_event_id COLLATE BINARY
 AND audit.actor_assertion_id COLLATE BINARY = assertion.assertion_id COLLATE BINARY
 AND audit.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
 AND audit.audit_action COLLATE BINARY IS 'ORG_ADMIN_GRANT_CHANGED' COLLATE BINARY
 AND audit.org_id COLLATE BINARY = operation.org_id COLLATE BINARY
 AND audit.actor_id COLLATE BINARY = operation.actor_id COLLATE BINARY
 AND audit.executor_service_principal_id COLLATE BINARY = operation.executor_service_principal_id COLLATE BINARY
 AND audit.trace_id COLLATE BINARY = operation.trace_id COLLATE BINARY
 AND audit.created_at_ms IS operation.committed_at_ms
 AND audit.fact_revision IS operation.resulting_revision
 AND audit.agent_id IS NULL AND audit.policy_action COLLATE BINARY = operation.target_admin_action COLLATE BINARY
 AND audit.subject_kind COLLATE BINARY = operation.subject_kind COLLATE BINARY
 AND audit.subject_issuer COLLATE BINARY = operation.subject_issuer COLLATE BINARY
 AND audit.subject_id COLLATE BINARY = operation.subject_id COLLATE BINARY
 AND audit.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY
JOIN main.platform_org_admin_action_grant_revisions AS revision
  ON revision.org_id COLLATE BINARY = operation.org_id COLLATE BINARY
 AND revision.action COLLATE BINARY = operation.target_admin_action COLLATE BINARY
 AND revision.subject_kind COLLATE BINARY = operation.subject_kind COLLATE BINARY
 AND revision.subject_issuer COLLATE BINARY = operation.subject_issuer COLLATE BINARY
 AND revision.subject_id COLLATE BINARY = operation.subject_id COLLATE BINARY
 AND revision.revision IS operation.resulting_revision
 AND revision.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
WHERE operation.operation_id COLLATE BINARY = ? COLLATE BINARY
  AND operation.authorizing_action COLLATE BINARY IS 'ORG_ADMIN_GRANT_MANAGE' COLLATE BINARY
  AND operation.fact_kind COLLATE BINARY IS 'ORG_GRANT_REVISION' COLLATE BINARY
  AND operation.org_grant_fact_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
  AND operation.agent_id IS NULL AND operation.session_id IS NULL AND operation.conversation_id IS NULL
LIMIT 1`;

const SELECT_AGENT_ADMIN_GRANT_GRAPH_SQL = `SELECT
  operation.operation_id AS operation_id, operation.org_id AS org_id,
  operation.application_id AS application_id, operation.installation_id AS installation_id,
  operation.auth_session_id AS auth_session_id, operation.actor_id AS actor_id,
  operation.canonical_request_bytes AS canonical_request_bytes,
  operation.canonical_request_digest AS canonical_request_digest,
  operation.assertion_id AS assertion_id, operation.audit_event_id AS audit_event_id,
  operation.trace_id AS trace_id,
  operation.executor_service_principal_id AS executor_service_principal_id,
  operation.issued_at_ms AS issued_at_ms, operation.expires_at_ms AS expires_at_ms,
  operation.committed_at_ms AS committed_at_ms, operation.agent_id AS agent_id,
  operation.target_admin_action AS target_action, operation.subject_kind AS subject_kind,
  operation.subject_issuer AS subject_issuer, operation.subject_id AS subject_id,
  operation.desired_status AS desired_status, operation.expected_revision AS expected_revision,
  operation.resulting_revision AS resulting_revision,
  assertion.matched_subject_kind AS matched_subject_kind,
  assertion.matched_subject_issuer AS matched_subject_issuer,
  assertion.matched_subject_id AS matched_subject_id,
  assertion.authorization_revision AS authorization_revision,
  revision.status AS revision_status, revision.write_operation_id AS revision_operation_id,
  revision.changed_by_actor_id AS revision_actor_id,
  revision.changed_by_actor_assertion_id AS revision_assertion_id,
  revision.changed_by_audit_event_id AS revision_audit_event_id,
  revision.change_trace_id AS revision_trace_id, revision.changed_at_ms AS revision_changed_at_ms
FROM main.web_registry_write_operations AS operation
JOIN main.platform_actor_assertions AS assertion
  ON assertion.assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
 AND assertion.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
 AND assertion.org_id COLLATE BINARY = operation.org_id COLLATE BINARY
 AND assertion.auth_session_id COLLATE BINARY = operation.auth_session_id COLLATE BINARY
 AND assertion.actor_id COLLATE BINARY = operation.actor_id COLLATE BINARY
 AND assertion.action COLLATE BINARY IS 'AGENT_ADMIN_GRANT_MANAGE' COLLATE BINARY
 AND assertion.authorization_plane COLLATE BINARY IS 'ORG_ADMIN' COLLATE BINARY
 AND assertion.authorizing_action COLLATE BINARY IS 'AGENT_ADMIN_GRANT_MANAGE' COLLATE BINARY
 AND assertion.application_id IS NULL AND assertion.installation_id IS NULL
 AND assertion.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
 AND assertion.session_id IS NULL AND assertion.conversation_id IS NULL
 AND assertion.expected_target_revision IS operation.expected_revision
 AND assertion.expected_agent_row_version IS NULL
 AND assertion.trace_id COLLATE BINARY = operation.trace_id COLLATE BINARY
 AND assertion.expires_at_ms IS operation.expires_at_ms
 AND assertion.created_at_ms IS operation.committed_at_ms
JOIN main.platform_actor_audit_events AS audit
  ON audit.audit_event_id COLLATE BINARY = operation.audit_event_id COLLATE BINARY
 AND audit.actor_assertion_id COLLATE BINARY = assertion.assertion_id COLLATE BINARY
 AND audit.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
 AND audit.audit_action COLLATE BINARY IS 'AGENT_ADMIN_GRANT_CHANGED' COLLATE BINARY
 AND audit.org_id COLLATE BINARY = operation.org_id COLLATE BINARY
 AND audit.actor_id COLLATE BINARY = operation.actor_id COLLATE BINARY
 AND audit.executor_service_principal_id COLLATE BINARY = operation.executor_service_principal_id COLLATE BINARY
 AND audit.trace_id COLLATE BINARY = operation.trace_id COLLATE BINARY
 AND audit.created_at_ms IS operation.committed_at_ms
 AND audit.fact_revision IS operation.resulting_revision
 AND audit.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
 AND audit.policy_action COLLATE BINARY = operation.target_admin_action COLLATE BINARY
 AND audit.subject_kind COLLATE BINARY = operation.subject_kind COLLATE BINARY
 AND audit.subject_issuer COLLATE BINARY = operation.subject_issuer COLLATE BINARY
 AND audit.subject_id COLLATE BINARY = operation.subject_id COLLATE BINARY
 AND audit.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY
JOIN main.platform_agent_admin_action_grant_revisions AS revision
  ON revision.org_id COLLATE BINARY = operation.org_id COLLATE BINARY
 AND revision.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
 AND revision.action COLLATE BINARY = operation.target_admin_action COLLATE BINARY
 AND revision.subject_kind COLLATE BINARY = operation.subject_kind COLLATE BINARY
 AND revision.subject_issuer COLLATE BINARY = operation.subject_issuer COLLATE BINARY
 AND revision.subject_id COLLATE BINARY = operation.subject_id COLLATE BINARY
 AND revision.revision IS operation.resulting_revision
 AND revision.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
WHERE operation.operation_id COLLATE BINARY = ? COLLATE BINARY
  AND operation.authorizing_action COLLATE BINARY IS 'AGENT_ADMIN_GRANT_MANAGE' COLLATE BINARY
  AND operation.fact_kind COLLATE BINARY IS 'AGENT_GRANT_REVISION' COLLATE BINARY
  AND operation.agent_grant_fact_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
  AND operation.agent_id IS NOT NULL AND operation.session_id IS NULL AND operation.conversation_id IS NULL
LIMIT 1`;

const INSERT_ORG_ADMIN_GRANT_OPERATION_SQL = `INSERT INTO main.web_registry_write_operations(
  operation_id, org_id, application_id, installation_id, auth_session_id, actor_id,
  authorizing_action, fact_kind, canonical_request_bytes, canonical_request_digest,
  assertion_id, audit_event_id, trace_id, executor_service_principal_id,
  issued_at_ms, expires_at_ms, committed_at_ms,
  target_admin_action, subject_kind, subject_issuer, subject_id,
  desired_status, expected_revision, resulting_revision, org_grant_fact_operation_id
) VALUES (
  ?, ?, ?, ?, ?, ?, 'ORG_ADMIN_GRANT_MANAGE', 'ORG_GRANT_REVISION', ?, ?,
  ?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER),
  ?, ?, ?, ?, ?, ?, ?, ?
) RETURNING committed_at_ms`;

const INSERT_AGENT_ADMIN_GRANT_OPERATION_SQL = `INSERT INTO main.web_registry_write_operations(
  operation_id, org_id, application_id, installation_id, auth_session_id, actor_id,
  authorizing_action, fact_kind, canonical_request_bytes, canonical_request_digest,
  assertion_id, audit_event_id, trace_id, executor_service_principal_id,
  issued_at_ms, expires_at_ms, committed_at_ms, agent_id,
  target_admin_action, subject_kind, subject_issuer, subject_id,
  desired_status, expected_revision, resulting_revision, agent_grant_fact_operation_id
) VALUES (
  ?, ?, ?, ?, ?, ?, 'AGENT_ADMIN_GRANT_MANAGE', 'AGENT_GRANT_REVISION', ?, ?,
  ?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER), ?,
  ?, ?, ?, ?, ?, ?, ?, ?
) RETURNING committed_at_ms`;

const INSERT_ORG_ADMIN_GRANT_ASSERTION_SQL = `INSERT INTO main.platform_actor_assertions(
  assertion_id, org_id, auth_session_id, actor_id, write_operation_id,
  action, authorization_plane, authorizing_action,
  matched_subject_kind, matched_subject_issuer, matched_subject_id,
  authorization_revision, expected_target_revision, trace_id, expires_at_ms, created_at_ms
) VALUES (
  ?, ?, ?, ?, ?, 'ORG_ADMIN_GRANT_MANAGE', 'ORG_ADMIN', 'ORG_ADMIN_GRANT_MANAGE',
  ?, ?, ?, ?, ?, ?, ?, ?
)`;

const INSERT_AGENT_ADMIN_GRANT_ASSERTION_SQL = `INSERT INTO main.platform_actor_assertions(
  assertion_id, org_id, auth_session_id, actor_id, write_operation_id,
  action, authorization_plane, authorizing_action, agent_id,
  matched_subject_kind, matched_subject_issuer, matched_subject_id,
  authorization_revision, expected_target_revision, trace_id, expires_at_ms, created_at_ms
) VALUES (
  ?, ?, ?, ?, ?, 'AGENT_ADMIN_GRANT_MANAGE', 'ORG_ADMIN', 'AGENT_ADMIN_GRANT_MANAGE', ?,
  ?, ?, ?, ?, ?, ?, ?, ?
)`;

const INSERT_ORG_ADMIN_GRANT_AUDIT_SQL = `INSERT INTO main.platform_actor_audit_events(
  audit_event_id, actor_assertion_id, write_operation_id, audit_action,
  org_id, actor_id, executor_service_principal_id, trace_id, created_at_ms,
  fact_revision, policy_action, subject_kind, subject_issuer, subject_id, resulting_status
) VALUES (?, ?, ?, 'ORG_ADMIN_GRANT_CHANGED', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

const INSERT_AGENT_ADMIN_GRANT_AUDIT_SQL = `INSERT INTO main.platform_actor_audit_events(
  audit_event_id, actor_assertion_id, write_operation_id, audit_action,
  org_id, actor_id, executor_service_principal_id, trace_id, created_at_ms,
  fact_revision, agent_id, policy_action, subject_kind, subject_issuer, subject_id, resulting_status
) VALUES (
  ?, ?, ?, 'AGENT_ADMIN_GRANT_CHANGED',
  ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
)`;

const INSERT_ORG_ADMIN_GRANT_SELECTOR_SQL = `INSERT INTO main.platform_org_admin_action_grants(
  org_id, action, subject_kind, subject_issuer, subject_id, current_revision
) VALUES (?, ?, ?, ?, ?, ?)`;

const UPDATE_ORG_ADMIN_GRANT_SELECTOR_SQL = `UPDATE main.platform_org_admin_action_grants
SET current_revision = ?
WHERE org_id COLLATE BINARY = ? COLLATE BINARY
  AND action COLLATE BINARY = ? COLLATE BINARY
  AND subject_kind COLLATE BINARY = ? COLLATE BINARY
  AND subject_issuer COLLATE BINARY = ? COLLATE BINARY
  AND subject_id COLLATE BINARY = ? COLLATE BINARY
  AND current_revision = ?`;

const INSERT_AGENT_ADMIN_GRANT_SELECTOR_SQL = `INSERT INTO main.platform_agent_admin_action_grants(
  org_id, agent_id, action, subject_kind, subject_issuer, subject_id, current_revision
) VALUES (?, ?, ?, ?, ?, ?, ?)`;

const UPDATE_AGENT_ADMIN_GRANT_SELECTOR_SQL = `UPDATE main.platform_agent_admin_action_grants
SET current_revision = ?
WHERE org_id COLLATE BINARY = ? COLLATE BINARY
  AND agent_id COLLATE BINARY = ? COLLATE BINARY
  AND action COLLATE BINARY = ? COLLATE BINARY
  AND subject_kind COLLATE BINARY = ? COLLATE BINARY
  AND subject_issuer COLLATE BINARY = ? COLLATE BINARY
  AND subject_id COLLATE BINARY = ? COLLATE BINARY
  AND current_revision = ?`;

const INSERT_ORG_ADMIN_GRANT_REVISION_SQL = `INSERT INTO main.platform_org_admin_action_grant_revisions(
  org_id, action, subject_kind, subject_issuer, subject_id, revision, status,
  write_operation_id, changed_by_actor_id, changed_by_actor_assertion_id,
  changed_by_audit_event_id, seeded_by_service_principal_id, change_trace_id, changed_at_ms
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`;

const INSERT_AGENT_ADMIN_GRANT_REVISION_SQL = `INSERT INTO main.platform_agent_admin_action_grant_revisions(
  org_id, agent_id, action, subject_kind, subject_issuer, subject_id, revision, status,
  write_operation_id, changed_by_actor_id, changed_by_actor_assertion_id,
  changed_by_audit_event_id, change_trace_id, changed_at_ms
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

const ADMISSION_ROW_KEYS = objectFreeze([
  "kind", "now_ms", "authority_expires_at_ms", "matched_subject_kind",
  "matched_subject_issuer", "matched_subject_id", "authorization_revision",
  "target_current_revision", "target_current_status",
]);
const OCCUPANCY_ROW_KEYS = objectFreeze([
  "operation_id_count", "assertion_id_count", "audit_event_id_count", "trace_id_count",
]);
const GRAPH_ROW_KEYS = objectFreeze([
  "operation_id", "org_id", "application_id", "installation_id", "auth_session_id",
  "actor_id", "canonical_request_bytes", "canonical_request_digest", "assertion_id",
  "audit_event_id", "trace_id", "executor_service_principal_id", "issued_at_ms",
  "expires_at_ms", "committed_at_ms", "agent_id", "target_action", "subject_kind",
  "subject_issuer", "subject_id", "desired_status", "expected_revision", "resulting_revision",
  "matched_subject_kind", "matched_subject_issuer", "matched_subject_id",
  "authorization_revision", "revision_status", "revision_operation_id", "revision_actor_id",
  "revision_assertion_id", "revision_audit_event_id", "revision_trace_id",
  "revision_changed_at_ms",
]);

export interface RegistryPolicyGrantSqliteProviderInputV12 {
  readonly configuredWriteDatabase: DatabaseSync;
  readonly openFreshClassifierConnection: () => unknown;
  readonly openFreshDisclosureConnection: () => unknown;
}

export interface RegistryPolicyGrantSqliteProviderV12 {
  readonly configuredWriteRole: RegistryPolicyGrantConfiguredWriteRoleV12;
  readonly openFreshClassifierRole: RegistryPolicyGrantFreshClassifierRoleFactoryV12;
  readonly openFreshDisclosureRole: RegistryPolicyGrantFreshDisclosureRoleFactoryV12;
}

function fail(message: string): never {
  throw new Error(`Registry policy-grant SQLite provider: ${message}`);
}

function frozenRecord<Result extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): Result {
  const value = objectCreate(null) as Result;
  const descriptors: PropertyDescriptorMap = objectCreate(null) as PropertyDescriptorMap;
  for (let index = 0; index < entries.length; index += 1) {
    const entry = entries[index]!;
    descriptors[entry[0]] = { value: entry[1], enumerable: true };
  }
  objectDefineProperties(value, descriptors);
  return objectFreeze(value);
}

function exactRow(
  value: unknown,
  expectedKeys: readonly string[],
  label: string,
): Record<string, unknown> {
  if (value === null || typeof value !== "object" || objectGetPrototypeOf(value) !== null) {
    fail(`${label} is not a null-prototype SQLite row`);
  }
  const keys = reflectOwnKeys(value);
  if (keys.length !== expectedKeys.length) fail(`${label} has an unexpected column count`);
  for (let index = 0; index < keys.length; index += 1) {
    if (keys[index] !== expectedKeys[index]) fail(`${label} has unexpected columns or order`);
    const descriptor = objectGetOwnPropertyDescriptor(value, keys[index]!);
    if (descriptor === undefined || !("value" in descriptor) || !descriptor.enumerable) {
      fail(`${label} exposes a non-data column`);
    }
  }
  return value as Record<string, unknown>;
}

function captureExactInput(
  value: unknown,
  keys: readonly string[],
  label: string,
): Record<string, unknown> {
  if (value === null || typeof value !== "object" || objectGetPrototypeOf(value) !== null) {
    fail(`${label} must be a null-prototype record`);
  }
  const ownKeys = reflectOwnKeys(value);
  if (ownKeys.length !== keys.length) fail(`${label} has an unexpected field count`);
  const result = objectCreate(null) as Record<string, unknown>;
  for (let index = 0; index < keys.length; index += 1) {
    if (ownKeys[index] !== keys[index]) fail(`${label} has unexpected fields or order`);
    const descriptor = objectGetOwnPropertyDescriptor(value, keys[index]!);
    if (descriptor === undefined || !("value" in descriptor) || !descriptor.enumerable) {
      fail(`${label} exposes an accessor or non-enumerable field`);
    }
    result[keys[index]!] = descriptor.value;
  }
  return result;
}

function requireText(value: unknown, minimum: number, maximum: number, label: string): string {
  if (
    typeof value !== "string" || value.length < minimum || value.length > maximum ||
    (reflectApply(stringIncludes, value, ["\0"]) as boolean)
  ) fail(`${label} is outside its text domain`);
  return value;
}

function requirePlatformId(value: unknown, prefix: string, label: string): string {
  if (
    typeof value !== "string" || !(reflectApply(regExpTest, PLATFORM_ID, [value]) as boolean) ||
    value.slice(0, 4) !== prefix
  ) fail(`${label} is outside its id domain`);
  return value;
}

function requireInt64(value: unknown, label: string, minimum = 0n): bigint {
  if (typeof value !== "bigint" || value < minimum || value > INT64_MAX) {
    fail(`${label} is outside its INTEGER domain`);
  }
  return value;
}

function copyBytes(value: unknown, minimum: number, maximum: number, label: string): Uint8Array {
  if (
    !(value instanceof Uint8Array) || objectGetPrototypeOf(value) !== Uint8Array.prototype ||
    value.byteLength < minimum || value.byteLength > maximum || value.byteOffset !== 0 ||
    value.byteLength !== value.buffer.byteLength
  ) fail(`${label} is outside its BLOB domain`);
  const owned = new Uint8Array(value.byteLength);
  reflectApply(uint8ArraySet, owned, [value]);
  return owned;
}

function requireSubjectKind(value: unknown): "ACTOR" | "GROUP" | "ROLE" {
  if (value !== "ACTOR" && value !== "GROUP" && value !== "ROLE") {
    fail("subject kind is invalid");
  }
  return value;
}

function requireStatus(value: unknown): "ACTIVE" | "REVOKED" {
  if (value !== "ACTIVE" && value !== "REVOKED") fail("grant status is invalid");
  return value;
}

function assertReceiver(brand: WeakSet<object>, value: unknown, label: string): void {
  if (
    value === null || (typeof value !== "object" && typeof value !== "function") ||
    !(reflectApply(weakSetHas, brand, [value as object]) as boolean)
  ) throw new TypeError(`invalid ${label} receiver`);
}

function bigintStatement(database: DatabaseSync, sql: string): StatementSync {
  const statement = database.prepare(sql);
  statement.setReadBigInts(true);
  return statement;
}

function pragmaInteger(database: DatabaseSync, name: string): bigint {
  const row = exactRow(bigintStatement(database, `PRAGMA ${name}`).get(), [name], `PRAGMA ${name}`);
  return requireInt64(row[name], `PRAGMA ${name}`);
}

function assertConfiguredConnection(database: DatabaseSync, queryOnly: 0n | 1n): void {
  if (database.isTransaction) fail("connection must not enter with an open transaction");
  const expected = [
    ["foreign_keys", 1n], ["recursive_triggers", 1n], ["ignore_check_constraints", 0n],
    ["defer_foreign_keys", 0n], ["trusted_schema", 0n], ["query_only", queryOnly],
  ] as const;
  for (let index = 0; index < expected.length; index += 1) {
    const entry = expected[index]!;
    if (pragmaInteger(database, entry[0]) !== entry[1]) {
      fail(`connection PRAGMA ${entry[0]} is not ${entry[1]}`);
    }
  }
}

function assertWriteTransaction(database: DatabaseSync): void {
  if (!database.isTransaction) fail("write data method requires the configured transaction");
}

function databaseLocation(database: DatabaseSync, label: string, requireMainOnly: boolean): string {
  const rows = database.prepare("PRAGMA database_list").all() as readonly Record<string, unknown>[];
  const location = database.location("main");
  const mainRows = rows.filter((row) => row.name === "main");
  if (
    mainRows.length !== 1 ||
    (requireMainOnly && rows.length !== 1) ||
    (!requireMainOnly && rows.some((row) => row.name !== "main" && row.name !== "temp")) ||
    typeof location !== "string" || location === ":memory:" || !isAbsolute(location) ||
    location.includes("\0") || new TextEncoder().encode(location).byteLength > 32_768
  ) fail(`${label} must expose exactly one absolute disk-backed main database`);
  return location;
}

function adoptFreshReadConnection(
  opener: () => unknown,
  configuredWriteDatabase: DatabaseSync,
  expectedLocation: string,
  seenConnections: WeakSet<DatabaseSync>,
  label: string,
): DatabaseSync {
  let opened: unknown;
  try { opened = reflectApply(opener, undefined, []); }
  catch { fail(`${label} opener failed`); }
  if (
    opened === null || typeof opened !== "object" || utilTypes.isProxy(opened) ||
    !(opened instanceof DatabaseSync) || objectGetPrototypeOf(opened) !== DatabaseSync.prototype
  ) fail(`${label} opener returned the wrong driver arm`);
  const database = opened;
  if (
    database === configuredWriteDatabase || !database.isOpen || database.isTransaction ||
    (reflectApply(weakSetHas, seenConnections, [database]) as boolean)
  ) fail(`${label} opener returned a non-fresh connection`);
  reflectApply(weakSetAdd, seenConnections, [database]);
  try {
    if (databaseLocation(database, label, true) !== expectedLocation) {
      fail(`${label} opener returned a different database`);
    }
    database.exec(`
      PRAGMA recursive_triggers = ON;
      PRAGMA ignore_check_constraints = OFF;
      PRAGMA defer_foreign_keys = OFF;
      PRAGMA trusted_schema = OFF;
      PRAGMA query_only = ON;
    `);
    assertConfiguredConnection(database, 1n);
    return database;
  } catch (cause) {
    try { database.close(); }
    catch (closeCause) {
      throw new AggregateError(
        [cause, closeCause],
        `${label} adoption and cleanup both failed`,
      );
    }
    throw cause;
  }
}

type AuthorizedAdmissionRow = Readonly<{
  readonly kind: "AUTHORIZED";
  readonly nowMs: bigint;
  readonly authorityExpiresAtMs: bigint;
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
  readonly targetCurrentRevision: bigint | null;
  readonly targetCurrentStatus: "ACTIVE" | "REVOKED" | null;
}>;

function parseAdmission(
  value: unknown,
  allowInactiveAgent: boolean,
): RegistryOrgAdminGrantAdmissionV12 | RegistryAgentAdminGrantAdmissionV12 {
  const row = exactRow(value, ADMISSION_ROW_KEYS, "policy-grant admission row");
  const nowMs = requireInt64(row.now_ms, "policy-grant admission clock");
  if (row.kind === "UNAUTHENTICATED") {
    if (
      row.authority_expires_at_ms !== null || row.matched_subject_kind !== null ||
      row.matched_subject_issuer !== null || row.matched_subject_id !== null ||
      row.authorization_revision !== null || row.target_current_revision !== null ||
      row.target_current_status !== null
    ) fail("unauthenticated admission carries authority or target data");
    return frozenRecord([["kind", "UNAUTHENTICATED"]]);
  }
  const authorityExpiresAtMs = requireInt64(
    row.authority_expires_at_ms,
    "policy-grant authority expiry",
  );
  if (nowMs >= authorityExpiresAtMs) fail("policy-grant admission is already expired");
  if (row.kind === "FORBIDDEN") {
    if (
      row.matched_subject_kind !== null || row.matched_subject_issuer !== null ||
      row.matched_subject_id !== null || row.authorization_revision !== null ||
      row.target_current_revision !== null || row.target_current_status !== null
    ) fail("forbidden admission carries grant or target data");
    return frozenRecord([["kind", "FORBIDDEN"]]);
  }
  const matchedSubjectKind = requireSubjectKind(row.matched_subject_kind);
  const matchedSubjectIssuer = requireText(
    row.matched_subject_issuer,
    0,
    1_024,
    "matched subject issuer",
  );
  const matchedSubjectId = requireText(row.matched_subject_id, 1, 1_024, "matched subject id");
  if (matchedSubjectKind === "ACTOR") {
    if (matchedSubjectIssuer !== "") fail("ACTOR admission has a non-empty issuer");
    requirePlatformId(matchedSubjectId, "act_", "ACTOR admission subject id");
  } else if (matchedSubjectIssuer.length === 0) {
    fail("GROUP/ROLE admission has an empty issuer");
  }
  const authorizationRevision = requireInt64(
    row.authorization_revision,
    "policy-grant authorization revision",
    1n,
  );
  if (row.kind === "INACTIVE_AGENT") {
    if (!allowInactiveAgent) fail("organization-admin admission reports an Agent state");
    if (row.target_current_revision !== null || row.target_current_status !== null) {
      fail("inactive-Agent admission carries target grant data");
    }
    return frozenRecord([["kind", "INACTIVE_AGENT"]]);
  }
  if (row.kind !== "AUTHORIZED") fail("policy-grant admission kind is invalid");
  const targetCurrentRevision = row.target_current_revision === null
    ? null
    : requireInt64(row.target_current_revision, "target grant revision", 1n);
  const targetCurrentStatus = row.target_current_status === null
    ? null
    : requireStatus(row.target_current_status);
  if ((targetCurrentRevision === null) !== (targetCurrentStatus === null)) {
    fail("target selector and revision are not exact");
  }
  return frozenRecord<AuthorizedAdmissionRow>([
    ["kind", "AUTHORIZED"], ["nowMs", nowMs],
    ["authorityExpiresAtMs", authorityExpiresAtMs],
    ["matchedSubjectKind", matchedSubjectKind],
    ["matchedSubjectIssuer", matchedSubjectIssuer],
    ["matchedSubjectId", matchedSubjectId],
    ["authorizationRevision", authorizationRevision],
    ["targetCurrentRevision", targetCurrentRevision],
    ["targetCurrentStatus", targetCurrentStatus],
  ]);
}

function parseOccupancy(value: unknown): RegistryPolicyGrantIdOccupancyV12 {
  const row = exactRow(value, OCCUPANCY_ROW_KEYS, "policy-grant id-occupancy row");
  return frozenRecord([
    ["operationIdCount", requireInt64(row.operation_id_count, "operation-id count")],
    ["assertionIdCount", requireInt64(row.assertion_id_count, "assertion-id count")],
    ["auditEventIdCount", requireInt64(row.audit_event_id_count, "audit-event-id count")],
    ["traceIdCount", requireInt64(row.trace_id_count, "trace-id count")],
  ]);
}

function parseGraph(
  value: unknown,
  agentRoute: boolean,
): RegistryStoredOrgAdminGrantGraphV12 | RegistryStoredAgentAdminGrantGraphV12 | null {
  if (value === undefined) return null;
  const row = exactRow(value, GRAPH_ROW_KEYS, "stored policy-grant graph row");
  const operationId = requirePlatformId(row.operation_id, "rwo_", "operation id");
  const orgId = requireText(row.org_id, 1, 1_024, "organization id");
  const applicationId = requireText(row.application_id, 1, 1_024, "application id");
  const installationId = requirePlatformId(row.installation_id, "ins_", "installation id");
  const authSessionId = requirePlatformId(row.auth_session_id, "was_", "auth-session id");
  const actorId = requirePlatformId(row.actor_id, "act_", "actor id");
  const canonicalRequestBytes = copyBytes(row.canonical_request_bytes, 1, 67_108_864, "request bytes");
  const canonicalRequestDigest = copyBytes(row.canonical_request_digest, 32, 32, "request digest");
  const assertionId = requirePlatformId(row.assertion_id, "asn_", "assertion id");
  const auditEventId = requirePlatformId(row.audit_event_id, "aud_", "audit-event id");
  const traceId = requirePlatformId(row.trace_id, "trc_", "trace id");
  const executorServicePrincipalId = requireText(
    row.executor_service_principal_id,
    1,
    1_024,
    "executor service-principal id",
  );
  const issuedAtMs = requireInt64(row.issued_at_ms, "operation issue time");
  const expiresAtMs = requireInt64(row.expires_at_ms, "operation expiry");
  const committedAtMs = requireInt64(row.committed_at_ms, "operation commit time");
  if (!(issuedAtMs <= committedAtMs && committedAtMs < expiresAtMs)) {
    fail("stored policy-grant graph has an invalid time interval");
  }
  const agentId = agentRoute
    ? requirePlatformId(row.agent_id, "agt_", "Agent id")
    : row.agent_id === null
      ? null
      : fail("organization-admin graph carries an Agent id");
  const targetAction = requireText(row.target_action, 1, 64, "target action");
  if (agentRoute ? !setContains(AGENT_TARGET_ACTIONS, targetAction) : !setContains(ORG_TARGET_ACTIONS, targetAction)) {
    fail("stored policy-grant graph target action is invalid");
  }
  const subjectKind = requireSubjectKind(row.subject_kind);
  const subjectIssuer = requireText(row.subject_issuer, 0, 1_024, "target subject issuer");
  const subjectId = requireText(row.subject_id, 1, 1_024, "target subject id");
  const desiredStatus = requireStatus(row.desired_status);
  const expectedRevision = row.expected_revision === null
    ? null
    : requireInt64(row.expected_revision, "expected revision", 1n);
  const resultingRevision = requireInt64(row.resulting_revision, "resulting revision", 1n);
  if (resultingRevision !== (expectedRevision === null ? 1n : expectedRevision + 1n)) {
    fail("stored policy-grant graph revision transition is invalid");
  }
  const matchedSubjectKind = requireSubjectKind(row.matched_subject_kind);
  const matchedSubjectIssuer = requireText(row.matched_subject_issuer, 0, 1_024, "matched subject issuer");
  const matchedSubjectId = requireText(row.matched_subject_id, 1, 1_024, "matched subject id");
  const authorizationRevision = requireInt64(row.authorization_revision, "authorization revision", 1n);
  const revisionStatus = requireStatus(row.revision_status);
  const revisionOperationId = requirePlatformId(row.revision_operation_id, "rwo_", "revision operation id");
  const revisionActorId = requirePlatformId(row.revision_actor_id, "act_", "revision actor id");
  const revisionAssertionId = requirePlatformId(row.revision_assertion_id, "asn_", "revision assertion id");
  const revisionAuditEventId = requirePlatformId(row.revision_audit_event_id, "aud_", "revision audit id");
  const revisionTraceId = requirePlatformId(row.revision_trace_id, "trc_", "revision trace id");
  const revisionChangedAtMs = requireInt64(row.revision_changed_at_ms, "revision change time");
  const entries: readonly (readonly [PropertyKey, unknown])[] = [
    ["operationId", operationId], ["orgId", orgId], ["applicationId", applicationId],
    ["installationId", installationId], ["authSessionId", authSessionId], ["actorId", actorId],
    ["canonicalRequestBytes", canonicalRequestBytes], ["canonicalRequestDigest", canonicalRequestDigest],
    ["assertionId", assertionId], ["auditEventId", auditEventId], ["traceId", traceId],
    ["executorServicePrincipalId", executorServicePrincipalId], ["issuedAtMs", issuedAtMs],
    ["expiresAtMs", expiresAtMs], ["committedAtMs", committedAtMs], ["agentId", agentId],
    ["targetAction", targetAction], ["subjectKind", subjectKind], ["subjectIssuer", subjectIssuer],
    ["subjectId", subjectId], ["desiredStatus", desiredStatus], ["expectedRevision", expectedRevision],
    ["resultingRevision", resultingRevision], ["matchedSubjectKind", matchedSubjectKind],
    ["matchedSubjectIssuer", matchedSubjectIssuer], ["matchedSubjectId", matchedSubjectId],
    ["authorizationRevision", authorizationRevision], ["revisionStatus", revisionStatus],
    ["revisionOperationId", revisionOperationId], ["revisionActorId", revisionActorId],
    ["revisionAssertionId", revisionAssertionId], ["revisionAuditEventId", revisionAuditEventId],
    ["revisionTraceId", revisionTraceId], ["revisionChangedAtMs", revisionChangedAtMs],
  ];
  return agentRoute
    ? frozenRecord<RegistryStoredAgentAdminGrantGraphV12>(entries)
    : frozenRecord<RegistryStoredOrgAdminGrantGraphV12>(entries);
}

function captureRequest(request: RegistryAuthenticatedRequestContextV12): Readonly<{
  orgId: string;
  applicationId: string;
  installationId: string;
  authSessionId: string;
  actorId: string;
  providerIssuer: string;
}> {
  const row = captureExactInput(request, [
    "orgId", "applicationId", "installationId", "authSessionId", "actorId",
    "providerIssuer", "expiresAtMs",
  ], "authenticated request context");
  requireInt64(row.expiresAtMs, "request-context expiry");
  return objectFreeze({
    orgId: requireText(row.orgId, 1, 1_024, "request organization id"),
    applicationId: requireText(row.applicationId, 1, 1_024, "request application id"),
    installationId: requirePlatformId(row.installationId, "ins_", "request installation id"),
    authSessionId: requirePlatformId(row.authSessionId, "was_", "request auth-session id"),
    actorId: requirePlatformId(row.actorId, "act_", "request actor id"),
    providerIssuer: requireText(row.providerIssuer, 1, 1_024, "request provider issuer"),
  });
}

function validateTargetSubject(
  kindValue: unknown,
  issuerValue: unknown,
  idValue: unknown,
): readonly ["ACTOR" | "GROUP" | "ROLE", string, string] {
  const kind = requireSubjectKind(kindValue);
  const issuer = requireText(issuerValue, 0, 1_024, "target subject issuer");
  const id = requireText(idValue, 1, 1_024, "target subject id");
  if (kind === "ACTOR") {
    if (issuer !== "") fail("ACTOR target has a non-empty issuer");
    requirePlatformId(id, "act_", "ACTOR target id");
  } else if (issuer.length === 0) {
    fail("GROUP/ROLE target has an empty issuer");
  }
  return objectFreeze([kind, issuer, id]);
}

function orgAdmissionBindings(
  request: RegistryAuthenticatedRequestContextV12,
  servicePrincipalId: string,
  input: RegistrySetOrgAdminActionGrantInputV12,
): readonly string[] {
  const r = captureRequest(request);
  const value = captureExactInput(input, [
    "targetAction", "subjectKind", "subjectIssuer", "subjectId",
    "desiredStatus", "expectedRevision",
  ], "organization-admin grant input");
  const targetAction = requireText(value.targetAction, 1, 64, "organization-admin target action");
  if (!setContains(ORG_TARGET_ACTIONS, targetAction)) fail("organization-admin target action is invalid");
  const subject = validateTargetSubject(value.subjectKind, value.subjectIssuer, value.subjectId);
  requireStatus(value.desiredStatus);
  if (value.expectedRevision !== null) requireText(value.expectedRevision, 1, 19, "expected revision");
  return objectFreeze([
    r.orgId, r.applicationId, r.installationId, r.authSessionId, r.actorId,
    r.providerIssuer, requireText(servicePrincipalId, 1, 1_024, "service-principal id"),
    targetAction, subject[0], subject[1], subject[2],
  ]);
}

function agentAdmissionBindings(
  request: RegistryAuthenticatedRequestContextV12,
  servicePrincipalId: string,
  input: RegistrySetAgentAdminActionGrantInputV12,
): readonly string[] {
  const r = captureRequest(request);
  const value = captureExactInput(input, [
    "agentId", "targetAction", "subjectKind", "subjectIssuer", "subjectId",
    "desiredStatus", "expectedRevision",
  ], "Agent-admin grant input");
  const agentId = requirePlatformId(value.agentId, "agt_", "target Agent id");
  const targetAction = requireText(value.targetAction, 1, 64, "Agent-admin target action");
  if (!setContains(AGENT_TARGET_ACTIONS, targetAction)) fail("Agent-admin target action is invalid");
  const subject = validateTargetSubject(value.subjectKind, value.subjectIssuer, value.subjectId);
  requireStatus(value.desiredStatus);
  if (value.expectedRevision !== null) requireText(value.expectedRevision, 1, 19, "expected revision");
  return objectFreeze([
    r.orgId, r.applicationId, r.installationId, r.authSessionId, r.actorId,
    r.providerIssuer, requireText(servicePrincipalId, 1, 1_024, "service-principal id"),
    agentId, targetAction, subject[0], subject[1], subject[2],
  ]);
}

function idBindings(ids: RegistryPolicyGrantIdentifiersV12): readonly string[] {
  return objectFreeze([
    requirePlatformId(ids.operationId, "rwo_", "operation id"),
    requirePlatformId(ids.assertionId, "asn_", "assertion id"),
    requirePlatformId(ids.auditEventId, "aud_", "audit-event id"),
    requirePlatformId(ids.traceId, "trc_", "trace id"),
  ]);
}

type ReadStatements = Readonly<{
  orgAdmission: StatementSync;
  agentAdmission: StatementSync;
  orgOccupancy: StatementSync;
  agentOccupancy: StatementSync;
  orgGraph: StatementSync;
  agentGraph: StatementSync;
}>;

function prepareReadStatements(database: DatabaseSync): ReadStatements {
  return objectFreeze({
    orgAdmission: bigintStatement(database, ORG_ADMIN_GRANT_ADMISSION_SQL),
    agentAdmission: bigintStatement(database, AGENT_ADMIN_GRANT_ADMISSION_SQL),
    orgOccupancy: bigintStatement(database, SELECT_ORG_ADMIN_GRANT_ID_OCCUPANCY_SQL),
    agentOccupancy: bigintStatement(database, SELECT_AGENT_ADMIN_GRANT_ID_OCCUPANCY_SQL),
    orgGraph: bigintStatement(database, SELECT_ORG_ADMIN_GRANT_GRAPH_SQL),
    agentGraph: bigintStatement(database, SELECT_AGENT_ADMIN_GRANT_GRAPH_SQL),
  });
}

function readOrgAdmission(
  statement: StatementSync,
  request: RegistryAuthenticatedRequestContextV12,
  servicePrincipalId: string,
  input: RegistrySetOrgAdminActionGrantInputV12,
): RegistryOrgAdminGrantAdmissionV12 {
  return parseAdmission(
    statement.get(...orgAdmissionBindings(request, servicePrincipalId, input)),
    false,
  ) as RegistryOrgAdminGrantAdmissionV12;
}

function readAgentAdmission(
  statement: StatementSync,
  request: RegistryAuthenticatedRequestContextV12,
  servicePrincipalId: string,
  input: RegistrySetAgentAdminActionGrantInputV12,
): RegistryAgentAdminGrantAdmissionV12 {
  return parseAdmission(
    statement.get(...agentAdmissionBindings(request, servicePrincipalId, input)),
    true,
  ) as RegistryAgentAdminGrantAdmissionV12;
}

function readOccupancy(
  statement: StatementSync,
  ids: RegistryPolicyGrantIdentifiersV12,
): RegistryPolicyGrantIdOccupancyV12 {
  return parseOccupancy(statement.get(...idBindings(ids)));
}

function readOrgGraph(
  statement: StatementSync,
  operationId: string,
): RegistryStoredOrgAdminGrantGraphV12 | null {
  return parseGraph(
    statement.get(requirePlatformId(operationId, "rwo_", "operation id")),
    false,
  ) as RegistryStoredOrgAdminGrantGraphV12 | null;
}

function readAgentGraph(
  statement: StatementSync,
  operationId: string,
): RegistryStoredAgentAdminGrantGraphV12 | null {
  return parseGraph(
    statement.get(requirePlatformId(operationId, "rwo_", "operation id")),
    true,
  ) as RegistryStoredAgentAdminGrantGraphV12 | null;
}

function closeFreshRole(database: DatabaseSync, closed: WeakSet<object>, role: object): void {
  let rollbackCause: unknown;
  let closeCause: unknown;
  if (!database.isTransaction) {
    rollbackCause = new Error("Registry policy-grant SQLite provider: fresh role lost its transaction");
  } else {
    try { database.exec("ROLLBACK"); } catch (cause) { rollbackCause = cause; }
  }
  try { database.close(); } catch (cause) { closeCause = cause; }
  reflectApply(weakSetAdd, closed, [role]);
  if (rollbackCause !== undefined && closeCause !== undefined) {
    throw new AggregateError([rollbackCause, closeCause], "fresh policy-grant rollback and close failed");
  }
  if (rollbackCause !== undefined) throw rollbackCause;
  if (closeCause !== undefined) throw closeCause;
}

function cleanupFreshOpenFailure(database: DatabaseSync, cause: unknown): never {
  const failures: unknown[] = [cause];
  try { if (database.isTransaction) database.exec("ROLLBACK"); } catch (cleanup) { failures.push(cleanup); }
  try { database.close(); } catch (cleanup) { failures.push(cleanup); }
  if (failures.length > 1) throw new AggregateError(failures, "fresh policy-grant setup cleanup failed");
  throw cause;
}

function operationExpectedRevision(value: unknown): bigint | null {
  return value === null ? null : requireInt64(value, "expected revision", 1n);
}

function validateOperationCore(value: RegistryOrgAdminGrantOperationInsertV12 | RegistryAgentAdminGrantOperationInsertV12): void {
  requirePlatformId(value.operationId, "rwo_", "operation id");
  requireText(value.orgId, 1, 1_024, "operation organization id");
  requireText(value.applicationId, 1, 1_024, "operation application id");
  requirePlatformId(value.installationId, "ins_", "operation installation id");
  requirePlatformId(value.authSessionId, "was_", "operation auth-session id");
  requirePlatformId(value.actorId, "act_", "operation actor id");
  copyBytes(value.canonicalRequestBytes, 1, 67_108_864, "canonical request bytes");
  copyBytes(value.canonicalRequestDigest, 32, 32, "canonical request digest");
  requirePlatformId(value.assertionId, "asn_", "assertion id");
  requirePlatformId(value.auditEventId, "aud_", "audit-event id");
  requirePlatformId(value.traceId, "trc_", "trace id");
  requireText(value.executorServicePrincipalId, 1, 1_024, "executor service-principal id");
  requireInt64(value.issuedAtMs, "operation issue time");
  requireInt64(value.expiresAtMs, "operation expiry");
  validateTargetSubject(value.subjectKind, value.subjectIssuer, value.subjectId);
  requireStatus(value.desiredStatus);
  operationExpectedRevision(value.expectedRevision);
  requireInt64(value.resultingRevision, "resulting revision", 1n);
}

function validateOrgOperation(value: RegistryOrgAdminGrantOperationInsertV12): RegistryOrgAdminGrantOperationInsertV12 {
  validateOperationCore(value);
  if (!setContains(ORG_TARGET_ACTIONS, value.targetAction)) fail("organization-admin target action is invalid");
  return value;
}

function validateAgentOperation(value: RegistryAgentAdminGrantOperationInsertV12): RegistryAgentAdminGrantOperationInsertV12 {
  validateOperationCore(value);
  requirePlatformId(value.agentId, "agt_", "operation Agent id");
  if (!setContains(AGENT_TARGET_ACTIONS, value.targetAction)) fail("Agent-admin target action is invalid");
  return value;
}

function captureProviderInput(input: RegistryPolicyGrantSqliteProviderInputV12): Readonly<{
  configuredWriteDatabase: DatabaseSync;
  openFreshClassifierConnection: () => unknown;
  openFreshDisclosureConnection: () => unknown;
}> {
  if (input === null || typeof input !== "object" || utilTypes.isProxy(input)) {
    throw new TypeError("provider input must be a non-proxy record");
  }
  const prototype = objectGetPrototypeOf(input);
  if (prototype !== null && prototype !== objectPrototype) {
    throw new TypeError("provider input has an invalid prototype");
  }
  const keys = reflectOwnKeys(input);
  const expected = [
    "configuredWriteDatabase", "openFreshClassifierConnection", "openFreshDisclosureConnection",
  ];
  if (keys.length !== expected.length) throw new TypeError("provider input has an unexpected field count");
  const values: unknown[] = [];
  for (let index = 0; index < expected.length; index += 1) {
    if (keys[index] !== expected[index]) throw new TypeError("provider input fields or order are invalid");
    const descriptor = objectGetOwnPropertyDescriptor(input, expected[index]!);
    if (descriptor === undefined || !("value" in descriptor) || !descriptor.enumerable) {
      throw new TypeError("provider input exposes an accessor or non-enumerable field");
    }
    reflectApply(arrayPush, values, [descriptor.value]);
  }
  if (
    values[0] === null || typeof values[0] !== "object" || utilTypes.isProxy(values[0]) ||
    !(values[0] instanceof DatabaseSync) ||
    objectGetPrototypeOf(values[0]) !== DatabaseSync.prototype
  ) {
    throw new TypeError("configuredWriteDatabase must be a direct node:sqlite DatabaseSync");
  }
  if (
    typeof values[1] !== "function" || utilTypes.isProxy(values[1]) ||
    typeof values[2] !== "function" || utilTypes.isProxy(values[2])
  ) throw new TypeError("policy-grant fresh openers must be direct functions");
  return objectFreeze({
    configuredWriteDatabase: values[0],
    openFreshClassifierConnection: values[1] as () => unknown,
    openFreshDisclosureConnection: values[2] as () => unknown,
  });
}

/**
 * Builds route-fixed SQLite roles for tag 02 and tag 03. The configured writer
 * remains caller-owned; every classifier/disclosure is a new read-only,
 * query-only connection holding one fresh BEGIN snapshot.
 */
export function createRegistryPolicyGrantSqliteProviderV12(
  input: RegistryPolicyGrantSqliteProviderInputV12,
): RegistryPolicyGrantSqliteProviderV12 {
  const captured = captureProviderInput(input);
  const configuredWriteDatabase = captured.configuredWriteDatabase;
  const expectedLocation = databaseLocation(configuredWriteDatabase, "configured writer", false);
  assertConfiguredConnection(configuredWriteDatabase, 0n);

  const writeRoleBrand = new WeakSet<object>();
  const classifierFactoryBrand = new WeakSet<object>();
  const classifierRoleBrand = new WeakSet<object>();
  const closedClassifierRoles = new WeakSet<object>();
  const disclosureFactoryBrand = new WeakSet<object>();
  const disclosureRoleBrand = new WeakSet<object>();
  const closedDisclosureRoles = new WeakSet<object>();
  const seenFreshConnections = new WeakSet<DatabaseSync>();

  const reads = prepareReadStatements(configuredWriteDatabase);
  const selectVerifier = bigintStatement(configuredWriteDatabase, SELECT_REQUEST_KEY_VERIFIER_SQL);
  const insertProfile = bigintStatement(configuredWriteDatabase, INSERT_REQUEST_KEY_PROFILE_SQL);
  const insertOrgOperation = bigintStatement(configuredWriteDatabase, INSERT_ORG_ADMIN_GRANT_OPERATION_SQL);
  const insertAgentOperation = bigintStatement(configuredWriteDatabase, INSERT_AGENT_ADMIN_GRANT_OPERATION_SQL);
  const insertOrgAssertion = bigintStatement(configuredWriteDatabase, INSERT_ORG_ADMIN_GRANT_ASSERTION_SQL);
  const insertAgentAssertion = bigintStatement(configuredWriteDatabase, INSERT_AGENT_ADMIN_GRANT_ASSERTION_SQL);
  const insertOrgAudit = bigintStatement(configuredWriteDatabase, INSERT_ORG_ADMIN_GRANT_AUDIT_SQL);
  const insertAgentAudit = bigintStatement(configuredWriteDatabase, INSERT_AGENT_ADMIN_GRANT_AUDIT_SQL);
  const insertOrgSelector = bigintStatement(configuredWriteDatabase, INSERT_ORG_ADMIN_GRANT_SELECTOR_SQL);
  const updateOrgSelector = bigintStatement(configuredWriteDatabase, UPDATE_ORG_ADMIN_GRANT_SELECTOR_SQL);
  const insertAgentSelector = bigintStatement(configuredWriteDatabase, INSERT_AGENT_ADMIN_GRANT_SELECTOR_SQL);
  const updateAgentSelector = bigintStatement(configuredWriteDatabase, UPDATE_AGENT_ADMIN_GRANT_SELECTOR_SQL);
  const insertOrgRevision = bigintStatement(configuredWriteDatabase, INSERT_ORG_ADMIN_GRANT_REVISION_SQL);
  const insertAgentRevision = bigintStatement(configuredWriteDatabase, INSERT_AGENT_ADMIN_GRANT_REVISION_SQL);

  const assertWriteReceiver = (receiver: unknown): void => {
    assertReceiver(writeRoleBrand, receiver, "policy-grant configured-write role");
  };
  const assertTransaction = (): void => assertWriteTransaction(configuredWriteDatabase);

  const writeRole = objectCreate(null) as RegistryPolicyGrantConfiguredWriteRoleV12;
  objectDefineProperties(writeRole, {
    beginImmediate: {
      enumerable: true,
      value: function beginImmediate(this: RegistryPolicyGrantConfiguredWriteRoleV12): void {
        assertWriteReceiver(this);
        if (configuredWriteDatabase.isTransaction) fail("configured writer already has a transaction");
        configuredWriteDatabase.exec("BEGIN IMMEDIATE");
      },
    },
    commit: {
      enumerable: true,
      value: function commit(this: RegistryPolicyGrantConfiguredWriteRoleV12): void {
        assertWriteReceiver(this);
        if (!configuredWriteDatabase.isTransaction) fail("configured writer has no transaction to commit");
        configuredWriteDatabase.exec("COMMIT");
      },
    },
    rollback: {
      enumerable: true,
      value: function rollback(this: RegistryPolicyGrantConfiguredWriteRoleV12): void {
        assertWriteReceiver(this);
        if (!configuredWriteDatabase.isTransaction) fail("configured writer has no transaction to roll back");
        configuredWriteDatabase.exec("ROLLBACK");
      },
    },
    isTransactionOpen: {
      enumerable: true,
      value: function isTransactionOpen(this: RegistryPolicyGrantConfiguredWriteRoleV12): boolean {
        assertWriteReceiver(this);
        return configuredWriteDatabase.isTransaction;
      },
    },
    selectOrgAdminGrantAdmission: {
      enumerable: true,
      value: function selectOrgAdminGrantAdmission(
        this: RegistryPolicyGrantConfiguredWriteRoleV12,
        request: RegistryAuthenticatedRequestContextV12,
        servicePrincipalId: string,
        grantInput: RegistrySetOrgAdminActionGrantInputV12,
      ): RegistryOrgAdminGrantAdmissionV12 {
        assertWriteReceiver(this);
        return readOrgAdmission(reads.orgAdmission, request, servicePrincipalId, grantInput);
      },
    },
    selectAgentAdminGrantAdmission: {
      enumerable: true,
      value: function selectAgentAdminGrantAdmission(
        this: RegistryPolicyGrantConfiguredWriteRoleV12,
        request: RegistryAuthenticatedRequestContextV12,
        servicePrincipalId: string,
        grantInput: RegistrySetAgentAdminActionGrantInputV12,
      ): RegistryAgentAdminGrantAdmissionV12 {
        assertWriteReceiver(this);
        return readAgentAdmission(reads.agentAdmission, request, servicePrincipalId, grantInput);
      },
    },
    selectRegistryRequestKeyVerifier: {
      enumerable: true,
      value: function selectRegistryRequestKeyVerifier(
        this: RegistryPolicyGrantConfiguredWriteRoleV12,
        orgId: string,
        applicationId: string,
        installationId: string,
      ): Uint8Array | null {
        assertWriteReceiver(this);
        const value = selectVerifier.get(
          requireText(orgId, 1, 1_024, "profile organization id"),
          requireText(applicationId, 1, 1_024, "profile application id"),
          requirePlatformId(installationId, "ins_", "profile installation id"),
        );
        if (value === undefined) return null;
        const row = exactRow(value, ["registry_request_key_verifier"], "request-key profile row");
        return copyBytes(row.registry_request_key_verifier, 32, 32, "request-key verifier");
      },
    },
    insertRegistryRequestKeyProfile: {
      enumerable: true,
      value: function insertRegistryRequestKeyProfile(
        this: RegistryPolicyGrantConfiguredWriteRoleV12,
        orgId: string,
        applicationId: string,
        installationId: string,
        verifier: Uint8Array,
        servicePrincipalId: string,
        traceId: string,
      ): void {
        assertWriteReceiver(this); assertTransaction();
        insertProfile.run(
          requireText(orgId, 1, 1_024, "profile organization id"),
          requireText(applicationId, 1, 1_024, "profile application id"),
          requirePlatformId(installationId, "ins_", "profile installation id"),
          copyBytes(verifier, 32, 32, "request-key verifier"),
          requireText(servicePrincipalId, 1, 1_024, "profile service-principal id"),
          requirePlatformId(traceId, "trc_", "profile trace id"),
        );
      },
    },
    selectOrgAdminGrantIdOccupancy: {
      enumerable: true,
      value: function selectOrgAdminGrantIdOccupancy(
        this: RegistryPolicyGrantConfiguredWriteRoleV12,
        ids: RegistryPolicyGrantIdentifiersV12,
      ): RegistryPolicyGrantIdOccupancyV12 {
        assertWriteReceiver(this);
        return readOccupancy(reads.orgOccupancy, ids);
      },
    },
    selectAgentAdminGrantIdOccupancy: {
      enumerable: true,
      value: function selectAgentAdminGrantIdOccupancy(
        this: RegistryPolicyGrantConfiguredWriteRoleV12,
        ids: RegistryPolicyGrantIdentifiersV12,
      ): RegistryPolicyGrantIdOccupancyV12 {
        assertWriteReceiver(this);
        return readOccupancy(reads.agentOccupancy, ids);
      },
    },
    selectOrgAdminGrantGraph: {
      enumerable: true,
      value: function selectOrgAdminGrantGraph(
        this: RegistryPolicyGrantConfiguredWriteRoleV12,
        operationId: string,
      ): RegistryStoredOrgAdminGrantGraphV12 | null {
        assertWriteReceiver(this);
        return readOrgGraph(reads.orgGraph, operationId);
      },
    },
    selectAgentAdminGrantGraph: {
      enumerable: true,
      value: function selectAgentAdminGrantGraph(
        this: RegistryPolicyGrantConfiguredWriteRoleV12,
        operationId: string,
      ): RegistryStoredAgentAdminGrantGraphV12 | null {
        assertWriteReceiver(this);
        return readAgentGraph(reads.agentGraph, operationId);
      },
    },
    insertOrgAdminGrantOperation: {
      enumerable: true,
      value: function insertOrgAdminGrantOperation(
        this: RegistryPolicyGrantConfiguredWriteRoleV12,
        value: RegistryOrgAdminGrantOperationInsertV12,
      ): bigint {
        assertWriteReceiver(this); assertTransaction();
        const operation = validateOrgOperation(value);
        const rowValue = insertOrgOperation.get(
          operation.operationId, operation.orgId, operation.applicationId, operation.installationId,
          operation.authSessionId, operation.actorId,
          copyBytes(operation.canonicalRequestBytes, 1, 67_108_864, "canonical request bytes"),
          copyBytes(operation.canonicalRequestDigest, 32, 32, "canonical request digest"),
          operation.assertionId, operation.auditEventId, operation.traceId,
          operation.executorServicePrincipalId, operation.issuedAtMs, operation.expiresAtMs,
          operation.targetAction, operation.subjectKind, operation.subjectIssuer, operation.subjectId,
          operation.desiredStatus, operation.expectedRevision, operation.resultingRevision,
          operation.operationId,
        );
        const row = exactRow(rowValue, ["committed_at_ms"], "organization operation INSERT row");
        return requireInt64(row.committed_at_ms, "operation commit time");
      },
    },
    insertAgentAdminGrantOperation: {
      enumerable: true,
      value: function insertAgentAdminGrantOperation(
        this: RegistryPolicyGrantConfiguredWriteRoleV12,
        value: RegistryAgentAdminGrantOperationInsertV12,
      ): bigint {
        assertWriteReceiver(this); assertTransaction();
        const operation = validateAgentOperation(value);
        const rowValue = insertAgentOperation.get(
          operation.operationId, operation.orgId, operation.applicationId, operation.installationId,
          operation.authSessionId, operation.actorId,
          copyBytes(operation.canonicalRequestBytes, 1, 67_108_864, "canonical request bytes"),
          copyBytes(operation.canonicalRequestDigest, 32, 32, "canonical request digest"),
          operation.assertionId, operation.auditEventId, operation.traceId,
          operation.executorServicePrincipalId, operation.issuedAtMs, operation.expiresAtMs,
          operation.agentId, operation.targetAction, operation.subjectKind, operation.subjectIssuer,
          operation.subjectId, operation.desiredStatus, operation.expectedRevision,
          operation.resultingRevision, operation.operationId,
        );
        const row = exactRow(rowValue, ["committed_at_ms"], "Agent operation INSERT row");
        return requireInt64(row.committed_at_ms, "operation commit time");
      },
    },
    insertOrgAdminGrantAssertion: {
      enumerable: true,
      value: function insertOrgAdminGrantAssertion(
        this: RegistryPolicyGrantConfiguredWriteRoleV12,
        fact: RegistryOrgAdminGrantCommittedFactV12,
      ): void {
        assertWriteReceiver(this); assertTransaction();
        const operation = validateOrgOperation(fact.operation);
        insertOrgAssertion.run(
          operation.assertionId, operation.orgId, operation.authSessionId, operation.actorId,
          operation.operationId, requireSubjectKind(fact.matchedSubjectKind),
          requireText(fact.matchedSubjectIssuer, 0, 1_024, "matched subject issuer"),
          requireText(fact.matchedSubjectId, 1, 1_024, "matched subject id"),
          requireInt64(fact.authorizationRevision, "authorization revision", 1n),
          operation.expectedRevision, operation.traceId, operation.expiresAtMs,
          requireInt64(fact.committedAtMs, "assertion creation time"),
        );
      },
    },
    insertAgentAdminGrantAssertion: {
      enumerable: true,
      value: function insertAgentAdminGrantAssertion(
        this: RegistryPolicyGrantConfiguredWriteRoleV12,
        fact: RegistryAgentAdminGrantCommittedFactV12,
      ): void {
        assertWriteReceiver(this); assertTransaction();
        const operation = validateAgentOperation(fact.operation);
        insertAgentAssertion.run(
          operation.assertionId, operation.orgId, operation.authSessionId, operation.actorId,
          operation.operationId, operation.agentId, requireSubjectKind(fact.matchedSubjectKind),
          requireText(fact.matchedSubjectIssuer, 0, 1_024, "matched subject issuer"),
          requireText(fact.matchedSubjectId, 1, 1_024, "matched subject id"),
          requireInt64(fact.authorizationRevision, "authorization revision", 1n),
          operation.expectedRevision, operation.traceId, operation.expiresAtMs,
          requireInt64(fact.committedAtMs, "assertion creation time"),
        );
      },
    },
    insertOrgAdminGrantAuditEvent: {
      enumerable: true,
      value: function insertOrgAdminGrantAuditEvent(
        this: RegistryPolicyGrantConfiguredWriteRoleV12,
        fact: RegistryOrgAdminGrantCommittedFactV12,
      ): void {
        assertWriteReceiver(this); assertTransaction();
        const operation = validateOrgOperation(fact.operation);
        insertOrgAudit.run(
          operation.auditEventId, operation.assertionId, operation.operationId,
          operation.orgId, operation.actorId, operation.executorServicePrincipalId,
          operation.traceId, requireInt64(fact.committedAtMs, "audit creation time"),
          operation.resultingRevision, operation.targetAction, operation.subjectKind,
          operation.subjectIssuer, operation.subjectId, operation.desiredStatus,
        );
      },
    },
    insertAgentAdminGrantAuditEvent: {
      enumerable: true,
      value: function insertAgentAdminGrantAuditEvent(
        this: RegistryPolicyGrantConfiguredWriteRoleV12,
        fact: RegistryAgentAdminGrantCommittedFactV12,
      ): void {
        assertWriteReceiver(this); assertTransaction();
        const operation = validateAgentOperation(fact.operation);
        insertAgentAudit.run(
          operation.auditEventId, operation.assertionId, operation.operationId,
          operation.orgId, operation.actorId, operation.executorServicePrincipalId,
          operation.traceId, requireInt64(fact.committedAtMs, "audit creation time"),
          operation.resultingRevision, operation.agentId, operation.targetAction,
          operation.subjectKind, operation.subjectIssuer, operation.subjectId,
          operation.desiredStatus,
        );
      },
    },
    insertOrgAdminGrantSelector: {
      enumerable: true,
      value: function insertOrgAdminGrantSelector(
        this: RegistryPolicyGrantConfiguredWriteRoleV12,
        fact: RegistryOrgAdminGrantCommittedFactV12,
      ): void {
        assertWriteReceiver(this); assertTransaction();
        const operation = validateOrgOperation(fact.operation);
        insertOrgSelector.run(
          operation.orgId, operation.targetAction, operation.subjectKind,
          operation.subjectIssuer, operation.subjectId, operation.resultingRevision,
        );
      },
    },
    updateOrgAdminGrantSelector: {
      enumerable: true,
      value: function updateOrgAdminGrantSelector(
        this: RegistryPolicyGrantConfiguredWriteRoleV12,
        fact: RegistryOrgAdminGrantCommittedFactV12,
      ): bigint {
        assertWriteReceiver(this); assertTransaction();
        const operation = validateOrgOperation(fact.operation);
        if (operation.expectedRevision === null) fail("organization selector CAS lacks an expected revision");
        const result = updateOrgSelector.run(
          operation.resultingRevision, operation.orgId, operation.targetAction,
          operation.subjectKind, operation.subjectIssuer, operation.subjectId,
          operation.expectedRevision,
        );
        return requireInt64(result.changes, "organization selector CAS changes");
      },
    },
    insertAgentAdminGrantSelector: {
      enumerable: true,
      value: function insertAgentAdminGrantSelector(
        this: RegistryPolicyGrantConfiguredWriteRoleV12,
        fact: RegistryAgentAdminGrantCommittedFactV12,
      ): void {
        assertWriteReceiver(this); assertTransaction();
        const operation = validateAgentOperation(fact.operation);
        insertAgentSelector.run(
          operation.orgId, operation.agentId, operation.targetAction, operation.subjectKind,
          operation.subjectIssuer, operation.subjectId, operation.resultingRevision,
        );
      },
    },
    updateAgentAdminGrantSelector: {
      enumerable: true,
      value: function updateAgentAdminGrantSelector(
        this: RegistryPolicyGrantConfiguredWriteRoleV12,
        fact: RegistryAgentAdminGrantCommittedFactV12,
      ): bigint {
        assertWriteReceiver(this); assertTransaction();
        const operation = validateAgentOperation(fact.operation);
        if (operation.expectedRevision === null) fail("Agent selector CAS lacks an expected revision");
        const result = updateAgentSelector.run(
          operation.resultingRevision, operation.orgId, operation.agentId,
          operation.targetAction, operation.subjectKind, operation.subjectIssuer,
          operation.subjectId, operation.expectedRevision,
        );
        return requireInt64(result.changes, "Agent selector CAS changes");
      },
    },
    insertOrgAdminGrantRevision: {
      enumerable: true,
      value: function insertOrgAdminGrantRevision(
        this: RegistryPolicyGrantConfiguredWriteRoleV12,
        fact: RegistryOrgAdminGrantCommittedFactV12,
      ): void {
        assertWriteReceiver(this); assertTransaction();
        const operation = validateOrgOperation(fact.operation);
        insertOrgRevision.run(
          operation.orgId, operation.targetAction, operation.subjectKind,
          operation.subjectIssuer, operation.subjectId, operation.resultingRevision,
          operation.desiredStatus, operation.operationId, operation.actorId,
          operation.assertionId, operation.auditEventId, operation.traceId,
          requireInt64(fact.committedAtMs, "revision change time"),
        );
      },
    },
    insertAgentAdminGrantRevision: {
      enumerable: true,
      value: function insertAgentAdminGrantRevision(
        this: RegistryPolicyGrantConfiguredWriteRoleV12,
        fact: RegistryAgentAdminGrantCommittedFactV12,
      ): void {
        assertWriteReceiver(this); assertTransaction();
        const operation = validateAgentOperation(fact.operation);
        insertAgentRevision.run(
          operation.orgId, operation.agentId, operation.targetAction,
          operation.subjectKind, operation.subjectIssuer, operation.subjectId,
          operation.resultingRevision, operation.desiredStatus, operation.operationId,
          operation.actorId, operation.assertionId, operation.auditEventId,
          operation.traceId, requireInt64(fact.committedAtMs, "revision change time"),
        );
      },
    },
  });
  reflectApply(weakSetAdd, writeRoleBrand, [writeRole]);
  objectFreeze(writeRole);

  const classifierFactory = objectCreate(null) as RegistryPolicyGrantFreshClassifierRoleFactoryV12;
  objectDefineProperties(classifierFactory, {
    open: {
      enumerable: true,
      value: function open(
        this: RegistryPolicyGrantFreshClassifierRoleFactoryV12,
      ): RegistryPolicyGrantFreshClassifierRoleV12 {
        assertReceiver(classifierFactoryBrand, this, "policy-grant classifier factory");
        const database = adoptFreshReadConnection(
          captured.openFreshClassifierConnection,
          configuredWriteDatabase,
          expectedLocation,
          seenFreshConnections,
          "policy-grant classifier",
        );
        try {
          database.exec("BEGIN");
          const statements = prepareReadStatements(database);
          const role = objectCreate(null) as RegistryPolicyGrantFreshClassifierRoleV12;
          const check = (receiver: unknown): void => {
            assertReceiver(classifierRoleBrand, receiver, "policy-grant classifier role");
            if (reflectApply(weakSetHas, closedClassifierRoles, [receiver as object]) as boolean) {
              fail("classifier role is closed");
            }
          };
          objectDefineProperties(role, {
            selectOrgAdminGrantAdmission: {
              enumerable: true,
              value: function selectOrgAdminGrantAdmission(
                this: RegistryPolicyGrantFreshClassifierRoleV12,
                request: RegistryAuthenticatedRequestContextV12,
                servicePrincipalId: string,
                grantInput: RegistrySetOrgAdminActionGrantInputV12,
              ): RegistryOrgAdminGrantAdmissionV12 {
                check(this);
                return readOrgAdmission(statements.orgAdmission, request, servicePrincipalId, grantInput);
              },
            },
            selectAgentAdminGrantAdmission: {
              enumerable: true,
              value: function selectAgentAdminGrantAdmission(
                this: RegistryPolicyGrantFreshClassifierRoleV12,
                request: RegistryAuthenticatedRequestContextV12,
                servicePrincipalId: string,
                grantInput: RegistrySetAgentAdminActionGrantInputV12,
              ): RegistryAgentAdminGrantAdmissionV12 {
                check(this);
                return readAgentAdmission(statements.agentAdmission, request, servicePrincipalId, grantInput);
              },
            },
            selectOrgAdminGrantIdOccupancy: {
              enumerable: true,
              value: function selectOrgAdminGrantIdOccupancy(
                this: RegistryPolicyGrantFreshClassifierRoleV12,
                ids: RegistryPolicyGrantIdentifiersV12,
              ): RegistryPolicyGrantIdOccupancyV12 {
                check(this); return readOccupancy(statements.orgOccupancy, ids);
              },
            },
            selectAgentAdminGrantIdOccupancy: {
              enumerable: true,
              value: function selectAgentAdminGrantIdOccupancy(
                this: RegistryPolicyGrantFreshClassifierRoleV12,
                ids: RegistryPolicyGrantIdentifiersV12,
              ): RegistryPolicyGrantIdOccupancyV12 {
                check(this); return readOccupancy(statements.agentOccupancy, ids);
              },
            },
            selectOrgAdminGrantGraph: {
              enumerable: true,
              value: function selectOrgAdminGrantGraph(
                this: RegistryPolicyGrantFreshClassifierRoleV12,
                operationId: string,
              ): RegistryStoredOrgAdminGrantGraphV12 | null {
                check(this); return readOrgGraph(statements.orgGraph, operationId);
              },
            },
            selectAgentAdminGrantGraph: {
              enumerable: true,
              value: function selectAgentAdminGrantGraph(
                this: RegistryPolicyGrantFreshClassifierRoleV12,
                operationId: string,
              ): RegistryStoredAgentAdminGrantGraphV12 | null {
                check(this); return readAgentGraph(statements.agentGraph, operationId);
              },
            },
            close: {
              enumerable: true,
              value: function close(this: RegistryPolicyGrantFreshClassifierRoleV12): void {
                check(this); closeFreshRole(database, closedClassifierRoles, this as object);
              },
            },
          });
          reflectApply(weakSetAdd, classifierRoleBrand, [role]);
          return objectFreeze(role);
        } catch (cause) { cleanupFreshOpenFailure(database, cause); }
      },
    },
  });
  reflectApply(weakSetAdd, classifierFactoryBrand, [classifierFactory]);
  objectFreeze(classifierFactory);

  const disclosureFactory = objectCreate(null) as RegistryPolicyGrantFreshDisclosureRoleFactoryV12;
  objectDefineProperties(disclosureFactory, {
    open: {
      enumerable: true,
      value: function open(
        this: RegistryPolicyGrantFreshDisclosureRoleFactoryV12,
      ): RegistryPolicyGrantFreshDisclosureRoleV12 {
        assertReceiver(disclosureFactoryBrand, this, "policy-grant disclosure factory");
        const database = adoptFreshReadConnection(
          captured.openFreshDisclosureConnection,
          configuredWriteDatabase,
          expectedLocation,
          seenFreshConnections,
          "policy-grant disclosure",
        );
        try {
          database.exec("BEGIN");
          const statements = prepareReadStatements(database);
          const role = objectCreate(null) as RegistryPolicyGrantFreshDisclosureRoleV12;
          const check = (receiver: unknown): void => {
            assertReceiver(disclosureRoleBrand, receiver, "policy-grant disclosure role");
            if (reflectApply(weakSetHas, closedDisclosureRoles, [receiver as object]) as boolean) {
              fail("disclosure role is closed");
            }
          };
          objectDefineProperties(role, {
            selectOrgAdminGrantAdmission: {
              enumerable: true,
              value: function selectOrgAdminGrantAdmission(
                this: RegistryPolicyGrantFreshDisclosureRoleV12,
                request: RegistryAuthenticatedRequestContextV12,
                servicePrincipalId: string,
                grantInput: RegistrySetOrgAdminActionGrantInputV12,
              ): RegistryOrgAdminGrantAdmissionV12 {
                check(this);
                return readOrgAdmission(statements.orgAdmission, request, servicePrincipalId, grantInput);
              },
            },
            selectAgentAdminGrantAdmission: {
              enumerable: true,
              value: function selectAgentAdminGrantAdmission(
                this: RegistryPolicyGrantFreshDisclosureRoleV12,
                request: RegistryAuthenticatedRequestContextV12,
                servicePrincipalId: string,
                grantInput: RegistrySetAgentAdminActionGrantInputV12,
              ): RegistryAgentAdminGrantAdmissionV12 {
                check(this);
                return readAgentAdmission(statements.agentAdmission, request, servicePrincipalId, grantInput);
              },
            },
            selectOrgAdminGrantGraph: {
              enumerable: true,
              value: function selectOrgAdminGrantGraph(
                this: RegistryPolicyGrantFreshDisclosureRoleV12,
                operationId: string,
              ): RegistryStoredOrgAdminGrantGraphV12 | null {
                check(this); return readOrgGraph(statements.orgGraph, operationId);
              },
            },
            selectAgentAdminGrantGraph: {
              enumerable: true,
              value: function selectAgentAdminGrantGraph(
                this: RegistryPolicyGrantFreshDisclosureRoleV12,
                operationId: string,
              ): RegistryStoredAgentAdminGrantGraphV12 | null {
                check(this); return readAgentGraph(statements.agentGraph, operationId);
              },
            },
            close: {
              enumerable: true,
              value: function close(this: RegistryPolicyGrantFreshDisclosureRoleV12): void {
                check(this); closeFreshRole(database, closedDisclosureRoles, this as object);
              },
            },
          });
          reflectApply(weakSetAdd, disclosureRoleBrand, [role]);
          return objectFreeze(role);
        } catch (cause) { cleanupFreshOpenFailure(database, cause); }
      },
    },
  });
  reflectApply(weakSetAdd, disclosureFactoryBrand, [disclosureFactory]);
  objectFreeze(disclosureFactory);

  return frozenRecord([
    ["configuredWriteRole", writeRole],
    ["openFreshClassifierRole", classifierFactory],
    ["openFreshDisclosureRole", disclosureFactory],
  ]);
}
