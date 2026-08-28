import { createHash, randomBytes } from "node:crypto";
import { DatabaseSync, type StatementSync } from "node:sqlite";

import {
  RegistryWriterErrorV12,
  encodeRegistryRandomIdV12,
  type RegistryActorFactIntegrityPortV12,
  type RegistryAuthenticatedRequestAcceptorV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistryAuthenticatedServiceAcceptorV12,
  type RegistryAuthenticatedServiceContextV12,
  type RegistryConversationCreateResultV12,
  type RegistryCreateWebConversationInputV12,
  type RegistryPolicyChangeResultV12,
  type RegistryPreparedWriteResultV12,
  type RegistrySetConversationAgentMembershipInputV12,
  type RegistrySetInteractionActionGrantInputV12,
  type RegistrySetWebConversationStatusInputV12,
  type RegistryVerifiedWriteHandleAcceptorV12,
  type RegistryVerifiedWriteHandleComparisonV12,
  type RegistryWriteHandleIssueRequestV12,
  type RegistryWriteHandleIssuerV12,
  type RegistryWriterErrorCodeV12,
} from "./registry-admin-policy-v12.ts";

export interface RegistryConversationPolicyWriterV12 {
  prepareCreateWebConversation(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateWebConversationInputV12,
  ): RegistryPreparedWriteResultV12;
  commitCreateWebConversation(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateWebConversationInputV12,
    operationHandle: string,
  ): RegistryConversationCreateResultV12;
  prepareSetWebConversationStatus(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetWebConversationStatusInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetWebConversationStatus(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetWebConversationStatusInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareSetConversationAgentMembership(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetConversationAgentMembershipInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetConversationAgentMembership(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetConversationAgentMembershipInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareSetInteractionActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetInteractionActionGrantInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetInteractionActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetInteractionActionGrantInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
}

export interface RegistryConversationPolicySqliteFactoryInputV12 {
  readonly configuredWriterConnection: unknown;
  readonly openFreshClassifierConnection: () => unknown;
  readonly requestContextAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceContextAcceptor: RegistryAuthenticatedServiceAcceptorV12;
  readonly createConversationIssuer: RegistryWriteHandleIssuerV12;
  readonly setConversationStatusIssuer: RegistryWriteHandleIssuerV12;
  readonly setConversationAgentIssuer: RegistryWriteHandleIssuerV12;
  readonly setInteractionGrantIssuer: RegistryWriteHandleIssuerV12;
  readonly writeHandleAcceptor: RegistryVerifiedWriteHandleAcceptorV12;
  readonly actorFactIntegrityPort: RegistryActorFactIntegrityPortV12;
}

const OBJECT_CREATE = Object.create;
const OBJECT_DEFINE_PROPERTY = Object.defineProperty;
const OBJECT_FREEZE = Object.freeze;
const OBJECT_GET_OWN_PROPERTY_DESCRIPTORS = Object.getOwnPropertyDescriptors;
const OBJECT_GET_PROTOTYPE_OF = Object.getPrototypeOf;
const OBJECT_PROTOTYPE = Object.prototype;
const REFLECT_APPLY = Reflect.apply;
const REFLECT_OWN_KEYS = Reflect.ownKeys;
const REGEXP_TEST = RegExp.prototype.test;
const WEAK_SET_ADD = WeakSet.prototype.add;
const WEAK_SET_HAS = WeakSet.prototype.has;
const UINT8_ARRAY_SET = Uint8Array.prototype.set;
const TEXT_ENCODER = new TextEncoder();
const TEXT_ENCODER_ENCODE = TextEncoder.prototype.encode;
const TEXT_DECODER = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
const TEXT_DECODER_DECODE = TextDecoder.prototype.decode;
const BUFFER_FROM = Buffer.from;
const BIGINT_TO_STRING = BigInt.prototype.toString;

const INT64_MAX = 9_223_372_036_854_775_807n;
const HANDLE_TTL_MS = 300_000n;
const PLATFORM_ID = /^[A-Za-z0-9_-]{22}$/;
const POSITIVE_DECIMAL = /^[1-9][0-9]{0,18}$/;
const INTERACTION_ACTIONS = new Set([
  "AGENT_SELECT",
  "SESSION_CREATE",
  "SESSION_LIST",
  "SESSION_OPEN",
  "SESSION_MESSAGE",
  "SESSION_RESUME",
  "SESSION_TREE_NAVIGATION",
]);

type SqlRow = Readonly<Record<string, unknown>>;
type SubjectKind = "ACTOR" | "GROUP" | "ROLE";
type Status = "ACTIVE" | "REVOKED";
type RouteTag = 0x07 | 0x08 | 0x09 | 0x0a;

type CapturedRoute = Readonly<{
  readonly tag: RouteTag;
  readonly requestCanonicalBytes: Uint8Array;
  readonly conversationId: string | null;
  readonly agentId: string | null;
  readonly targetAction: string | null;
  readonly subjectKind: SubjectKind | null;
  readonly subjectIssuer: string | null;
  readonly subjectId: string | null;
  readonly desiredStatus: Status;
  readonly expectedRevision: bigint | null;
}>;

type Admission = Readonly<{
  readonly nowMs: bigint;
  readonly authorityExpiresAtMs: bigint;
  readonly matchedSubjectKind: SubjectKind;
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
  readonly conversationRevision: bigint | null;
  readonly conversationStatus: Status | null;
  readonly agentStatus: Status | null;
  readonly membershipRevision: bigint | null;
  readonly membershipStatus: Status | null;
  readonly targetRevision: bigint | null;
  readonly targetStatus: Status | null;
}>;

type Identifiers = Readonly<{
  readonly operationId: string;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly traceId: string;
  readonly conversationId: string | null;
}>;

type FactIdentity = Readonly<{
  readonly servicePrincipalId: string;
  readonly requestApplicationId: string;
  readonly requestInstallationId: string;
  readonly authorizingAction: "CONVERSATION_MANAGE" | "INTERACTION_POLICY_MANAGE";
  readonly matchedSubjectKind: SubjectKind;
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
  readonly conversationRevision: bigint | null;
  readonly conversationAgentRevision: bigint | null;
  readonly expectedTargetRevision: bigint | null;
  readonly tag: RouteTag;
  readonly conversationId: string;
  readonly agentId: string | null;
  readonly targetAction: string | null;
  readonly subjectKind: SubjectKind | null;
  readonly subjectIssuer: string | null;
  readonly subjectId: string | null;
  readonly desiredStatus: Status | null;
}>;

type VerifiedGraph = Readonly<{
  readonly operationId: string;
  readonly resultingRevision: bigint;
  readonly conversationId: string;
  readonly status: Status;
}>;

const CONVERSATION_CREATE_ADMISSION_SQL = `WITH
args AS MATERIALIZED (
  SELECT ? AS org_id, ? AS application_id, ? AS installation_id,
         ? AS auth_session_id, ? AS actor_id, ? AS provider_issuer,
         ? AS service_principal_id
),
clock AS MATERIALIZED (
  SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms
),
identity AS MATERIALIZED (
  SELECT clock.now_ms,
         min(session.expires_at_ms, session.provider_expires_at_ms) AS authority_expires_at_ms,
         session.issuer, session.org_id, session.application_id, session.installation_id,
         session.auth_session_id, session.actor_id
  FROM args, clock
  JOIN main.web_auth_sessions AS session
    ON session.org_id COLLATE BINARY = args.org_id COLLATE BINARY
   AND session.application_id COLLATE BINARY = args.application_id COLLATE BINARY
   AND session.installation_id COLLATE BINARY = args.installation_id COLLATE BINARY
   AND session.auth_session_id COLLATE BINARY = args.auth_session_id COLLATE BINARY
   AND session.actor_id COLLATE BINARY = args.actor_id COLLATE BINARY
   AND session.issuer COLLATE BINARY = args.provider_issuer COLLATE BINARY
  JOIN main.web_application_installations AS installation
    ON installation.org_id COLLATE BINARY = session.org_id COLLATE BINARY
   AND installation.application_id COLLATE BINARY = session.application_id COLLATE BINARY
   AND installation.installation_id COLLATE BINARY = session.installation_id COLLATE BINARY
  JOIN main.platform_actor_identities AS actor
    ON actor.org_id COLLATE BINARY = session.org_id COLLATE BINARY
   AND actor.actor_id COLLATE BINARY = session.actor_id COLLATE BINARY
   AND actor.issuer COLLATE BINARY = session.issuer COLLATE BINARY
  JOIN main.platform_service_principals AS service
    ON service.service_principal_id COLLATE BINARY = args.service_principal_id COLLATE BINARY
  WHERE session.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND actor.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND session.revoked_at_ms IS NULL AND actor.revoked_at_ms IS NULL
    AND session.created_at_ms <= clock.now_ms
    AND clock.now_ms < session.expires_at_ms
    AND clock.now_ms < session.provider_expires_at_ms
),
candidates(subject_kind, subject_issuer, subject_id, priority) AS MATERIALIZED (
  SELECT 'ACTOR', '', identity.actor_id, 0 FROM identity
  UNION ALL
  SELECT subject.subject_kind, identity.issuer, subject.subject_id,
         CASE subject.subject_kind WHEN 'GROUP' THEN 1 ELSE 2 END
  FROM identity
  JOIN main.web_auth_session_subjects AS subject
    ON subject.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
   AND subject.application_id COLLATE BINARY = identity.application_id COLLATE BINARY
   AND subject.installation_id COLLATE BINARY = identity.installation_id COLLATE BINARY
   AND subject.auth_session_id COLLATE BINARY = identity.auth_session_id COLLATE BINARY
),
chosen AS MATERIALIZED (
  SELECT candidate.subject_kind, candidate.subject_issuer, candidate.subject_id,
         selector.current_revision AS authorization_revision
  FROM candidates AS candidate, identity
  JOIN main.platform_org_admin_action_grants AS selector
    ON selector.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
   AND selector.action COLLATE BINARY = 'CONVERSATION_MANAGE' COLLATE BINARY
   AND selector.subject_kind COLLATE BINARY = candidate.subject_kind COLLATE BINARY
   AND selector.subject_issuer COLLATE BINARY = candidate.subject_issuer COLLATE BINARY
   AND selector.subject_id COLLATE BINARY = candidate.subject_id COLLATE BINARY
  JOIN main.platform_org_admin_action_grant_revisions AS revision
    ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
   AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
   AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
   AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
   AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
   AND revision.revision = selector.current_revision
   AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
   AND revision.changed_at_ms <= identity.now_ms
  ORDER BY candidate.priority, candidate.subject_issuer COLLATE BINARY,
           candidate.subject_id COLLATE BINARY
  LIMIT 1
)
SELECT clock.now_ms,
       (SELECT count(*) FROM identity) AS identity_count,
       (SELECT authority_expires_at_ms FROM identity) AS authority_expires_at_ms,
       (SELECT subject_kind FROM chosen) AS matched_subject_kind,
       (SELECT subject_issuer FROM chosen) AS matched_subject_issuer,
       (SELECT subject_id FROM chosen) AS matched_subject_id,
       (SELECT authorization_revision FROM chosen) AS authorization_revision
FROM clock`;

const CONVERSATION_STATUS_ADMISSION_SQL = `WITH
args AS MATERIALIZED (
  SELECT ? AS org_id, ? AS application_id, ? AS installation_id,
         ? AS auth_session_id, ? AS actor_id, ? AS provider_issuer,
         ? AS service_principal_id, ? AS conversation_id
),
clock AS MATERIALIZED (
  SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms
),
identity AS MATERIALIZED (
  SELECT clock.now_ms,
         min(session.expires_at_ms, session.provider_expires_at_ms) AS authority_expires_at_ms,
         session.issuer, session.org_id, session.application_id, session.installation_id,
         session.auth_session_id, session.actor_id
  FROM args, clock
  JOIN main.web_auth_sessions AS session
    ON session.org_id COLLATE BINARY = args.org_id COLLATE BINARY
   AND session.application_id COLLATE BINARY = args.application_id COLLATE BINARY
   AND session.installation_id COLLATE BINARY = args.installation_id COLLATE BINARY
   AND session.auth_session_id COLLATE BINARY = args.auth_session_id COLLATE BINARY
   AND session.actor_id COLLATE BINARY = args.actor_id COLLATE BINARY
   AND session.issuer COLLATE BINARY = args.provider_issuer COLLATE BINARY
  JOIN main.web_application_installations AS installation
    ON installation.org_id COLLATE BINARY = session.org_id COLLATE BINARY
   AND installation.application_id COLLATE BINARY = session.application_id COLLATE BINARY
   AND installation.installation_id COLLATE BINARY = session.installation_id COLLATE BINARY
  JOIN main.platform_actor_identities AS actor
    ON actor.org_id COLLATE BINARY = session.org_id COLLATE BINARY
   AND actor.actor_id COLLATE BINARY = session.actor_id COLLATE BINARY
   AND actor.issuer COLLATE BINARY = session.issuer COLLATE BINARY
  JOIN main.platform_service_principals AS service
    ON service.service_principal_id COLLATE BINARY = args.service_principal_id COLLATE BINARY
  WHERE session.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND actor.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND session.revoked_at_ms IS NULL AND actor.revoked_at_ms IS NULL
    AND session.created_at_ms <= clock.now_ms
    AND clock.now_ms < session.expires_at_ms
    AND clock.now_ms < session.provider_expires_at_ms
),
candidates(subject_kind, subject_issuer, subject_id, priority) AS MATERIALIZED (
  SELECT 'ACTOR', '', identity.actor_id, 0 FROM identity
  UNION ALL
  SELECT subject.subject_kind, identity.issuer, subject.subject_id,
         CASE subject.subject_kind WHEN 'GROUP' THEN 1 ELSE 2 END
  FROM identity
  JOIN main.web_auth_session_subjects AS subject
    ON subject.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
   AND subject.application_id COLLATE BINARY = identity.application_id COLLATE BINARY
   AND subject.installation_id COLLATE BINARY = identity.installation_id COLLATE BINARY
   AND subject.auth_session_id COLLATE BINARY = identity.auth_session_id COLLATE BINARY
),
chosen AS MATERIALIZED (
  SELECT candidate.subject_kind, candidate.subject_issuer, candidate.subject_id,
         selector.current_revision AS authorization_revision
  FROM candidates AS candidate, identity
  JOIN main.platform_org_admin_action_grants AS selector
    ON selector.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
   AND selector.action COLLATE BINARY = 'CONVERSATION_MANAGE' COLLATE BINARY
   AND selector.subject_kind COLLATE BINARY = candidate.subject_kind COLLATE BINARY
   AND selector.subject_issuer COLLATE BINARY = candidate.subject_issuer COLLATE BINARY
   AND selector.subject_id COLLATE BINARY = candidate.subject_id COLLATE BINARY
  JOIN main.platform_org_admin_action_grant_revisions AS revision
    ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
   AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
   AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
   AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
   AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
   AND revision.revision = selector.current_revision
   AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
   AND revision.changed_at_ms <= identity.now_ms
  ORDER BY candidate.priority, candidate.subject_issuer COLLATE BINARY,
           candidate.subject_id COLLATE BINARY
  LIMIT 1
),
target AS MATERIALIZED (
  SELECT selector.current_revision, revision.status
  FROM args
  JOIN main.web_conversations AS selector
    ON selector.org_id COLLATE BINARY = args.org_id COLLATE BINARY
   AND selector.application_id COLLATE BINARY = args.application_id COLLATE BINARY
   AND selector.installation_id COLLATE BINARY = args.installation_id COLLATE BINARY
   AND selector.conversation_id COLLATE BINARY = args.conversation_id COLLATE BINARY
  JOIN main.web_conversation_revisions AS revision
    ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = selector.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = selector.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = selector.conversation_id COLLATE BINARY
   AND revision.revision = selector.current_revision
)
SELECT clock.now_ms,
       (SELECT count(*) FROM identity) AS identity_count,
       (SELECT authority_expires_at_ms FROM identity) AS authority_expires_at_ms,
       (SELECT subject_kind FROM chosen) AS matched_subject_kind,
       (SELECT subject_issuer FROM chosen) AS matched_subject_issuer,
       (SELECT subject_id FROM chosen) AS matched_subject_id,
       (SELECT authorization_revision FROM chosen) AS authorization_revision,
       (SELECT count(*) FROM target) AS target_count,
       (SELECT current_revision FROM target) AS target_current_revision,
       (SELECT status FROM target) AS target_status
FROM clock`;

const MEMBERSHIP_ADMISSION_SQL = `WITH
args AS MATERIALIZED (
  SELECT ? AS org_id, ? AS application_id, ? AS installation_id,
         ? AS auth_session_id, ? AS actor_id, ? AS provider_issuer,
         ? AS service_principal_id, ? AS conversation_id, ? AS agent_id
),
clock AS MATERIALIZED (
  SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms
),
identity AS MATERIALIZED (
  SELECT clock.now_ms,
         min(session.expires_at_ms, session.provider_expires_at_ms) AS authority_expires_at_ms,
         session.issuer, session.org_id, session.application_id, session.installation_id,
         session.auth_session_id, session.actor_id
  FROM args, clock
  JOIN main.web_auth_sessions AS session
    ON session.org_id COLLATE BINARY = args.org_id COLLATE BINARY
   AND session.application_id COLLATE BINARY = args.application_id COLLATE BINARY
   AND session.installation_id COLLATE BINARY = args.installation_id COLLATE BINARY
   AND session.auth_session_id COLLATE BINARY = args.auth_session_id COLLATE BINARY
   AND session.actor_id COLLATE BINARY = args.actor_id COLLATE BINARY
   AND session.issuer COLLATE BINARY = args.provider_issuer COLLATE BINARY
  JOIN main.web_application_installations AS installation
    ON installation.org_id COLLATE BINARY = session.org_id COLLATE BINARY
   AND installation.application_id COLLATE BINARY = session.application_id COLLATE BINARY
   AND installation.installation_id COLLATE BINARY = session.installation_id COLLATE BINARY
  JOIN main.platform_actor_identities AS actor
    ON actor.org_id COLLATE BINARY = session.org_id COLLATE BINARY
   AND actor.actor_id COLLATE BINARY = session.actor_id COLLATE BINARY
   AND actor.issuer COLLATE BINARY = session.issuer COLLATE BINARY
  JOIN main.platform_service_principals AS service
    ON service.service_principal_id COLLATE BINARY = args.service_principal_id COLLATE BINARY
  WHERE session.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND actor.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND session.revoked_at_ms IS NULL AND actor.revoked_at_ms IS NULL
    AND session.created_at_ms <= clock.now_ms
    AND clock.now_ms < session.expires_at_ms
    AND clock.now_ms < session.provider_expires_at_ms
),
candidates(subject_kind, subject_issuer, subject_id, priority) AS MATERIALIZED (
  SELECT 'ACTOR', '', identity.actor_id, 0 FROM identity
  UNION ALL
  SELECT subject.subject_kind, identity.issuer, subject.subject_id,
         CASE subject.subject_kind WHEN 'GROUP' THEN 1 ELSE 2 END
  FROM identity
  JOIN main.web_auth_session_subjects AS subject
    ON subject.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
   AND subject.application_id COLLATE BINARY = identity.application_id COLLATE BINARY
   AND subject.installation_id COLLATE BINARY = identity.installation_id COLLATE BINARY
   AND subject.auth_session_id COLLATE BINARY = identity.auth_session_id COLLATE BINARY
),
chosen AS MATERIALIZED (
  SELECT candidate.subject_kind, candidate.subject_issuer, candidate.subject_id,
         selector.current_revision AS authorization_revision
  FROM candidates AS candidate, identity, args
  JOIN main.platform_agent_admin_action_grants AS selector
    ON selector.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
   AND selector.agent_id COLLATE BINARY = args.agent_id COLLATE BINARY
   AND selector.action COLLATE BINARY = 'INTERACTION_POLICY_MANAGE' COLLATE BINARY
   AND selector.subject_kind COLLATE BINARY = candidate.subject_kind COLLATE BINARY
   AND selector.subject_issuer COLLATE BINARY = candidate.subject_issuer COLLATE BINARY
   AND selector.subject_id COLLATE BINARY = candidate.subject_id COLLATE BINARY
  JOIN main.platform_agent_admin_action_grant_revisions AS revision
    ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
   AND revision.agent_id COLLATE BINARY = selector.agent_id COLLATE BINARY
   AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
   AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
   AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
   AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
   AND revision.revision = selector.current_revision
   AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
   AND revision.changed_at_ms <= identity.now_ms
  ORDER BY candidate.priority, candidate.subject_issuer COLLATE BINARY,
           candidate.subject_id COLLATE BINARY
  LIMIT 1
),
conversation AS MATERIALIZED (
  SELECT selector.current_revision, revision.status
  FROM args
  JOIN main.web_conversations AS selector
    ON selector.org_id COLLATE BINARY = args.org_id COLLATE BINARY
   AND selector.application_id COLLATE BINARY = args.application_id COLLATE BINARY
   AND selector.installation_id COLLATE BINARY = args.installation_id COLLATE BINARY
   AND selector.conversation_id COLLATE BINARY = args.conversation_id COLLATE BINARY
  JOIN main.web_conversation_revisions AS revision
    ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = selector.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = selector.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = selector.conversation_id COLLATE BINARY
   AND revision.revision = selector.current_revision
),
agent AS MATERIALIZED (
  SELECT status FROM args JOIN main.platform_agents AS agent
    ON agent.org_id COLLATE BINARY = args.org_id COLLATE BINARY
   AND agent.agent_id COLLATE BINARY = args.agent_id COLLATE BINARY
),
target AS MATERIALIZED (
  SELECT selector.current_revision, revision.status
  FROM args
  JOIN main.web_conversation_agents AS selector
    ON selector.org_id COLLATE BINARY = args.org_id COLLATE BINARY
   AND selector.application_id COLLATE BINARY = args.application_id COLLATE BINARY
   AND selector.installation_id COLLATE BINARY = args.installation_id COLLATE BINARY
   AND selector.conversation_id COLLATE BINARY = args.conversation_id COLLATE BINARY
   AND selector.agent_id COLLATE BINARY = args.agent_id COLLATE BINARY
  JOIN main.web_conversation_agent_revisions AS revision
    ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = selector.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = selector.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = selector.conversation_id COLLATE BINARY
   AND revision.agent_id COLLATE BINARY = selector.agent_id COLLATE BINARY
   AND revision.revision = selector.current_revision
)
SELECT clock.now_ms,
       (SELECT count(*) FROM identity) AS identity_count,
       (SELECT authority_expires_at_ms FROM identity) AS authority_expires_at_ms,
       (SELECT subject_kind FROM chosen) AS matched_subject_kind,
       (SELECT subject_issuer FROM chosen) AS matched_subject_issuer,
       (SELECT subject_id FROM chosen) AS matched_subject_id,
       (SELECT authorization_revision FROM chosen) AS authorization_revision,
       (SELECT count(*) FROM conversation) AS conversation_count,
       (SELECT current_revision FROM conversation) AS conversation_revision,
       (SELECT status FROM conversation) AS conversation_status,
       (SELECT count(*) FROM agent) AS agent_count,
       (SELECT status FROM agent) AS agent_status,
       (SELECT count(*) FROM target) AS target_count,
       (SELECT current_revision FROM target) AS target_current_revision,
       (SELECT status FROM target) AS target_status
FROM clock`;

const INTERACTION_GRANT_ADMISSION_SQL = `WITH
args AS MATERIALIZED (
  SELECT ? AS org_id, ? AS application_id, ? AS installation_id,
         ? AS auth_session_id, ? AS actor_id, ? AS provider_issuer,
         ? AS service_principal_id, ? AS conversation_id, ? AS agent_id,
         ? AS target_action, ? AS target_subject_kind,
         ? AS target_subject_issuer, ? AS target_subject_id
),
clock AS MATERIALIZED (
  SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms
),
identity AS MATERIALIZED (
  SELECT clock.now_ms,
         min(session.expires_at_ms, session.provider_expires_at_ms) AS authority_expires_at_ms,
         session.issuer, session.org_id, session.application_id, session.installation_id,
         session.auth_session_id, session.actor_id
  FROM args, clock
  JOIN main.web_auth_sessions AS session
    ON session.org_id COLLATE BINARY = args.org_id COLLATE BINARY
   AND session.application_id COLLATE BINARY = args.application_id COLLATE BINARY
   AND session.installation_id COLLATE BINARY = args.installation_id COLLATE BINARY
   AND session.auth_session_id COLLATE BINARY = args.auth_session_id COLLATE BINARY
   AND session.actor_id COLLATE BINARY = args.actor_id COLLATE BINARY
   AND session.issuer COLLATE BINARY = args.provider_issuer COLLATE BINARY
  JOIN main.web_application_installations AS installation
    ON installation.org_id COLLATE BINARY = session.org_id COLLATE BINARY
   AND installation.application_id COLLATE BINARY = session.application_id COLLATE BINARY
   AND installation.installation_id COLLATE BINARY = session.installation_id COLLATE BINARY
  JOIN main.platform_actor_identities AS actor
    ON actor.org_id COLLATE BINARY = session.org_id COLLATE BINARY
   AND actor.actor_id COLLATE BINARY = session.actor_id COLLATE BINARY
   AND actor.issuer COLLATE BINARY = session.issuer COLLATE BINARY
  JOIN main.platform_service_principals AS service
    ON service.service_principal_id COLLATE BINARY = args.service_principal_id COLLATE BINARY
  WHERE session.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND actor.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND session.revoked_at_ms IS NULL AND actor.revoked_at_ms IS NULL
    AND session.created_at_ms <= clock.now_ms
    AND clock.now_ms < session.expires_at_ms
    AND clock.now_ms < session.provider_expires_at_ms
),
candidates(subject_kind, subject_issuer, subject_id, priority) AS MATERIALIZED (
  SELECT 'ACTOR', '', identity.actor_id, 0 FROM identity
  UNION ALL
  SELECT subject.subject_kind, identity.issuer, subject.subject_id,
         CASE subject.subject_kind WHEN 'GROUP' THEN 1 ELSE 2 END
  FROM identity
  JOIN main.web_auth_session_subjects AS subject
    ON subject.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
   AND subject.application_id COLLATE BINARY = identity.application_id COLLATE BINARY
   AND subject.installation_id COLLATE BINARY = identity.installation_id COLLATE BINARY
   AND subject.auth_session_id COLLATE BINARY = identity.auth_session_id COLLATE BINARY
),
chosen AS MATERIALIZED (
  SELECT candidate.subject_kind, candidate.subject_issuer, candidate.subject_id,
         selector.current_revision AS authorization_revision
  FROM candidates AS candidate, identity, args
  JOIN main.platform_agent_admin_action_grants AS selector
    ON selector.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
   AND selector.agent_id COLLATE BINARY = args.agent_id COLLATE BINARY
   AND selector.action COLLATE BINARY = 'INTERACTION_POLICY_MANAGE' COLLATE BINARY
   AND selector.subject_kind COLLATE BINARY = candidate.subject_kind COLLATE BINARY
   AND selector.subject_issuer COLLATE BINARY = candidate.subject_issuer COLLATE BINARY
   AND selector.subject_id COLLATE BINARY = candidate.subject_id COLLATE BINARY
  JOIN main.platform_agent_admin_action_grant_revisions AS revision
    ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
   AND revision.agent_id COLLATE BINARY = selector.agent_id COLLATE BINARY
   AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
   AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
   AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
   AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
   AND revision.revision = selector.current_revision
   AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
   AND revision.changed_at_ms <= identity.now_ms
  ORDER BY candidate.priority, candidate.subject_issuer COLLATE BINARY,
           candidate.subject_id COLLATE BINARY
  LIMIT 1
),
conversation AS MATERIALIZED (
  SELECT selector.current_revision, revision.status
  FROM args
  JOIN main.web_conversations AS selector
    ON selector.org_id COLLATE BINARY = args.org_id COLLATE BINARY
   AND selector.application_id COLLATE BINARY = args.application_id COLLATE BINARY
   AND selector.installation_id COLLATE BINARY = args.installation_id COLLATE BINARY
   AND selector.conversation_id COLLATE BINARY = args.conversation_id COLLATE BINARY
  JOIN main.web_conversation_revisions AS revision
    ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = selector.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = selector.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = selector.conversation_id COLLATE BINARY
   AND revision.revision = selector.current_revision
),
agent AS MATERIALIZED (
  SELECT status FROM args JOIN main.platform_agents AS agent
    ON agent.org_id COLLATE BINARY = args.org_id COLLATE BINARY
   AND agent.agent_id COLLATE BINARY = args.agent_id COLLATE BINARY
),
membership AS MATERIALIZED (
  SELECT selector.current_revision, revision.status
  FROM args
  JOIN main.web_conversation_agents AS selector
    ON selector.org_id COLLATE BINARY = args.org_id COLLATE BINARY
   AND selector.application_id COLLATE BINARY = args.application_id COLLATE BINARY
   AND selector.installation_id COLLATE BINARY = args.installation_id COLLATE BINARY
   AND selector.conversation_id COLLATE BINARY = args.conversation_id COLLATE BINARY
   AND selector.agent_id COLLATE BINARY = args.agent_id COLLATE BINARY
  JOIN main.web_conversation_agent_revisions AS revision
    ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = selector.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = selector.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = selector.conversation_id COLLATE BINARY
   AND revision.agent_id COLLATE BINARY = selector.agent_id COLLATE BINARY
   AND revision.revision = selector.current_revision
),
target AS MATERIALIZED (
  SELECT selector.current_revision, revision.status
  FROM args
  JOIN main.web_interaction_action_grants AS selector
    ON selector.org_id COLLATE BINARY = args.org_id COLLATE BINARY
   AND selector.application_id COLLATE BINARY = args.application_id COLLATE BINARY
   AND selector.installation_id COLLATE BINARY = args.installation_id COLLATE BINARY
   AND selector.conversation_id COLLATE BINARY = args.conversation_id COLLATE BINARY
   AND selector.agent_id COLLATE BINARY = args.agent_id COLLATE BINARY
   AND selector.action COLLATE BINARY = args.target_action COLLATE BINARY
   AND selector.subject_kind COLLATE BINARY = args.target_subject_kind COLLATE BINARY
   AND selector.subject_issuer COLLATE BINARY = args.target_subject_issuer COLLATE BINARY
   AND selector.subject_id COLLATE BINARY = args.target_subject_id COLLATE BINARY
  JOIN main.web_interaction_action_grant_revisions AS revision
    ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = selector.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = selector.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = selector.conversation_id COLLATE BINARY
   AND revision.agent_id COLLATE BINARY = selector.agent_id COLLATE BINARY
   AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
   AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
   AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
   AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
   AND revision.revision = selector.current_revision
)
SELECT clock.now_ms,
       (SELECT count(*) FROM identity) AS identity_count,
       (SELECT authority_expires_at_ms FROM identity) AS authority_expires_at_ms,
       (SELECT subject_kind FROM chosen) AS matched_subject_kind,
       (SELECT subject_issuer FROM chosen) AS matched_subject_issuer,
       (SELECT subject_id FROM chosen) AS matched_subject_id,
       (SELECT authorization_revision FROM chosen) AS authorization_revision,
       (SELECT count(*) FROM conversation) AS conversation_count,
       (SELECT current_revision FROM conversation) AS conversation_revision,
       (SELECT status FROM conversation) AS conversation_status,
       (SELECT count(*) FROM agent) AS agent_count,
       (SELECT status FROM agent) AS agent_status,
       (SELECT count(*) FROM membership) AS membership_count,
       (SELECT current_revision FROM membership) AS membership_revision,
       (SELECT status FROM membership) AS membership_status,
       (SELECT count(*) FROM target) AS target_count,
       (SELECT current_revision FROM target) AS target_current_revision,
       (SELECT status FROM target) AS target_status
FROM clock`;

const ID_OCCUPANCY_SQL = `SELECT
  (SELECT count(*) FROM main.web_registry_write_operations
    WHERE operation_id COLLATE BINARY = ? COLLATE BINARY) AS operation_id_count,
  (SELECT count(*) FROM main.platform_actor_assertions
    WHERE assertion_id COLLATE BINARY = ? COLLATE BINARY) AS assertion_id_count,
  (SELECT count(*) FROM main.platform_actor_audit_events
    WHERE audit_event_id COLLATE BINARY = ? COLLATE BINARY) AS audit_event_id_count,
  (SELECT count(*) FROM main.web_registry_write_operations
    WHERE trace_id COLLATE BINARY = ? COLLATE BINARY) AS trace_id_count,
  (SELECT count(*) FROM main.web_conversations
    WHERE org_id COLLATE BINARY = ? COLLATE BINARY
      AND application_id COLLATE BINARY = ? COLLATE BINARY
      AND installation_id COLLATE BINARY = ? COLLATE BINARY
      AND conversation_id COLLATE BINARY = ? COLLATE BINARY) AS conversation_id_count`;

const CONVERSATION_GRAPH_SQL = `SELECT
  operation.*, assertion.action AS assertion_action,
  assertion.org_id AS assertion_org_id,
  assertion.auth_session_id AS assertion_auth_session_id,
  assertion.actor_id AS assertion_actor_id,
  assertion.write_operation_id AS assertion_operation_id,
  assertion.authorization_plane, assertion.authorizing_action AS assertion_authorizing_action,
  assertion.application_id AS assertion_application_id,
  assertion.installation_id AS assertion_installation_id,
  assertion.conversation_id AS assertion_conversation_id,
  assertion.agent_id AS assertion_agent_id,
  assertion.session_id AS assertion_session_id,
  assertion.matched_subject_kind, assertion.matched_subject_issuer,
  assertion.matched_subject_id, assertion.authorization_revision,
  assertion.conversation_revision AS assertion_conversation_revision,
  assertion.conversation_agent_revision AS assertion_conversation_agent_revision,
  assertion.interaction_grant_revision AS assertion_interaction_grant_revision,
  assertion.expected_target_revision AS assertion_expected_target_revision,
  assertion.expected_agent_row_version AS assertion_expected_agent_row_version,
  assertion.trace_id AS assertion_trace_id,
  assertion.expires_at_ms AS assertion_expires_at_ms,
  assertion.created_at_ms AS assertion_created_at_ms,
  audit.audit_action, audit.org_id AS audit_org_id, audit.actor_id AS audit_actor_id,
  audit.executor_service_principal_id AS audit_service_principal_id,
  audit.trace_id AS audit_trace_id, audit.created_at_ms AS audit_created_at_ms,
  audit.fact_revision AS audit_fact_revision,
  audit.application_id AS audit_application_id,
  audit.installation_id AS audit_installation_id,
  audit.conversation_id AS audit_conversation_id,
  audit.agent_id AS audit_agent_id,
  audit.session_id AS audit_session_id,
  audit.config_version AS audit_config_version,
  audit.configuration_digest AS audit_configuration_digest,
  audit.resolved_bundle_digest AS audit_resolved_bundle_digest,
  audit.asset_version_id AS audit_asset_version_id,
  audit.asset_kind AS audit_asset_kind,
  audit.asset_digest AS audit_asset_digest,
  audit.policy_action AS audit_policy_action,
  audit.subject_kind AS audit_subject_kind,
  audit.subject_issuer AS audit_subject_issuer,
  audit.subject_id AS audit_subject_id,
  audit.resulting_status AS audit_resulting_status,
  revision.org_id AS revision_org_id,
  revision.application_id AS revision_application_id,
  revision.installation_id AS revision_installation_id,
  revision.conversation_id AS revision_conversation_id,
  revision.revision AS revision_revision, revision.status AS revision_status,
  revision.write_operation_id AS revision_operation_id,
  revision.changed_by_actor_id AS revision_actor_id,
  revision.changed_by_actor_assertion_id AS revision_assertion_id,
  revision.changed_by_audit_event_id AS revision_audit_event_id,
  revision.change_trace_id AS revision_trace_id,
  revision.changed_at_ms AS revision_changed_at_ms,
  selector.current_revision AS selector_current_revision
FROM main.web_registry_write_operations AS operation
JOIN main.platform_actor_assertions AS assertion
  ON assertion.assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
 AND assertion.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
JOIN main.platform_actor_audit_events AS audit
  ON audit.audit_event_id COLLATE BINARY = operation.audit_event_id COLLATE BINARY
 AND audit.actor_assertion_id COLLATE BINARY = assertion.assertion_id COLLATE BINARY
 AND audit.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
JOIN main.web_conversation_revisions AS revision
  ON revision.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
JOIN main.web_conversations AS selector
  ON selector.org_id COLLATE BINARY = revision.org_id COLLATE BINARY
 AND selector.application_id COLLATE BINARY = revision.application_id COLLATE BINARY
 AND selector.installation_id COLLATE BINARY = revision.installation_id COLLATE BINARY
 AND selector.conversation_id COLLATE BINARY = revision.conversation_id COLLATE BINARY
WHERE operation.operation_id COLLATE BINARY = ? COLLATE BINARY`;

const MEMBERSHIP_GRAPH_SQL = `SELECT
  operation.*, assertion.action AS assertion_action,
  assertion.org_id AS assertion_org_id,
  assertion.auth_session_id AS assertion_auth_session_id,
  assertion.actor_id AS assertion_actor_id,
  assertion.write_operation_id AS assertion_operation_id,
  assertion.authorization_plane, assertion.authorizing_action AS assertion_authorizing_action,
  assertion.application_id AS assertion_application_id,
  assertion.installation_id AS assertion_installation_id,
  assertion.conversation_id AS assertion_conversation_id,
  assertion.agent_id AS assertion_agent_id,
  assertion.session_id AS assertion_session_id,
  assertion.matched_subject_kind, assertion.matched_subject_issuer,
  assertion.matched_subject_id, assertion.authorization_revision,
  assertion.conversation_revision AS assertion_conversation_revision,
  assertion.conversation_agent_revision AS assertion_conversation_agent_revision,
  assertion.interaction_grant_revision AS assertion_interaction_grant_revision,
  assertion.expected_target_revision AS assertion_expected_target_revision,
  assertion.expected_agent_row_version AS assertion_expected_agent_row_version,
  assertion.trace_id AS assertion_trace_id,
  assertion.expires_at_ms AS assertion_expires_at_ms,
  assertion.created_at_ms AS assertion_created_at_ms,
  audit.audit_action, audit.org_id AS audit_org_id, audit.actor_id AS audit_actor_id,
  audit.executor_service_principal_id AS audit_service_principal_id,
  audit.trace_id AS audit_trace_id, audit.created_at_ms AS audit_created_at_ms,
  audit.fact_revision AS audit_fact_revision,
  audit.application_id AS audit_application_id,
  audit.installation_id AS audit_installation_id,
  audit.conversation_id AS audit_conversation_id,
  audit.agent_id AS audit_agent_id,
  audit.session_id AS audit_session_id,
  audit.config_version AS audit_config_version,
  audit.configuration_digest AS audit_configuration_digest,
  audit.resolved_bundle_digest AS audit_resolved_bundle_digest,
  audit.asset_version_id AS audit_asset_version_id,
  audit.asset_kind AS audit_asset_kind,
  audit.asset_digest AS audit_asset_digest,
  audit.policy_action AS audit_policy_action,
  audit.subject_kind AS audit_subject_kind,
  audit.subject_issuer AS audit_subject_issuer,
  audit.subject_id AS audit_subject_id,
  audit.resulting_status AS audit_resulting_status,
  revision.org_id AS revision_org_id,
  revision.application_id AS revision_application_id,
  revision.installation_id AS revision_installation_id,
  revision.conversation_id AS revision_conversation_id,
  revision.agent_id AS revision_agent_id,
  revision.revision AS revision_revision, revision.status AS revision_status,
  revision.write_operation_id AS revision_operation_id,
  revision.changed_by_actor_id AS revision_actor_id,
  revision.changed_by_actor_assertion_id AS revision_assertion_id,
  revision.changed_by_audit_event_id AS revision_audit_event_id,
  revision.change_trace_id AS revision_trace_id,
  revision.changed_at_ms AS revision_changed_at_ms,
  selector.current_revision AS selector_current_revision
FROM main.web_registry_write_operations AS operation
JOIN main.platform_actor_assertions AS assertion
  ON assertion.assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
 AND assertion.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
JOIN main.platform_actor_audit_events AS audit
  ON audit.audit_event_id COLLATE BINARY = operation.audit_event_id COLLATE BINARY
 AND audit.actor_assertion_id COLLATE BINARY = assertion.assertion_id COLLATE BINARY
 AND audit.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
JOIN main.web_conversation_agent_revisions AS revision
  ON revision.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
JOIN main.web_conversation_agents AS selector
  ON selector.org_id COLLATE BINARY = revision.org_id COLLATE BINARY
 AND selector.application_id COLLATE BINARY = revision.application_id COLLATE BINARY
 AND selector.installation_id COLLATE BINARY = revision.installation_id COLLATE BINARY
 AND selector.conversation_id COLLATE BINARY = revision.conversation_id COLLATE BINARY
 AND selector.agent_id COLLATE BINARY = revision.agent_id COLLATE BINARY
WHERE operation.operation_id COLLATE BINARY = ? COLLATE BINARY`;

const INTERACTION_GRANT_GRAPH_SQL = `SELECT
  operation.*, assertion.action AS assertion_action,
  assertion.org_id AS assertion_org_id,
  assertion.auth_session_id AS assertion_auth_session_id,
  assertion.actor_id AS assertion_actor_id,
  assertion.write_operation_id AS assertion_operation_id,
  assertion.authorization_plane, assertion.authorizing_action AS assertion_authorizing_action,
  assertion.application_id AS assertion_application_id,
  assertion.installation_id AS assertion_installation_id,
  assertion.conversation_id AS assertion_conversation_id,
  assertion.agent_id AS assertion_agent_id,
  assertion.session_id AS assertion_session_id,
  assertion.matched_subject_kind, assertion.matched_subject_issuer,
  assertion.matched_subject_id, assertion.authorization_revision,
  assertion.conversation_revision AS assertion_conversation_revision,
  assertion.conversation_agent_revision AS assertion_conversation_agent_revision,
  assertion.interaction_grant_revision AS assertion_interaction_grant_revision,
  assertion.expected_target_revision AS assertion_expected_target_revision,
  assertion.expected_agent_row_version AS assertion_expected_agent_row_version,
  assertion.trace_id AS assertion_trace_id,
  assertion.expires_at_ms AS assertion_expires_at_ms,
  assertion.created_at_ms AS assertion_created_at_ms,
  audit.audit_action, audit.org_id AS audit_org_id, audit.actor_id AS audit_actor_id,
  audit.executor_service_principal_id AS audit_service_principal_id,
  audit.trace_id AS audit_trace_id, audit.created_at_ms AS audit_created_at_ms,
  audit.fact_revision AS audit_fact_revision,
  audit.application_id AS audit_application_id,
  audit.installation_id AS audit_installation_id,
  audit.conversation_id AS audit_conversation_id,
  audit.agent_id AS audit_agent_id,
  audit.session_id AS audit_session_id,
  audit.config_version AS audit_config_version,
  audit.configuration_digest AS audit_configuration_digest,
  audit.resolved_bundle_digest AS audit_resolved_bundle_digest,
  audit.asset_version_id AS audit_asset_version_id,
  audit.asset_kind AS audit_asset_kind,
  audit.asset_digest AS audit_asset_digest,
  audit.policy_action AS audit_policy_action,
  audit.subject_kind AS audit_subject_kind,
  audit.subject_issuer AS audit_subject_issuer,
  audit.subject_id AS audit_subject_id,
  audit.resulting_status AS audit_resulting_status,
  revision.org_id AS revision_org_id,
  revision.application_id AS revision_application_id,
  revision.installation_id AS revision_installation_id,
  revision.conversation_id AS revision_conversation_id,
  revision.agent_id AS revision_agent_id,
  revision.action AS revision_action,
  revision.subject_kind AS revision_subject_kind,
  revision.subject_issuer AS revision_subject_issuer,
  revision.subject_id AS revision_subject_id,
  revision.revision AS revision_revision, revision.status AS revision_status,
  revision.write_operation_id AS revision_operation_id,
  revision.changed_by_actor_id AS revision_actor_id,
  revision.changed_by_actor_assertion_id AS revision_assertion_id,
  revision.changed_by_audit_event_id AS revision_audit_event_id,
  revision.change_trace_id AS revision_trace_id,
  revision.changed_at_ms AS revision_changed_at_ms,
  selector.current_revision AS selector_current_revision
FROM main.web_registry_write_operations AS operation
JOIN main.platform_actor_assertions AS assertion
  ON assertion.assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
 AND assertion.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
JOIN main.platform_actor_audit_events AS audit
  ON audit.audit_event_id COLLATE BINARY = operation.audit_event_id COLLATE BINARY
 AND audit.actor_assertion_id COLLATE BINARY = assertion.assertion_id COLLATE BINARY
 AND audit.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
JOIN main.web_interaction_action_grant_revisions AS revision
  ON revision.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
JOIN main.web_interaction_action_grants AS selector
  ON selector.org_id COLLATE BINARY = revision.org_id COLLATE BINARY
 AND selector.application_id COLLATE BINARY = revision.application_id COLLATE BINARY
 AND selector.installation_id COLLATE BINARY = revision.installation_id COLLATE BINARY
 AND selector.conversation_id COLLATE BINARY = revision.conversation_id COLLATE BINARY
 AND selector.agent_id COLLATE BINARY = revision.agent_id COLLATE BINARY
 AND selector.action COLLATE BINARY = revision.action COLLATE BINARY
 AND selector.subject_kind COLLATE BINARY = revision.subject_kind COLLATE BINARY
 AND selector.subject_issuer COLLATE BINARY = revision.subject_issuer COLLATE BINARY
 AND selector.subject_id COLLATE BINARY = revision.subject_id COLLATE BINARY
WHERE operation.operation_id COLLATE BINARY = ? COLLATE BINARY`;

const INSERT_CONVERSATION_OPERATION_SQL = `INSERT INTO main.web_registry_write_operations(
  operation_id, org_id, application_id, installation_id, auth_session_id, actor_id,
  authorizing_action, fact_kind, canonical_request_bytes, canonical_request_digest,
  assertion_id, audit_event_id, trace_id, executor_service_principal_id,
  issued_at_ms, expires_at_ms, committed_at_ms, conversation_id,
  desired_status, expected_revision, resulting_revision, conversation_fact_operation_id
) VALUES (
  ?, ?, ?, ?, ?, ?, 'CONVERSATION_MANAGE', 'CONVERSATION_REVISION', ?, ?,
  ?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER), ?,
  ?, ?, ?, ?
) RETURNING committed_at_ms`;

const INSERT_MEMBERSHIP_OPERATION_SQL = `INSERT INTO main.web_registry_write_operations(
  operation_id, org_id, application_id, installation_id, auth_session_id, actor_id,
  authorizing_action, fact_kind, canonical_request_bytes, canonical_request_digest,
  assertion_id, audit_event_id, trace_id, executor_service_principal_id,
  issued_at_ms, expires_at_ms, committed_at_ms, agent_id, conversation_id,
  desired_status, expected_revision, resulting_revision, conversation_agent_fact_operation_id
) VALUES (
  ?, ?, ?, ?, ?, ?, 'INTERACTION_POLICY_MANAGE', 'CONVERSATION_AGENT_REVISION', ?, ?,
  ?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER), ?, ?,
  ?, ?, ?, ?
) RETURNING committed_at_ms`;

const INSERT_INTERACTION_GRANT_OPERATION_SQL = `INSERT INTO main.web_registry_write_operations(
  operation_id, org_id, application_id, installation_id, auth_session_id, actor_id,
  authorizing_action, fact_kind, canonical_request_bytes, canonical_request_digest,
  assertion_id, audit_event_id, trace_id, executor_service_principal_id,
  issued_at_ms, expires_at_ms, committed_at_ms, agent_id, conversation_id,
  target_interaction_action, subject_kind, subject_issuer, subject_id,
  desired_status, expected_revision, resulting_revision, interaction_grant_fact_operation_id
) VALUES (
  ?, ?, ?, ?, ?, ?, 'INTERACTION_POLICY_MANAGE', 'INTERACTION_GRANT_REVISION', ?, ?,
  ?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER), ?, ?,
  ?, ?, ?, ?, ?, ?, ?, ?
) RETURNING committed_at_ms`;

const INSERT_CONVERSATION_ASSERTION_SQL = `INSERT INTO main.platform_actor_assertions(
  assertion_id, org_id, application_id, installation_id, auth_session_id, actor_id,
  write_operation_id, action, authorization_plane, authorizing_action,
  conversation_id, matched_subject_kind, matched_subject_issuer, matched_subject_id,
  authorization_revision, expected_target_revision, trace_id, expires_at_ms, created_at_ms
) VALUES (
  ?, ?, ?, ?, ?, ?, ?, 'CONVERSATION_MANAGE', 'ORG_ADMIN', 'CONVERSATION_MANAGE',
  ?, ?, ?, ?, ?, ?, ?, ?, ?
)`;

const INSERT_MEMBERSHIP_ASSERTION_SQL = `INSERT INTO main.platform_actor_assertions(
  assertion_id, org_id, application_id, installation_id, auth_session_id, actor_id,
  write_operation_id, action, authorization_plane, authorizing_action,
  agent_id, conversation_id, matched_subject_kind, matched_subject_issuer, matched_subject_id,
  authorization_revision, conversation_revision, expected_target_revision,
  trace_id, expires_at_ms, created_at_ms
) VALUES (
  ?, ?, ?, ?, ?, ?, ?, 'INTERACTION_POLICY_MANAGE', 'AGENT_ADMIN', 'INTERACTION_POLICY_MANAGE',
  ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
)`;

const INSERT_INTERACTION_GRANT_ASSERTION_SQL = `INSERT INTO main.platform_actor_assertions(
  assertion_id, org_id, application_id, installation_id, auth_session_id, actor_id,
  write_operation_id, action, authorization_plane, authorizing_action,
  agent_id, conversation_id, matched_subject_kind, matched_subject_issuer, matched_subject_id,
  authorization_revision, conversation_revision, conversation_agent_revision,
  expected_target_revision, trace_id, expires_at_ms, created_at_ms
) VALUES (
  ?, ?, ?, ?, ?, ?, ?, 'INTERACTION_POLICY_MANAGE', 'AGENT_ADMIN', 'INTERACTION_POLICY_MANAGE',
  ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
)`;

const INSERT_CONVERSATION_AUDIT_SQL = `INSERT INTO main.platform_actor_audit_events(
  audit_event_id, actor_assertion_id, write_operation_id, audit_action,
  org_id, actor_id, executor_service_principal_id, trace_id, created_at_ms,
  fact_revision, application_id, installation_id, conversation_id, resulting_status
) VALUES (?, ?, ?, 'CONVERSATION_CHANGED', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

const INSERT_MEMBERSHIP_AUDIT_SQL = `INSERT INTO main.platform_actor_audit_events(
  audit_event_id, actor_assertion_id, write_operation_id, audit_action,
  org_id, actor_id, executor_service_principal_id, trace_id, created_at_ms,
  fact_revision, application_id, installation_id, conversation_id, agent_id, resulting_status
) VALUES (?, ?, ?, 'CONVERSATION_AGENT_CHANGED', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

const INSERT_INTERACTION_GRANT_AUDIT_SQL = `INSERT INTO main.platform_actor_audit_events(
  audit_event_id, actor_assertion_id, write_operation_id, audit_action,
  org_id, actor_id, executor_service_principal_id, trace_id, created_at_ms,
  fact_revision, application_id, installation_id, conversation_id, agent_id,
  policy_action, subject_kind, subject_issuer, subject_id, resulting_status
) VALUES (?, ?, ?, 'INTERACTION_GRANT_CHANGED', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

const INSERT_CONVERSATION_SELECTOR_SQL = `INSERT INTO main.web_conversations(
  org_id, application_id, installation_id, conversation_id, current_revision
) VALUES (?, ?, ?, ?, ?)`;

const UPDATE_CONVERSATION_SELECTOR_SQL = `UPDATE main.web_conversations
SET current_revision = ?
WHERE org_id COLLATE BINARY = ? COLLATE BINARY
  AND application_id COLLATE BINARY = ? COLLATE BINARY
  AND installation_id COLLATE BINARY = ? COLLATE BINARY
  AND conversation_id COLLATE BINARY = ? COLLATE BINARY
  AND current_revision = ?
  AND EXISTS (
    SELECT 1 FROM main.web_conversation_revisions AS revision
    WHERE revision.org_id COLLATE BINARY = web_conversations.org_id COLLATE BINARY
      AND revision.application_id COLLATE BINARY = web_conversations.application_id COLLATE BINARY
      AND revision.installation_id COLLATE BINARY = web_conversations.installation_id COLLATE BINARY
      AND revision.conversation_id COLLATE BINARY = web_conversations.conversation_id COLLATE BINARY
      AND revision.revision = web_conversations.current_revision
      AND revision.status COLLATE BINARY = ? COLLATE BINARY
  )`;

const INSERT_CONVERSATION_REVISION_SQL = `INSERT INTO main.web_conversation_revisions(
  org_id, application_id, installation_id, conversation_id, revision, status,
  write_operation_id, changed_by_actor_id, changed_by_actor_assertion_id,
  changed_by_audit_event_id, change_trace_id, changed_at_ms
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

const INSERT_MEMBERSHIP_SELECTOR_SQL = `INSERT INTO main.web_conversation_agents(
  org_id, application_id, installation_id, conversation_id, agent_id, current_revision
) VALUES (?, ?, ?, ?, ?, ?)`;

const UPDATE_MEMBERSHIP_SELECTOR_SQL = `UPDATE main.web_conversation_agents
SET current_revision = ?
WHERE org_id COLLATE BINARY = ? COLLATE BINARY
  AND application_id COLLATE BINARY = ? COLLATE BINARY
  AND installation_id COLLATE BINARY = ? COLLATE BINARY
  AND conversation_id COLLATE BINARY = ? COLLATE BINARY
  AND agent_id COLLATE BINARY = ? COLLATE BINARY
  AND current_revision = ?`;

const INSERT_MEMBERSHIP_REVISION_SQL = `INSERT INTO main.web_conversation_agent_revisions(
  org_id, application_id, installation_id, conversation_id, agent_id,
  revision, status, write_operation_id, changed_by_actor_id,
  changed_by_actor_assertion_id, changed_by_audit_event_id, change_trace_id, changed_at_ms
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

const INSERT_INTERACTION_GRANT_SELECTOR_SQL = `INSERT INTO main.web_interaction_action_grants(
  org_id, application_id, installation_id, conversation_id, agent_id,
  action, subject_kind, subject_issuer, subject_id, current_revision
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

const UPDATE_INTERACTION_GRANT_SELECTOR_SQL = `UPDATE main.web_interaction_action_grants
SET current_revision = ?
WHERE org_id COLLATE BINARY = ? COLLATE BINARY
  AND application_id COLLATE BINARY = ? COLLATE BINARY
  AND installation_id COLLATE BINARY = ? COLLATE BINARY
  AND conversation_id COLLATE BINARY = ? COLLATE BINARY
  AND agent_id COLLATE BINARY = ? COLLATE BINARY
  AND action COLLATE BINARY = ? COLLATE BINARY
  AND subject_kind COLLATE BINARY = ? COLLATE BINARY
  AND subject_issuer COLLATE BINARY = ? COLLATE BINARY
  AND subject_id COLLATE BINARY = ? COLLATE BINARY
  AND current_revision = ?`;

const INSERT_INTERACTION_GRANT_REVISION_SQL = `INSERT INTO main.web_interaction_action_grant_revisions(
  org_id, application_id, installation_id, conversation_id, agent_id,
  action, subject_kind, subject_issuer, subject_id, revision, status,
  write_operation_id, changed_by_actor_id, changed_by_actor_assertion_id,
  changed_by_audit_event_id, change_trace_id, changed_at_ms
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

const CHANGES_SQL = "SELECT changes() AS changed_count";

function fail(code: RegistryWriterErrorCodeV12, message: string): never {
  throw new RegistryWriterErrorV12(code, message);
}

function exactRecord<Result extends object>(
  entries: readonly (readonly [string, unknown])[],
): Result {
  const result = OBJECT_CREATE(null) as Result;
  for (const [key, value] of entries) {
    OBJECT_DEFINE_PROPERTY(result, key, { value, enumerable: true });
  }
  return OBJECT_FREEZE(result);
}

function captureRecord<Result extends object>(
  value: unknown,
  keys: readonly string[],
  label: string,
): Result {
  if (
    typeof value !== "object" || value === null ||
    (OBJECT_GET_PROTOTYPE_OF(value) !== OBJECT_PROTOTYPE &&
      OBJECT_GET_PROTOTYPE_OF(value) !== null)
  ) fail("INVALID_INPUT", `${label} must be an exact plain record`);
  const descriptors = OBJECT_GET_OWN_PROPERTY_DESCRIPTORS(value);
  const ownKeys = REFLECT_OWN_KEYS(descriptors);
  if (ownKeys.length !== keys.length || ownKeys.some((key, index) => key !== keys[index])) {
    fail("INVALID_INPUT", `${label} keys or order are invalid`);
  }
  const captured = OBJECT_CREATE(null) as Result;
  for (const key of keys) {
    const descriptor = descriptors[key];
    if (descriptor === undefined || !("value" in descriptor) || descriptor.enumerable !== true) {
      fail("INVALID_INPUT", `${label} must use enumerable data properties`);
    }
    OBJECT_DEFINE_PROPERTY(captured, key, { value: descriptor.value, enumerable: true });
  }
  return OBJECT_FREEZE(captured);
}

function captureFactoryInput(
  value: RegistryConversationPolicySqliteFactoryInputV12,
): RegistryConversationPolicySqliteFactoryInputV12 {
  return captureRecord(value, [
    "configuredWriterConnection",
    "openFreshClassifierConnection",
    "requestContextAcceptor",
    "serviceContextAcceptor",
    "createConversationIssuer",
    "setConversationStatusIssuer",
    "setConversationAgentIssuer",
    "setInteractionGrantIssuer",
    "writeHandleAcceptor",
    "actorFactIntegrityPort",
  ], "conversation-policy factory input");
}

function matches(pattern: RegExp, value: string): boolean {
  return REFLECT_APPLY(REGEXP_TEST, pattern, [value]) as boolean;
}

function utf8(value: string): Uint8Array {
  return REFLECT_APPLY(TEXT_ENCODER_ENCODE, TEXT_ENCODER, [value]) as Uint8Array;
}

function requireText(value: unknown, minimum: number, maximum: number): string {
  if (typeof value !== "string" || value.includes("\0")) {
    fail("INVALID_INPUT", "text is not canonical bounded text");
  }
  const bytes = utf8(value);
  let decoded: string;
  try { decoded = REFLECT_APPLY(TEXT_DECODER_DECODE, TEXT_DECODER, [bytes]) as string; }
  catch { fail("INVALID_INPUT", "text is not canonical UTF-8"); }
  if (decoded! !== value) fail("INVALID_INPUT", "text is not canonical UTF-8");
  const length = bytes.byteLength;
  if (length < minimum || length > maximum) fail("INVALID_INPUT", "text is outside its byte bound");
  return value;
}

function requireId(value: unknown, prefix: string): string {
  if (
    typeof value !== "string" || value.length !== 26 ||
    !value.startsWith(prefix) || !matches(PLATFORM_ID, value.slice(4))
  ) fail("INVALID_INPUT", `value must be an exact ${prefix} id`);
  return value;
}

function requireStatus(value: unknown): Status {
  if (value !== "ACTIVE" && value !== "REVOKED") fail("INVALID_INPUT", "status is outside the closed set");
  return value;
}

function parseRevision(value: unknown, optional: boolean): bigint | null {
  if (optional && value === null) return null;
  if (typeof value !== "string" || !matches(POSITIVE_DECIMAL, value)) {
    fail("INVALID_INPUT", "revision must be canonical positive decimal");
  }
  const revision = BigInt(value);
  if (revision > INT64_MAX || REFLECT_APPLY(BIGINT_TO_STRING, revision, []) !== value) {
    fail("INVALID_INPUT", "revision is outside signed-64 range");
  }
  return revision;
}

function requireSubject(kind: unknown, issuer: unknown, id: unknown): readonly [SubjectKind, string, string] {
  if (kind !== "ACTOR" && kind !== "GROUP" && kind !== "ROLE") {
    fail("INVALID_INPUT", "subject kind is invalid");
  }
  if (kind === "ACTOR") {
    if (issuer !== "") fail("INVALID_INPUT", "ACTOR subject issuer must be empty");
    return OBJECT_FREEZE([kind, "", requireId(id, "act_")]);
  }
  return OBJECT_FREEZE([kind, requireText(issuer, 1, 1_024), requireText(id, 1, 1_024)]);
}

function u32(value: number): Uint8Array {
  const bytes = new Uint8Array(4);
  new DataView(bytes.buffer).setUint32(0, value, false);
  return bytes;
}

function u64(value: bigint): Uint8Array {
  if (value < 0n || value > INT64_MAX) fail("INVALID_INPUT", "u64 is outside signed-64 range");
  const bytes = new Uint8Array(8);
  new DataView(bytes.buffer).setBigUint64(0, value, false);
  return bytes;
}

function concat(parts: readonly Uint8Array[]): Uint8Array {
  let length = 0;
  for (const part of parts) {
    if (length > 67_108_864 - part.byteLength) fail("INVALID_INPUT", "canonical bytes are too large");
    length += part.byteLength;
  }
  const result = new Uint8Array(length);
  let offset = 0;
  for (const part of parts) {
    REFLECT_APPLY(UINT8_ARRAY_SET, result, [part, offset]);
    offset += part.byteLength;
  }
  return result;
}

function domain(value: string): Uint8Array {
  return concat([utf8(value), Uint8Array.of(0)]);
}

function frameText(value: string): Uint8Array {
  const bytes = utf8(value);
  return concat([u32(bytes.byteLength), bytes]);
}

function frameBytes(value: Uint8Array): Uint8Array {
  return concat([u32(value.byteLength), value]);
}

function optionalU64(value: bigint | null): Uint8Array {
  return value === null ? Uint8Array.of(0) : concat([Uint8Array.of(1), u64(value)]);
}

function sha256(value: Uint8Array): Uint8Array {
  return new Uint8Array(createHash("sha256").update(value).digest());
}

function copyBytes(value: Uint8Array): Uint8Array {
  return new Uint8Array(value);
}

function equalBytes(left: Uint8Array, right: Uint8Array): boolean {
  if (left.byteLength !== right.byteLength) return false;
  let difference = 0;
  for (let index = 0; index < left.byteLength; index += 1) difference |= left[index]! ^ right[index]!;
  return difference === 0;
}

function canonicalize(tag: RouteTag, value: unknown): CapturedRoute {
  if (tag === 0x07) {
    captureRecord(value, [], "create-conversation input");
    return OBJECT_FREEZE({
      tag,
      requestCanonicalBytes: domain("agent-platform/registry-request/create-conversation/v1"),
      conversationId: null,
      agentId: null,
      targetAction: null,
      subjectKind: null,
      subjectIssuer: null,
      subjectId: null,
      desiredStatus: "ACTIVE" as const,
      expectedRevision: null,
    });
  }
  if (tag === 0x08) {
    const record = captureRecord<Record<string, unknown>>(
      value,
      ["conversationId", "desiredStatus", "expectedRevision"],
      "conversation-status input",
    );
    const conversationId = requireId(record.conversationId, "cnv_");
    const desiredStatus = requireStatus(record.desiredStatus);
    const expectedRevision = parseRevision(record.expectedRevision, false)!;
    return OBJECT_FREEZE({
      tag,
      requestCanonicalBytes: concat([
        domain("agent-platform/registry-request/set-conversation-status/v1"),
        frameText(conversationId), frameText(desiredStatus), u64(expectedRevision),
      ]),
      conversationId, agentId: null, targetAction: null,
      subjectKind: null, subjectIssuer: null, subjectId: null,
      desiredStatus, expectedRevision,
    });
  }
  if (tag === 0x09) {
    const record = captureRecord<Record<string, unknown>>(
      value,
      ["conversationId", "agentId", "desiredStatus", "expectedRevision"],
      "conversation-Agent input",
    );
    const conversationId = requireId(record.conversationId, "cnv_");
    const agentId = requireId(record.agentId, "agt_");
    const desiredStatus = requireStatus(record.desiredStatus);
    const expectedRevision = parseRevision(record.expectedRevision, true);
    return OBJECT_FREEZE({
      tag,
      requestCanonicalBytes: concat([
        domain("agent-platform/registry-request/set-conversation-agent/v1"),
        frameText(conversationId), frameText(agentId), frameText(desiredStatus),
        optionalU64(expectedRevision),
      ]),
      conversationId, agentId, targetAction: null,
      subjectKind: null, subjectIssuer: null, subjectId: null,
      desiredStatus, expectedRevision,
    });
  }
  const record = captureRecord<Record<string, unknown>>(
    value,
    [
      "conversationId", "agentId", "targetAction", "subjectKind",
      "subjectIssuer", "subjectId", "desiredStatus", "expectedRevision",
    ],
    "interaction-grant input",
  );
  const conversationId = requireId(record.conversationId, "cnv_");
  const agentId = requireId(record.agentId, "agt_");
  if (typeof record.targetAction !== "string" || !INTERACTION_ACTIONS.has(record.targetAction)) {
    fail("INVALID_INPUT", "interaction action is outside the closed set");
  }
  const targetAction = record.targetAction;
  const subject = requireSubject(record.subjectKind, record.subjectIssuer, record.subjectId);
  const desiredStatus = requireStatus(record.desiredStatus);
  const expectedRevision = parseRevision(record.expectedRevision, true);
  return OBJECT_FREEZE({
    tag,
    requestCanonicalBytes: concat([
      domain("agent-platform/registry-request/set-interaction-grant/v1"),
      frameText(conversationId), frameText(agentId), frameText(targetAction),
      frameText(subject[0]), frameText(subject[1]), frameText(subject[2]),
      frameText(desiredStatus), optionalU64(expectedRevision),
    ]),
    conversationId, agentId, targetAction,
    subjectKind: subject[0], subjectIssuer: subject[1], subjectId: subject[2],
    desiredStatus, expectedRevision,
  });
}

function bigintStatement(database: DatabaseSync, sql: string): StatementSync {
  const statement = database.prepare(sql);
  statement.setReadBigInts(true);
  return statement;
}

function requireBigint(value: unknown, minimum: bigint, label: string): bigint {
  if (typeof value !== "bigint" || value < minimum || value > INT64_MAX) {
    fail("CORRUPT_STORED_STATE", `${label} is outside signed-64 range`);
  }
  return value;
}

function pragmaInteger(
  database: DatabaseSync,
  name: "foreign_keys" | "recursive_triggers" | "ignore_check_constraints" |
    "defer_foreign_keys" | "trusted_schema" | "synchronous" | "query_only",
): number {
  const sql = name === "foreign_keys" ? "PRAGMA foreign_keys"
    : name === "recursive_triggers" ? "PRAGMA recursive_triggers"
      : name === "ignore_check_constraints" ? "PRAGMA ignore_check_constraints"
        : name === "defer_foreign_keys" ? "PRAGMA defer_foreign_keys"
          : name === "trusted_schema" ? "PRAGMA trusted_schema"
            : name === "synchronous" ? "PRAGMA synchronous" : "PRAGMA query_only";
  const row = database.prepare(sql).get() as SqlRow | undefined;
  const value = row?.[name];
  if (typeof value !== "number" || !Number.isInteger(value)) throw new TypeError(`${name} PRAGMA is invalid`);
  return value;
}

function requireDatabase(value: unknown, role: "writer" | "classifier"): DatabaseSync {
  if (typeof value !== "object" || value === null || OBJECT_GET_PROTOTYPE_OF(value) !== DatabaseSync.prototype) {
    throw new TypeError(`conversation-policy ${role} must be an exact node:sqlite DatabaseSync`);
  }
  const database = value as DatabaseSync;
  const journal = database.prepare("PRAGMA journal_mode").get() as SqlRow | undefined;
  if (
    !database.isOpen || database.isTransaction ||
    pragmaInteger(database, "foreign_keys") !== 1 ||
    pragmaInteger(database, "recursive_triggers") !== 1 ||
    pragmaInteger(database, "ignore_check_constraints") !== 0 ||
    pragmaInteger(database, "defer_foreign_keys") !== 0 ||
    pragmaInteger(database, "trusted_schema") !== 0 ||
    pragmaInteger(database, "synchronous") !== 2 ||
    journal?.journal_mode !== "wal" ||
    pragmaInteger(database, "query_only") !== (role === "writer" ? 0 : 1)
  ) throw new TypeError(`conversation-policy ${role} connection PRAGMAs are not exact`);
  return database;
}

function withSnapshot<Result>(database: DatabaseSync, body: () => Result): Result {
  database.exec("BEGIN");
  if (!database.isTransaction) throw new Error("conversation-policy snapshot did not open");
  try {
    const result = body();
    database.exec("ROLLBACK");
    if (database.isTransaction) throw new Error("conversation-policy snapshot did not close");
    return result;
  } catch (error) {
    if (database.isTransaction) {
      try { database.exec("ROLLBACK"); } catch (cleanupError) {
        throw new AggregateError([error, cleanupError], "conversation-policy snapshot cleanup failed");
      }
    }
    throw error;
  }
}

function readAdmission(
  database: DatabaseSync,
  request: RegistryAuthenticatedRequestContextV12,
  service: RegistryAuthenticatedServiceContextV12,
  route: CapturedRoute,
): Admission {
  let row: SqlRow | undefined;
  if (route.tag === 0x07) {
    row = bigintStatement(database, CONVERSATION_CREATE_ADMISSION_SQL).get(
      request.orgId, request.applicationId, request.installationId,
      request.authSessionId, request.actorId, request.providerIssuer,
      service.servicePrincipalId,
    ) as SqlRow | undefined;
  } else if (route.tag === 0x08) {
    row = bigintStatement(database, CONVERSATION_STATUS_ADMISSION_SQL).get(
      request.orgId, request.applicationId, request.installationId,
      request.authSessionId, request.actorId, request.providerIssuer,
      service.servicePrincipalId, route.conversationId!,
    ) as SqlRow | undefined;
  } else if (route.tag === 0x09) {
    row = bigintStatement(database, MEMBERSHIP_ADMISSION_SQL).get(
      request.orgId, request.applicationId, request.installationId,
      request.authSessionId, request.actorId, request.providerIssuer,
      service.servicePrincipalId, route.conversationId!, route.agentId!,
    ) as SqlRow | undefined;
  } else {
    row = bigintStatement(database, INTERACTION_GRANT_ADMISSION_SQL).get(
      request.orgId, request.applicationId, request.installationId,
      request.authSessionId, request.actorId, request.providerIssuer,
      service.servicePrincipalId, route.conversationId!, route.agentId!,
      route.targetAction!, route.subjectKind!, route.subjectIssuer!, route.subjectId!,
    ) as SqlRow | undefined;
  }
  if (row === undefined) fail("CORRUPT_STORED_STATE", "admission returned no clock row");
  const nowMs = requireBigint(row.now_ms, 0n, "authority time");
  if (requireBigint(row.identity_count, 0n, "identity count") !== 1n) {
    fail("UNAUTHENTICATED", "current Registry identity is unavailable");
  }
  const authorityExpiresAtMs = requireBigint(row.authority_expires_at_ms, 0n, "authority expiry");
  if (nowMs >= authorityExpiresAtMs || nowMs >= request.expiresAtMs) {
    fail("UNAUTHENTICATED", "current Registry identity is expired");
  }
  if (row.matched_subject_kind !== "ACTOR" && row.matched_subject_kind !== "GROUP" && row.matched_subject_kind !== "ROLE") {
    fail("FORBIDDEN", "current policy-management authorization is absent");
  }
  const matchedSubjectKind = row.matched_subject_kind;
  const matchedSubjectIssuer = requireText(row.matched_subject_issuer, matchedSubjectKind === "ACTOR" ? 0 : 1, 1_024);
  const matchedSubjectId = requireText(row.matched_subject_id, 1, 1_024);
  const authorizationRevision = requireBigint(row.authorization_revision, 1n, "authorization revision");
  let conversationRevision: bigint | null = null;
  let conversationStatus: Status | null = null;
  let agentStatus: Status | null = null;
  let membershipRevision: bigint | null = null;
  let membershipStatus: Status | null = null;
  let targetRevision: bigint | null = null;
  let targetStatus: Status | null = null;
  if (route.tag === 0x08) {
    const targetCount = requireBigint(row.target_count, 0n, "conversation count");
    if (targetCount === 1n) {
      targetRevision = requireBigint(row.target_current_revision, 1n, "conversation revision");
      targetStatus = requireStatus(row.target_status);
    } else if (targetCount !== 0n) {
      fail("CORRUPT_STORED_STATE", "conversation selector is not unique");
    }
  } else if (route.tag === 0x09 || route.tag === 0x0a) {
    const conversationCount = requireBigint(row.conversation_count, 0n, "conversation count");
    if (conversationCount === 1n) {
      conversationRevision = requireBigint(row.conversation_revision, 1n, "conversation revision");
      conversationStatus = requireStatus(row.conversation_status);
    } else if (conversationCount !== 0n) {
      fail("CORRUPT_STORED_STATE", "conversation selector is not unique");
    }
    const agentCount = requireBigint(row.agent_count, 0n, "Agent count");
    if (agentCount === 1n) agentStatus = requireStatus(row.agent_status);
    else if (agentCount !== 0n) fail("CORRUPT_STORED_STATE", "Agent row is not unique");
    if (route.tag === 0x0a) {
      const membershipCount = requireBigint(row.membership_count, 0n, "membership count");
      if (membershipCount === 1n) {
        membershipRevision = requireBigint(row.membership_revision, 1n, "membership revision");
        membershipStatus = requireStatus(row.membership_status);
      } else if (membershipCount !== 0n) {
        fail("CORRUPT_STORED_STATE", "conversation-Agent membership is not unique");
      }
    }
    const targetCount = requireBigint(row.target_count, 0n, "target count");
    if (targetCount === 1n) {
      targetRevision = requireBigint(row.target_current_revision, 1n, "target revision");
      targetStatus = requireStatus(row.target_status);
    } else if (targetCount !== 0n) {
      fail("CORRUPT_STORED_STATE", "target selector is not unique");
    }
  }
  return OBJECT_FREEZE({
    nowMs, authorityExpiresAtMs, matchedSubjectKind, matchedSubjectIssuer,
    matchedSubjectId, authorizationRevision, conversationRevision,
    conversationStatus, agentStatus, membershipRevision, membershipStatus,
    targetRevision, targetStatus,
  });
}

function requireParentPrestate(route: CapturedRoute, admission: Admission): void {
  if (route.tag === 0x08) {
    if (admission.targetRevision === null || admission.targetStatus === null) {
      fail("NOT_FOUND", "conversation is absent");
    }
    return;
  }
  if (route.tag !== 0x09 && route.tag !== 0x0a) return;
  if (admission.conversationRevision === null || admission.conversationStatus === null) {
    fail("NOT_FOUND", "conversation is absent");
  }
  if (admission.conversationStatus !== "ACTIVE") {
    fail("INACTIVE_PARENT", "conversation is not active");
  }
  if (admission.agentStatus === null) fail("NOT_FOUND", "Agent is absent");
  if (admission.agentStatus !== "ACTIVE") fail("INACTIVE_PARENT", "Agent is not active");
  if (route.tag === 0x0a) {
    if (admission.membershipRevision === null || admission.membershipStatus === null) {
      fail("INACTIVE_PARENT", "conversation-Agent membership is absent");
    }
    if (admission.membershipStatus !== "ACTIVE") {
      fail("INACTIVE_PARENT", "conversation-Agent membership is not active");
    }
  }
}

function resolveTransition(route: CapturedRoute, admission: Admission): Readonly<{
  readonly unchanged: boolean;
  readonly resultingRevision: bigint;
}> {
  if (route.tag === 0x07) return OBJECT_FREEZE({ unchanged: false, resultingRevision: 1n });
  requireParentPrestate(route, admission);
  const currentRevision = admission.targetRevision;
  const currentStatus = admission.targetStatus;
  if (currentRevision === null || currentStatus === null) {
    if (route.desiredStatus === "REVOKED") fail("NOT_FOUND", "policy target is absent");
    if (route.expectedRevision !== null) {
      fail("REVISION_CONFLICT", "expected policy revision cannot match an absent target");
    }
    return OBJECT_FREEZE({ unchanged: false, resultingRevision: 1n });
  }
  if (route.expectedRevision !== currentRevision) {
    fail("REVISION_CONFLICT", "expected policy revision is not current");
  }
  if (route.desiredStatus === currentStatus) {
    return OBJECT_FREEZE({ unchanged: true, resultingRevision: currentRevision });
  }
  if (currentRevision === INT64_MAX) fail("VERSION_EXHAUSTED", "policy revision is exhausted");
  return OBJECT_FREEZE({ unchanged: false, resultingRevision: currentRevision + 1n });
}

function drawIdentifiers(tag: RouteTag): Identifiers {
  const operationId = encodeRegistryRandomIdV12("WRITE_OPERATION", randomBytes(16));
  const conversationId = tag === 0x07
    ? encodeRegistryRandomIdV12("CONVERSATION", randomBytes(16))
    : null;
  return OBJECT_FREEZE({
    operationId,
    assertionId: encodeRegistryRandomIdV12("ACTOR_ASSERTION", randomBytes(16)),
    auditEventId: encodeRegistryRandomIdV12("ACTOR_AUDIT_EVENT", randomBytes(16)),
    traceId: encodeRegistryRandomIdV12("TRACE", randomBytes(16)),
    conversationId,
  });
}

function encodeRouteTarget(fact: FactIdentity): Uint8Array {
  const parts: Uint8Array[] = [Uint8Array.of(fact.tag), frameText(fact.conversationId)];
  if (fact.tag === 0x08) {
    parts.push(frameText(fact.desiredStatus!), u64(fact.expectedTargetRevision!));
  } else if (fact.tag === 0x09) {
    parts.push(frameText(fact.agentId!), frameText(fact.desiredStatus!), optionalU64(fact.expectedTargetRevision));
  } else if (fact.tag === 0x0a) {
    parts.push(
      frameText(fact.agentId!), frameText(fact.targetAction!), frameText(fact.subjectKind!),
      frameText(fact.subjectIssuer!), frameText(fact.subjectId!), frameText(fact.desiredStatus!),
      optionalU64(fact.expectedTargetRevision),
    );
  }
  return concat(parts);
}

function encodeFactIdentity(fact: FactIdentity): Uint8Array {
  return concat([
    domain("agent-platform/registry-fact-identity/v1"),
    frameText(fact.servicePrincipalId), frameText(fact.requestApplicationId),
    frameText(fact.requestInstallationId), frameText(fact.authorizingAction),
    frameText(fact.matchedSubjectKind), frameText(fact.matchedSubjectIssuer),
    frameText(fact.matchedSubjectId), u64(fact.authorizationRevision),
    optionalU64(fact.conversationRevision), optionalU64(fact.conversationAgentRevision),
    optionalU64(null), optionalU64(fact.expectedTargetRevision), optionalU64(null),
    frameBytes(encodeRouteTarget(fact)),
  ]);
}

class ByteReader {
  readonly #bytes: Uint8Array;
  #offset = 0;
  constructor(bytes: Uint8Array) { this.#bytes = copyBytes(bytes); }
  byte(): number {
    if (this.#offset >= this.#bytes.byteLength) fail("INVALID_INPUT", "fact identity is truncated");
    return this.#bytes[this.#offset++]!;
  }
  u32(): number {
    if (this.#offset > this.#bytes.byteLength - 4) fail("INVALID_INPUT", "fact u32 is truncated");
    const value = new DataView(this.#bytes.buffer, this.#bytes.byteOffset, this.#bytes.byteLength)
      .getUint32(this.#offset, false);
    this.#offset += 4;
    return value;
  }
  u64(): bigint {
    if (this.#offset > this.#bytes.byteLength - 8) fail("INVALID_INPUT", "fact u64 is truncated");
    const value = new DataView(this.#bytes.buffer, this.#bytes.byteOffset, this.#bytes.byteLength)
      .getBigUint64(this.#offset, false);
    this.#offset += 8;
    if (value > INT64_MAX) fail("INVALID_INPUT", "fact u64 is outside signed-64 range");
    return value;
  }
  frame(maximum: number): Uint8Array {
    const length = this.u32();
    if (length > maximum || this.#offset > this.#bytes.byteLength - length) fail("INVALID_INPUT", "fact frame is invalid");
    const result = this.#bytes.slice(this.#offset, this.#offset + length);
    this.#offset += length;
    return result;
  }
  text(maximum = 1_024, minimum = 0): string {
    const bytes = this.frame(maximum);
    if (bytes.byteLength < minimum) fail("INVALID_INPUT", "fact text is too short");
    let value: string;
    try { value = REFLECT_APPLY(TEXT_DECODER_DECODE, TEXT_DECODER, [bytes]) as string; }
    catch { fail("INVALID_INPUT", "fact text is not UTF-8"); }
    if (!equalBytes(bytes, utf8(value!)) || value!.includes("\0")) fail("INVALID_INPUT", "fact text is not canonical");
    return value!;
  }
  optional(): bigint | null {
    const tag = this.byte();
    if (tag === 0) return null;
    if (tag !== 1) fail("INVALID_INPUT", "fact optional-u64 tag is invalid");
    const value = this.u64();
    if (value === 0n) fail("INVALID_INPUT", "fact optional revision must be positive");
    return value;
  }
  end(): void { if (this.#offset !== this.#bytes.byteLength) fail("INVALID_INPUT", "fact identity has an unknown tail"); }
}

function parseFactIdentity(bytes: Uint8Array): FactIdentity {
  const owned = copyBytes(bytes);
  const prefix = domain("agent-platform/registry-fact-identity/v1");
  if (owned.byteLength < prefix.byteLength || !equalBytes(owned.slice(0, prefix.byteLength), prefix)) {
    fail("INVALID_INPUT", "fact identity domain is invalid");
  }
  const reader = new ByteReader(owned.slice(prefix.byteLength));
  const servicePrincipalId = requireText(reader.text(1_024, 1), 1, 1_024);
  const requestApplicationId = requireText(reader.text(1_024, 1), 1, 1_024);
  const requestInstallationId = requireId(reader.text(26, 26), "ins_");
  const action = reader.text(1_024, 1);
  if (action !== "CONVERSATION_MANAGE" && action !== "INTERACTION_POLICY_MANAGE") {
    fail("INVALID_INPUT", "fact action is invalid");
  }
  const subject = requireSubject(reader.text(16, 1), reader.text(1_024), reader.text(1_024, 1));
  const authorizationRevision = reader.u64();
  if (authorizationRevision === 0n) fail("INVALID_INPUT", "fact authorization revision must be positive");
  const conversationRevision = reader.optional();
  const conversationAgentRevision = reader.optional();
  if (reader.optional() !== null) fail("INVALID_INPUT", "policy fact has an interaction revision");
  const expectedTargetRevision = reader.optional();
  if (reader.optional() !== null) fail("INVALID_INPUT", "policy fact has an Agent row version");
  const routeReader = new ByteReader(reader.frame(32_768));
  reader.end();
  const tag = routeReader.byte();
  if (tag !== 0x07 && tag !== 0x08 && tag !== 0x09 && tag !== 0x0a) fail("INVALID_INPUT", "policy route tag is invalid");
  const conversationId = requireId(routeReader.text(26, 26), "cnv_");
  let agentId: string | null = null;
  let targetAction: string | null = null;
  let subjectKind: SubjectKind | null = null;
  let subjectIssuer: string | null = null;
  let subjectId: string | null = null;
  let desiredStatus: Status | null = null;
  let targetExpected: bigint | null = null;
  if (tag === 0x08) {
    desiredStatus = requireStatus(routeReader.text(8, 1));
    targetExpected = routeReader.u64();
    if (targetExpected === 0n) fail("INVALID_INPUT", "status expected revision must be positive");
  } else if (tag === 0x09) {
    agentId = requireId(routeReader.text(26, 26), "agt_");
    desiredStatus = requireStatus(routeReader.text(8, 1));
    targetExpected = routeReader.optional();
  } else if (tag === 0x0a) {
    agentId = requireId(routeReader.text(26, 26), "agt_");
    targetAction = routeReader.text(1_024, 1);
    if (!INTERACTION_ACTIONS.has(targetAction)) fail("INVALID_INPUT", "fact interaction action is invalid");
    const targetSubject = requireSubject(routeReader.text(16, 1), routeReader.text(1_024), routeReader.text(1_024, 1));
    subjectKind = targetSubject[0]; subjectIssuer = targetSubject[1]; subjectId = targetSubject[2];
    desiredStatus = requireStatus(routeReader.text(8, 1));
    targetExpected = routeReader.optional();
  }
  routeReader.end();
  if (targetExpected !== expectedTargetRevision) fail("INVALID_INPUT", "fact expected revision differs from route target");
  const fact = OBJECT_FREEZE({
    servicePrincipalId, requestApplicationId, requestInstallationId,
    authorizingAction: action, matchedSubjectKind: subject[0], matchedSubjectIssuer: subject[1],
    matchedSubjectId: subject[2], authorizationRevision, conversationRevision,
    conversationAgentRevision, expectedTargetRevision, tag, conversationId, agentId,
    targetAction, subjectKind, subjectIssuer, subjectId, desiredStatus,
  });
  if (!equalBytes(encodeFactIdentity(fact), owned)) fail("INVALID_INPUT", "fact identity is not canonical");
  return fact;
}

function factFor(
  route: CapturedRoute,
  conversationId: string,
  admission: Admission,
  request: RegistryAuthenticatedRequestContextV12,
  service: RegistryAuthenticatedServiceContextV12,
): FactIdentity {
  return OBJECT_FREEZE({
    servicePrincipalId: service.servicePrincipalId,
    requestApplicationId: request.applicationId,
    requestInstallationId: request.installationId,
    authorizingAction: route.tag <= 0x08 ? "CONVERSATION_MANAGE" : "INTERACTION_POLICY_MANAGE",
    matchedSubjectKind: admission.matchedSubjectKind,
    matchedSubjectIssuer: admission.matchedSubjectIssuer,
    matchedSubjectId: admission.matchedSubjectId,
    authorizationRevision: admission.authorizationRevision,
    conversationRevision: route.tag >= 0x09 ? admission.conversationRevision : null,
    conversationAgentRevision: route.tag === 0x0a ? admission.membershipRevision : null,
    expectedTargetRevision: route.expectedRevision,
    tag: route.tag, conversationId, agentId: route.agentId,
    targetAction: route.targetAction, subjectKind: route.subjectKind,
    subjectIssuer: route.subjectIssuer, subjectId: route.subjectId,
    desiredStatus: route.tag === 0x07 ? null : route.desiredStatus,
  });
}

function issueRequest(
  route: CapturedRoute,
  ids: Identifiers,
  fact: FactIdentity,
  request: RegistryAuthenticatedRequestContextV12,
  admission: Admission,
  expiresAtMs: bigint,
): RegistryWriteHandleIssueRequestV12 {
  const requestBytes = copyBytes(route.requestCanonicalBytes);
  const action = route.tag <= 0x08 ? "CONVERSATION_MANAGE" : "INTERACTION_POLICY_MANAGE";
  const factKind = route.tag <= 0x08 ? "CONVERSATION_REVISION"
    : route.tag === 0x09 ? "CONVERSATION_AGENT_REVISION" : "INTERACTION_GRANT_REVISION";
  return exactRecord([
    ["action", action], ["operationId", ids.operationId], ["assertionId", ids.assertionId],
    ["auditEventId", ids.auditEventId], ["factKind", factKind], ["orgId", request.orgId],
    ["actorId", request.actorId], ["authSessionId", request.authSessionId],
    ["applicationId", request.applicationId], ["installationId", request.installationId],
    ["conversationId", fact.conversationId], ["agentId", route.agentId], ["sessionId", null],
    ["factIdentityCanonicalBytes", encodeFactIdentity(fact)],
    ["requestCanonicalBytes", requestBytes], ["requestDigest", sha256(requestBytes)],
    ["traceId", ids.traceId], ["issuedAtMs", admission.nowMs], ["expiresAtMs", expiresAtMs],
  ]);
}

function verifyComparison(
  route: CapturedRoute,
  comparison: RegistryVerifiedWriteHandleComparisonV12,
  request: RegistryAuthenticatedRequestContextV12,
  service: RegistryAuthenticatedServiceContextV12,
): Readonly<{ readonly ids: Identifiers; readonly fact: FactIdentity }> {
  const fact = parseFactIdentity(comparison.factIdentityCanonicalBytes);
  const expectedAction = route.tag <= 0x08 ? "CONVERSATION_MANAGE" : "INTERACTION_POLICY_MANAGE";
  const expectedFact = route.tag <= 0x08 ? "CONVERSATION_REVISION"
    : route.tag === 0x09 ? "CONVERSATION_AGENT_REVISION" : "INTERACTION_GRANT_REVISION";
  if (
    comparison.action !== expectedAction || comparison.factKind !== expectedFact ||
    comparison.orgId !== request.orgId || comparison.actorId !== request.actorId ||
    comparison.authSessionId !== request.authSessionId ||
    comparison.applicationId !== request.applicationId ||
    comparison.installationId !== request.installationId ||
    comparison.conversationId !== fact.conversationId || comparison.agentId !== route.agentId ||
    comparison.sessionId !== null || fact.tag !== route.tag ||
    fact.authorizingAction !== expectedAction ||
    fact.servicePrincipalId !== service.servicePrincipalId ||
    fact.requestApplicationId !== request.applicationId ||
    fact.requestInstallationId !== request.installationId ||
    fact.agentId !== route.agentId || fact.targetAction !== route.targetAction ||
    fact.subjectKind !== route.subjectKind || fact.subjectIssuer !== route.subjectIssuer ||
    fact.subjectId !== route.subjectId || fact.expectedTargetRevision !== route.expectedRevision ||
    fact.desiredStatus !== (route.tag === 0x07 ? null : route.desiredStatus) ||
    (route.tag >= 0x09) !== (fact.conversationRevision !== null) ||
    (route.tag === 0x0a) !== (fact.conversationAgentRevision !== null) ||
    !equalBytes(comparison.requestCanonicalBytes, route.requestCanonicalBytes) ||
    !equalBytes(comparison.requestDigest, sha256(route.requestCanonicalBytes))
  ) fail("INVALID_INPUT", "write handle does not match the canonical policy request");
  requireBigint(comparison.issuedAtMs, 0n, "handle issue time");
  requireBigint(comparison.expiresAtMs, 0n, "handle expiry time");
  if (
    comparison.issuedAtMs >= comparison.expiresAtMs ||
    comparison.expiresAtMs - comparison.issuedAtMs > HANDLE_TTL_MS
  ) fail("INVALID_INPUT", "write handle interval is invalid");
  const ids = OBJECT_FREEZE({
    operationId: requireId(comparison.operationId, "rwo_"),
    assertionId: requireId(comparison.assertionId, "asn_"),
    auditEventId: requireId(comparison.auditEventId, "aud_"),
    traceId: requireId(comparison.traceId, "trc_"),
    conversationId: route.tag === 0x07 ? requireId(fact.conversationId, "cnv_") : null,
  });
  return OBJECT_FREEZE({ ids, fact });
}

function sameAuthorization(fact: FactIdentity, admission: Admission): boolean {
  return fact.matchedSubjectKind === admission.matchedSubjectKind &&
    fact.matchedSubjectIssuer === admission.matchedSubjectIssuer &&
    fact.matchedSubjectId === admission.matchedSubjectId &&
    fact.authorizationRevision === admission.authorizationRevision;
}

function sameRetainedPrestate(fact: FactIdentity, admission: Admission): boolean {
  return fact.conversationRevision === (fact.tag >= 0x09 ? admission.conversationRevision : null) &&
    fact.conversationAgentRevision === (fact.tag === 0x0a ? admission.membershipRevision : null);
}

function occupancy(
  database: DatabaseSync,
  ids: Identifiers,
  request: RegistryAuthenticatedRequestContextV12,
  conversationId: string,
): readonly bigint[] {
  const row = bigintStatement(database, ID_OCCUPANCY_SQL).get(
    ids.operationId, ids.assertionId, ids.auditEventId, ids.traceId,
    request.orgId, request.applicationId, request.installationId, conversationId,
  ) as SqlRow | undefined;
  if (row === undefined) fail("CORRUPT_STORED_STATE", "id occupancy returned no row");
  return OBJECT_FREEZE([
    requireBigint(row.operation_id_count, 0n, "operation id count"),
    requireBigint(row.assertion_id_count, 0n, "assertion id count"),
    requireBigint(row.audit_event_id_count, 0n, "audit id count"),
    requireBigint(row.trace_id_count, 0n, "trace id count"),
    requireBigint(row.conversation_id_count, 0n, "conversation id count"),
  ]);
}

function anyOccupied(counts: readonly bigint[], tag: RouteTag): boolean {
  const end = tag === 0x07 ? counts.length : counts.length - 1;
  for (let index = 0; index < end; index += 1) if (counts[index] !== 0n) return true;
  return false;
}

function exactOwnOccupancy(counts: readonly bigint[], tag: RouteTag): boolean {
  const end = tag === 0x07 ? counts.length : counts.length - 1;
  for (let index = 0; index < end; index += 1) {
    if (counts[index] !== 1n) return false;
  }
  return true;
}

function graphRow(database: DatabaseSync, tag: RouteTag, operationId: string): SqlRow | null {
  const sql = tag <= 0x08 ? CONVERSATION_GRAPH_SQL
    : tag === 0x09 ? MEMBERSHIP_GRAPH_SQL : INTERACTION_GRANT_GRAPH_SQL;
  const rows = bigintStatement(database, sql).all(operationId) as SqlRow[];
  if (rows.length === 0) return null;
  if (rows.length !== 1) fail("CORRUPT_STORED_STATE", "policy graph is not unique");
  return rows[0]!;
}

function exactGraph(
  database: DatabaseSync,
  route: CapturedRoute,
  comparison: RegistryVerifiedWriteHandleComparisonV12,
  fact: FactIdentity,
  service: RegistryAuthenticatedServiceContextV12,
): VerifiedGraph | null {
  const row = graphRow(database, route.tag, comparison.operationId);
  if (row === null) return null;
  const resultingRevision = requireBigint(row.resulting_revision, 1n, "resulting revision");
  const selectorCurrentRevision = requireBigint(
    row.selector_current_revision,
    1n,
    "selector current revision",
  );
  const committedAtMs = requireBigint(row.committed_at_ms, 0n, "committed time");
  const expectedResultingRevision = route.tag === 0x07 || route.expectedRevision === null
    ? 1n
    : route.expectedRevision + 1n;
  const expectedAction = route.tag <= 0x08 ? "CONVERSATION_MANAGE" : "INTERACTION_POLICY_MANAGE";
  const expectedFact = route.tag <= 0x08 ? "CONVERSATION_REVISION"
    : route.tag === 0x09 ? "CONVERSATION_AGENT_REVISION" : "INTERACTION_GRANT_REVISION";
  const expectedAudit = route.tag <= 0x08 ? "CONVERSATION_CHANGED"
    : route.tag === 0x09 ? "CONVERSATION_AGENT_CHANGED" : "INTERACTION_GRANT_CHANGED";
  if (
    row.operation_id !== comparison.operationId || row.org_id !== comparison.orgId ||
    row.application_id !== comparison.applicationId || row.installation_id !== comparison.installationId ||
    row.auth_session_id !== comparison.authSessionId || row.actor_id !== comparison.actorId ||
    row.authorizing_action !== expectedAction || row.fact_kind !== expectedFact ||
    row.assertion_id !== comparison.assertionId || row.audit_event_id !== comparison.auditEventId ||
    row.trace_id !== comparison.traceId || row.executor_service_principal_id !== service.servicePrincipalId ||
    row.issued_at_ms !== comparison.issuedAtMs || row.expires_at_ms !== comparison.expiresAtMs ||
    committedAtMs < comparison.issuedAtMs || committedAtMs >= comparison.expiresAtMs ||
    row.conversation_id !== fact.conversationId || row.agent_id !== route.agentId ||
    row.desired_status !== route.desiredStatus || row.expected_revision !== route.expectedRevision ||
    resultingRevision !== expectedResultingRevision || selectorCurrentRevision < resultingRevision ||
    row.assertion_action !== expectedAction ||
    row.assertion_org_id !== comparison.orgId ||
    row.assertion_auth_session_id !== comparison.authSessionId ||
    row.assertion_actor_id !== comparison.actorId ||
    row.assertion_operation_id !== comparison.operationId ||
    row.authorization_plane !== (route.tag <= 0x08 ? "ORG_ADMIN" : "AGENT_ADMIN") ||
    row.assertion_authorizing_action !== expectedAction ||
    row.assertion_application_id !== comparison.applicationId ||
    row.assertion_installation_id !== comparison.installationId ||
    row.assertion_conversation_id !== fact.conversationId ||
    row.assertion_agent_id !== route.agentId ||
    row.assertion_session_id !== null ||
    row.matched_subject_kind !== fact.matchedSubjectKind ||
    row.matched_subject_issuer !== fact.matchedSubjectIssuer ||
    row.matched_subject_id !== fact.matchedSubjectId ||
    row.authorization_revision !== fact.authorizationRevision ||
    row.assertion_conversation_revision !== fact.conversationRevision ||
    row.assertion_conversation_agent_revision !== fact.conversationAgentRevision ||
    row.assertion_interaction_grant_revision !== null ||
    row.assertion_expected_target_revision !== fact.expectedTargetRevision ||
    row.assertion_expected_agent_row_version !== null ||
    row.assertion_trace_id !== comparison.traceId ||
    row.assertion_expires_at_ms !== comparison.expiresAtMs ||
    row.assertion_created_at_ms !== committedAtMs || row.audit_action !== expectedAudit ||
    row.audit_org_id !== comparison.orgId || row.audit_actor_id !== comparison.actorId ||
    row.audit_service_principal_id !== service.servicePrincipalId ||
    row.audit_trace_id !== comparison.traceId || row.audit_created_at_ms !== committedAtMs ||
    row.audit_fact_revision !== resultingRevision ||
    row.audit_application_id !== comparison.applicationId ||
    row.audit_installation_id !== comparison.installationId ||
    row.audit_conversation_id !== fact.conversationId || row.audit_agent_id !== route.agentId ||
    row.audit_session_id !== null || row.audit_config_version !== null ||
    row.audit_configuration_digest !== null || row.audit_resolved_bundle_digest !== null ||
    row.audit_asset_version_id !== null || row.audit_asset_kind !== null ||
    row.audit_asset_digest !== null ||
    row.audit_policy_action !== route.targetAction || row.audit_subject_kind !== route.subjectKind ||
    row.audit_subject_issuer !== route.subjectIssuer || row.audit_subject_id !== route.subjectId ||
    row.audit_resulting_status !== route.desiredStatus ||
    row.revision_org_id !== comparison.orgId ||
    row.revision_application_id !== comparison.applicationId ||
    row.revision_installation_id !== comparison.installationId ||
    row.revision_conversation_id !== fact.conversationId ||
    row.revision_revision !== resultingRevision || row.revision_status !== route.desiredStatus ||
    row.revision_operation_id !== comparison.operationId || row.revision_actor_id !== comparison.actorId ||
    row.revision_assertion_id !== comparison.assertionId ||
    row.revision_audit_event_id !== comparison.auditEventId ||
    row.revision_trace_id !== comparison.traceId || row.revision_changed_at_ms !== committedAtMs
  ) fail("CORRUPT_STORED_STATE", "stored policy graph fields are not exact");
  if (
    row.session_id !== null || row.target_admin_action !== null ||
    row.target_interaction_action !== route.targetAction ||
    row.subject_kind !== route.subjectKind || row.subject_issuer !== route.subjectIssuer ||
    row.subject_id !== route.subjectId ||
    row.expected_agent_current_config_version !== null ||
    row.expected_agent_next_config_version !== null || row.expected_agent_row_version !== null ||
    row.expected_agent_display_name !== null || row.expected_agent_status !== null ||
    row.expected_agent_creator_actor_id !== null || row.expected_agent_creator_assertion_id !== null ||
    row.expected_agent_creator_trace_id !== null || row.expected_agent_created_at_ms !== null ||
    row.expected_agent_updated_at_ms !== null || row.config_version !== null ||
    row.configuration_digest !== null || row.resolved_bundle_digest !== null ||
    row.asset_version_id !== null || row.asset_kind !== null || row.asset_digest !== null ||
    row.agent_fact_assertion_id !== null || row.org_grant_fact_operation_id !== null ||
    row.agent_grant_fact_operation_id !== null || row.config_fact_assertion_id !== null ||
    row.asset_fact_assertion_id !== null || row.session_binding_fact_operation_id !== null
  ) fail("CORRUPT_STORED_STATE", "stored policy operation nullability is not exact");
  if (route.tag <= 0x08) {
    if (row.revision_agent_id !== undefined || row.revision_action !== undefined) {
      fail("CORRUPT_STORED_STATE", "conversation revision projection is not exact");
    }
  } else if (route.tag === 0x09) {
    if (row.revision_agent_id !== route.agentId) {
      fail("CORRUPT_STORED_STATE", "membership revision identity is not exact");
    }
  } else if (
    row.revision_agent_id !== route.agentId || row.revision_action !== route.targetAction ||
    row.revision_subject_kind !== route.subjectKind ||
    row.revision_subject_issuer !== route.subjectIssuer || row.revision_subject_id !== route.subjectId
  ) fail("CORRUPT_STORED_STATE", "interaction-grant revision identity is not exact");
  if (
    (route.tag <= 0x08 && (
      row.conversation_fact_operation_id !== comparison.operationId ||
      row.conversation_agent_fact_operation_id !== null ||
      row.interaction_grant_fact_operation_id !== null
    )) ||
    (route.tag === 0x09 && (
      row.conversation_fact_operation_id !== null ||
      row.conversation_agent_fact_operation_id !== comparison.operationId ||
      row.interaction_grant_fact_operation_id !== null
    )) ||
    (route.tag === 0x0a && (
      row.conversation_fact_operation_id !== null ||
      row.conversation_agent_fact_operation_id !== null ||
      row.interaction_grant_fact_operation_id !== comparison.operationId
    ))
  ) fail("CORRUPT_STORED_STATE", "stored policy operation carrier is not exact");
  const requestBytes = row.canonical_request_bytes;
  const requestDigest = row.canonical_request_digest;
  if (
    typeof requestBytes !== "object" || requestBytes === null ||
    OBJECT_GET_PROTOTYPE_OF(requestBytes) !== Uint8Array.prototype ||
    typeof requestDigest !== "object" || requestDigest === null ||
    OBJECT_GET_PROTOTYPE_OF(requestDigest) !== Uint8Array.prototype ||
    !equalBytes(requestBytes as Uint8Array, comparison.requestCanonicalBytes) ||
    !equalBytes(requestDigest as Uint8Array, comparison.requestDigest)
  ) fail("CORRUPT_STORED_STATE", "stored policy request bytes are not exact");
  return OBJECT_FREEZE({
    operationId: comparison.operationId,
    resultingRevision,
    conversationId: fact.conversationId,
    status: route.desiredStatus,
  });
}

function changedResult(kind: "CHANGED" | "REPLAYED", graph: VerifiedGraph): RegistryPolicyChangeResultV12 {
  return exactRecord([
    ["kind", kind], ["operationId", graph.operationId],
    ["revision", REFLECT_APPLY(BIGINT_TO_STRING, graph.resultingRevision, [])],
  ]);
}

function unchangedResult(revision: bigint): RegistryPolicyChangeResultV12 {
  return exactRecord([
    ["kind", "UNCHANGED"],
    ["currentRevision", REFLECT_APPLY(BIGINT_TO_STRING, revision, [])],
  ]);
}

function conversationResult(kind: "CREATED" | "REPLAYED", graph: VerifiedGraph, request: RegistryAuthenticatedRequestContextV12): RegistryConversationCreateResultV12 {
  return exactRecord([
    ["kind", kind], ["operationId", graph.operationId], ["orgId", request.orgId],
    ["applicationId", request.applicationId], ["installationId", request.installationId],
    ["conversationId", graph.conversationId], ["revision", "1"], ["status", "ACTIVE"],
  ]);
}

function isBusy(error: unknown): boolean {
  return typeof error === "object" && error !== null &&
    (error as { readonly code?: unknown }).code === "ERR_SQLITE_ERROR" &&
    ((error as { readonly errcode?: unknown }).errcode === 5 ||
      (error as { readonly errcode?: unknown }).errcode === 6);
}

function isKnownForeignKeyCommitRejection(error: unknown, database: DatabaseSync): boolean {
  return typeof error === "object" && error !== null &&
    (error as { readonly code?: unknown }).code === "ERR_SQLITE_ERROR" &&
    (error as { readonly errcode?: unknown }).errcode === 787 && database.isTransaction;
}

export function createRegistryConversationPolicySqliteV12(
  input: RegistryConversationPolicySqliteFactoryInputV12,
): RegistryConversationPolicyWriterV12 {
  const dependencies = captureFactoryInput(input);
  const writerDatabase = requireDatabase(dependencies.configuredWriterConnection, "writer");
  if (typeof dependencies.openFreshClassifierConnection !== "function") {
    throw new TypeError("conversation-policy fresh classifier opener is required");
  }
  const writerBrand = new WeakSet<object>();
  let discarded = false;

  const acceptContexts = (
    requestValue: RegistryAuthenticatedRequestContextV12,
    serviceValue: RegistryAuthenticatedServiceContextV12,
  ): readonly [RegistryAuthenticatedRequestContextV12, RegistryAuthenticatedServiceContextV12] => {
    let request: RegistryAuthenticatedRequestContextV12;
    let service: RegistryAuthenticatedServiceContextV12;
    try {
      request = dependencies.requestContextAcceptor.accept(requestValue);
      service = dependencies.serviceContextAcceptor.accept(serviceValue);
    } catch {
      fail("UNAUTHENTICATED", "Registry request provenance was rejected");
    }
    requireText(request.orgId, 1, 1_024); requireText(request.applicationId, 1, 1_024);
    requireId(request.installationId, "ins_"); requireId(request.authSessionId, "was_");
    requireId(request.actorId, "act_"); requireText(request.providerIssuer, 1, 1_024);
    requireBigint(request.expiresAtMs, 0n, "request expiry");
    requireText(service.servicePrincipalId, 1, 1_024);
    return OBJECT_FREEZE([request, service]);
  };

  const openFresh = (): DatabaseSync => {
    const candidate = dependencies.openFreshClassifierConnection();
    try {
      const database = requireDatabase(candidate, "classifier");
      if (database === writerDatabase) {
        throw new TypeError("conversation-policy classifier is not fresh");
      }
      return database;
    } catch (error) {
      if (
        candidate !== writerDatabase && typeof candidate === "object" && candidate !== null &&
        OBJECT_GET_PROTOTYPE_OF(candidate) === DatabaseSync.prototype &&
        (candidate as DatabaseSync).isOpen
      ) {
        try { (candidate as DatabaseSync).close(); }
        catch (cleanupError) {
          throw new AggregateError([error, cleanupError], "conversation-policy classifier validation cleanup failed");
        }
      }
      throw error;
    }
  };

  type Classification = "EXACT" | "ID_COLLISION" | "ABSENT" | "CORRUPT";

  const classify = (
    route: CapturedRoute,
    request: RegistryAuthenticatedRequestContextV12,
    service: RegistryAuthenticatedServiceContextV12,
    comparison: RegistryVerifiedWriteHandleComparisonV12,
    fact: FactIdentity,
    ids: Identifiers,
  ): Classification => {
    const database = openFresh();
    try {
      return withSnapshot(database, () => {
        const admission = readAdmission(database, request, service, route);
        if (!sameAuthorization(fact, admission)) {
          fail("FORBIDDEN", "current policy authorization changed");
        }
        const counts = occupancy(database, ids, request, fact.conversationId);
        if (anyOccupied(counts, route.tag)) {
          try {
            const graph = exactGraph(database, route, comparison, fact, service);
            if (graph !== null && exactOwnOccupancy(counts, route.tag)) return "EXACT";
            return "CORRUPT";
          } catch (error) {
            if (error instanceof RegistryWriterErrorV12 && error.code === "CORRUPT_STORED_STATE") return "CORRUPT";
            throw error;
          }
        }
        if (route.tag === 0x07) return counts[4] === 0n ? "ABSENT" : "ID_COLLISION";
        return "ABSENT";
      });
    } finally {
      if (database.isOpen) database.close();
    }
  };

  const disclose = (
    route: CapturedRoute,
    request: RegistryAuthenticatedRequestContextV12,
    service: RegistryAuthenticatedServiceContextV12,
    comparison: RegistryVerifiedWriteHandleComparisonV12,
    fact: FactIdentity,
    kind: "CREATED" | "CHANGED" | "REPLAYED",
  ): RegistryConversationCreateResultV12 | RegistryPolicyChangeResultV12 => {
    const database = openFresh();
    try {
      return withSnapshot(database, () => {
        const admission = readAdmission(database, request, service, route);
        if (!sameAuthorization(fact, admission)) {
          fail("FORBIDDEN", "current policy authorization changed");
        }
        const graph = exactGraph(database, route, comparison, fact, service);
        if (graph === null) fail("CORRUPT_STORED_STATE", "committed policy graph is absent");
        if (route.tag === 0x07) return conversationResult(kind === "CREATED" ? "CREATED" : "REPLAYED", graph, request);
        return changedResult(kind === "CHANGED" ? "CHANGED" : "REPLAYED", graph);
      });
    } finally {
      if (database.isOpen) database.close();
    }
  };

  const prepare = (
    tag: RouteTag,
    requestValue: RegistryAuthenticatedRequestContextV12,
    serviceValue: RegistryAuthenticatedServiceContextV12,
    inputValue: unknown,
  ): RegistryPreparedWriteResultV12 => {
    if (discarded || !writerDatabase.isOpen) fail("UNAVAILABLE", "conversation-policy writer is discarded");
    const contexts = acceptContexts(requestValue, serviceValue);
    const request = contexts[0]; const service = contexts[1];
    const route = canonicalize(tag, inputValue);
    const admission = readAdmission(writerDatabase, request, service, route);
    resolveTransition(route, admission);
    const expiresAtMs = [
      admission.nowMs + HANDLE_TTL_MS, admission.authorityExpiresAtMs, request.expiresAtMs,
    ].reduce((left, right) => left < right ? left : right);
    if (expiresAtMs <= admission.nowMs) fail("UNAUTHENTICATED", "policy handle has no live interval");
    const ids = drawIdentifiers(tag);
    const conversationId = ids.conversationId ?? route.conversationId!;
    const fact = factFor(route, conversationId, admission, request, service);
    const issuer = tag === 0x07 ? dependencies.createConversationIssuer
      : tag === 0x08 ? dependencies.setConversationStatusIssuer
        : tag === 0x09 ? dependencies.setConversationAgentIssuer
          : dependencies.setInteractionGrantIssuer;
    return issuer.issue(issueRequest(route, ids, fact, request, admission, expiresAtMs));
  };

  const insertGraph = (
    route: CapturedRoute,
    request: RegistryAuthenticatedRequestContextV12,
    service: RegistryAuthenticatedServiceContextV12,
    comparison: RegistryVerifiedWriteHandleComparisonV12,
    fact: FactIdentity,
    ids: Identifiers,
    admission: Admission,
    resultingRevision: bigint,
  ): VerifiedGraph => {
    let operationRow: SqlRow | undefined;
    if (route.tag <= 0x08) {
      operationRow = bigintStatement(writerDatabase, INSERT_CONVERSATION_OPERATION_SQL).get(
        ids.operationId, request.orgId, request.applicationId, request.installationId,
        request.authSessionId, request.actorId, copyBytes(comparison.requestCanonicalBytes),
        copyBytes(comparison.requestDigest), ids.assertionId, ids.auditEventId, ids.traceId,
        service.servicePrincipalId, comparison.issuedAtMs, comparison.expiresAtMs,
        fact.conversationId, route.desiredStatus, route.expectedRevision,
        resultingRevision, ids.operationId,
      ) as SqlRow | undefined;
    } else if (route.tag === 0x09) {
      operationRow = bigintStatement(writerDatabase, INSERT_MEMBERSHIP_OPERATION_SQL).get(
        ids.operationId, request.orgId, request.applicationId, request.installationId,
        request.authSessionId, request.actorId, copyBytes(comparison.requestCanonicalBytes),
        copyBytes(comparison.requestDigest), ids.assertionId, ids.auditEventId, ids.traceId,
        service.servicePrincipalId, comparison.issuedAtMs, comparison.expiresAtMs,
        route.agentId!, fact.conversationId, route.desiredStatus, route.expectedRevision,
        resultingRevision, ids.operationId,
      ) as SqlRow | undefined;
    } else {
      operationRow = bigintStatement(writerDatabase, INSERT_INTERACTION_GRANT_OPERATION_SQL).get(
        ids.operationId, request.orgId, request.applicationId, request.installationId,
        request.authSessionId, request.actorId, copyBytes(comparison.requestCanonicalBytes),
        copyBytes(comparison.requestDigest), ids.assertionId, ids.auditEventId, ids.traceId,
        service.servicePrincipalId, comparison.issuedAtMs, comparison.expiresAtMs,
        route.agentId!, fact.conversationId, route.targetAction!, route.subjectKind!,
        route.subjectIssuer!, route.subjectId!, route.desiredStatus, route.expectedRevision,
        resultingRevision, ids.operationId,
      ) as SqlRow | undefined;
    }
    const committedAtMs = requireBigint(operationRow?.committed_at_ms, 0n, "policy commit time");
    if (route.tag <= 0x08) {
      writerDatabase.prepare(INSERT_CONVERSATION_ASSERTION_SQL).run(
        ids.assertionId, request.orgId, request.applicationId, request.installationId,
        request.authSessionId, request.actorId, ids.operationId, fact.conversationId,
        fact.matchedSubjectKind, fact.matchedSubjectIssuer, fact.matchedSubjectId,
        fact.authorizationRevision, fact.expectedTargetRevision, ids.traceId,
        comparison.expiresAtMs, committedAtMs,
      );
      writerDatabase.prepare(INSERT_CONVERSATION_AUDIT_SQL).run(
        ids.auditEventId, ids.assertionId, ids.operationId, request.orgId, request.actorId,
        service.servicePrincipalId, ids.traceId, committedAtMs, resultingRevision,
        request.applicationId, request.installationId, fact.conversationId, route.desiredStatus,
      );
      if (route.tag === 0x07) {
        writerDatabase.prepare(INSERT_CONVERSATION_SELECTOR_SQL).run(
          request.orgId, request.applicationId, request.installationId, fact.conversationId, resultingRevision,
        );
      } else {
        writerDatabase.prepare(UPDATE_CONVERSATION_SELECTOR_SQL).run(
          resultingRevision, request.orgId, request.applicationId, request.installationId,
          fact.conversationId, route.expectedRevision!, admission.targetStatus!,
        );
        const changed = bigintStatement(writerDatabase, CHANGES_SQL).get() as SqlRow | undefined;
        if (requireBigint(changed?.changed_count, 0n, "conversation CAS changes") !== 1n) {
          fail("REVISION_CONFLICT", "conversation selector CAS lost");
        }
      }
      writerDatabase.prepare(INSERT_CONVERSATION_REVISION_SQL).run(
        request.orgId, request.applicationId, request.installationId, fact.conversationId,
        resultingRevision, route.desiredStatus, ids.operationId, request.actorId,
        ids.assertionId, ids.auditEventId, ids.traceId, committedAtMs,
      );
    } else if (route.tag === 0x09) {
      writerDatabase.prepare(INSERT_MEMBERSHIP_ASSERTION_SQL).run(
        ids.assertionId, request.orgId, request.applicationId, request.installationId,
        request.authSessionId, request.actorId, ids.operationId, route.agentId!, fact.conversationId,
        fact.matchedSubjectKind, fact.matchedSubjectIssuer, fact.matchedSubjectId,
        fact.authorizationRevision, fact.conversationRevision!, fact.expectedTargetRevision,
        ids.traceId, comparison.expiresAtMs, committedAtMs,
      );
      writerDatabase.prepare(INSERT_MEMBERSHIP_AUDIT_SQL).run(
        ids.auditEventId, ids.assertionId, ids.operationId, request.orgId, request.actorId,
        service.servicePrincipalId, ids.traceId, committedAtMs, resultingRevision,
        request.applicationId, request.installationId, fact.conversationId,
        route.agentId!, route.desiredStatus,
      );
      if (route.expectedRevision === null) {
        writerDatabase.prepare(INSERT_MEMBERSHIP_SELECTOR_SQL).run(
          request.orgId, request.applicationId, request.installationId,
          fact.conversationId, route.agentId!, resultingRevision,
        );
      } else {
        writerDatabase.prepare(UPDATE_MEMBERSHIP_SELECTOR_SQL).run(
          resultingRevision, request.orgId, request.applicationId, request.installationId,
          fact.conversationId, route.agentId!, route.expectedRevision,
        );
        const changed = bigintStatement(writerDatabase, CHANGES_SQL).get() as SqlRow | undefined;
        if (requireBigint(changed?.changed_count, 0n, "membership CAS changes") !== 1n) {
          fail("REVISION_CONFLICT", "membership selector CAS lost");
        }
      }
      writerDatabase.prepare(INSERT_MEMBERSHIP_REVISION_SQL).run(
        request.orgId, request.applicationId, request.installationId, fact.conversationId,
        route.agentId!, resultingRevision, route.desiredStatus, ids.operationId,
        request.actorId, ids.assertionId, ids.auditEventId, ids.traceId, committedAtMs,
      );
    } else {
      writerDatabase.prepare(INSERT_INTERACTION_GRANT_ASSERTION_SQL).run(
        ids.assertionId, request.orgId, request.applicationId, request.installationId,
        request.authSessionId, request.actorId, ids.operationId, route.agentId!, fact.conversationId,
        fact.matchedSubjectKind, fact.matchedSubjectIssuer, fact.matchedSubjectId,
        fact.authorizationRevision, fact.conversationRevision!, fact.conversationAgentRevision!,
        fact.expectedTargetRevision, ids.traceId, comparison.expiresAtMs, committedAtMs,
      );
      writerDatabase.prepare(INSERT_INTERACTION_GRANT_AUDIT_SQL).run(
        ids.auditEventId, ids.assertionId, ids.operationId, request.orgId, request.actorId,
        service.servicePrincipalId, ids.traceId, committedAtMs, resultingRevision,
        request.applicationId, request.installationId, fact.conversationId, route.agentId!,
        route.targetAction!, route.subjectKind!, route.subjectIssuer!, route.subjectId!, route.desiredStatus,
      );
      if (route.expectedRevision === null) {
        writerDatabase.prepare(INSERT_INTERACTION_GRANT_SELECTOR_SQL).run(
          request.orgId, request.applicationId, request.installationId, fact.conversationId,
          route.agentId!, route.targetAction!, route.subjectKind!, route.subjectIssuer!,
          route.subjectId!, resultingRevision,
        );
      } else {
        writerDatabase.prepare(UPDATE_INTERACTION_GRANT_SELECTOR_SQL).run(
          resultingRevision, request.orgId, request.applicationId, request.installationId,
          fact.conversationId, route.agentId!, route.targetAction!, route.subjectKind!,
          route.subjectIssuer!, route.subjectId!, route.expectedRevision,
        );
        const changed = bigintStatement(writerDatabase, CHANGES_SQL).get() as SqlRow | undefined;
        if (requireBigint(changed?.changed_count, 0n, "interaction-grant CAS changes") !== 1n) {
          fail("REVISION_CONFLICT", "interaction-grant selector CAS lost");
        }
      }
      writerDatabase.prepare(INSERT_INTERACTION_GRANT_REVISION_SQL).run(
        request.orgId, request.applicationId, request.installationId, fact.conversationId,
        route.agentId!, route.targetAction!, route.subjectKind!, route.subjectIssuer!, route.subjectId!,
        resultingRevision, route.desiredStatus, ids.operationId, request.actorId,
        ids.assertionId, ids.auditEventId, ids.traceId, committedAtMs,
      );
    }
    return OBJECT_FREEZE({
      operationId: ids.operationId,
      resultingRevision,
      conversationId: fact.conversationId,
      status: route.desiredStatus,
    });
  };

  const commit = (
    tag: RouteTag,
    requestValue: RegistryAuthenticatedRequestContextV12,
    serviceValue: RegistryAuthenticatedServiceContextV12,
    inputValue: unknown,
    operationHandle: string,
  ): RegistryConversationCreateResultV12 | RegistryPolicyChangeResultV12 => {
    if (discarded || !writerDatabase.isOpen) fail("UNAVAILABLE", "conversation-policy writer is discarded");
    const contexts = acceptContexts(requestValue, serviceValue);
    const request = contexts[0]; const service = contexts[1];
    const route = canonicalize(tag, inputValue);
    const comparison = dependencies.writeHandleAcceptor.accept(
      operationHandle, copyBytes(route.requestCanonicalBytes),
    );
    dependencies.actorFactIntegrityPort.assertExactActorFact(comparison);
    const verified = verifyComparison(route, comparison, request, service);
    const ids = verified.ids; const fact = verified.fact;

    const firstClassification = classify(route, request, service, comparison, fact, ids);
    if (firstClassification === "EXACT") {
      return disclose(route, request, service, comparison, fact, "REPLAYED");
    }
    if (firstClassification === "ID_COLLISION") fail("ID_COLLISION", "policy handle ids are occupied");
    if (firstClassification === "CORRUPT") fail("CORRUPT_STORED_STATE", "policy classifier found an impossible graph");

    let transactionOpen = false;
    let dmlStarted = false;
    let commitDispatched = false;
    let ambiguousCommit = false;
    let deferredError: unknown;
    let result: RegistryConversationCreateResultV12 | RegistryPolicyChangeResultV12 | null = null;
    try {
      try { writerDatabase.exec("BEGIN IMMEDIATE"); }
      catch (error) {
        if (!writerDatabase.isTransaction && isBusy(error)) fail("UNAVAILABLE", "conversation-policy writer is busy");
        discarded = true; try { writerDatabase.close(); } catch { /* terminal */ }
        throw error;
      }
      if (!writerDatabase.isTransaction) throw new Error("conversation-policy BEGIN did not open a transaction");
      transactionOpen = true;
      const admission = readAdmission(writerDatabase, request, service, route);
      if (!sameAuthorization(fact, admission)) fail("FORBIDDEN", "policy authorization changed");
      const counts = occupancy(writerDatabase, ids, request, fact.conversationId);
      if (anyOccupied(counts, route.tag)) {
        const graph = exactGraph(writerDatabase, route, comparison, fact, service);
        if (graph === null || !exactOwnOccupancy(counts, route.tag)) {
          fail("CORRUPT_STORED_STATE", "policy handle ids became non-exactly occupied");
        }
        writerDatabase.exec("ROLLBACK"); transactionOpen = false;
        result = route.tag === 0x07
          ? conversationResult("REPLAYED", graph, request)
          : changedResult("REPLAYED", graph);
      } else {
        if (admission.nowMs < comparison.issuedAtMs || admission.nowMs >= comparison.expiresAtMs) {
          fail("IDEMPOTENCY_EXPIRED", "policy handle is outside its commit interval");
        }
        requireParentPrestate(route, admission);
        if (!sameRetainedPrestate(fact, admission)) {
          fail("REVISION_CONFLICT", "policy retained parent revision changed after prepare");
        }
        const transition = resolveTransition(route, admission);
        if (transition.unchanged) {
          writerDatabase.exec("ROLLBACK"); transactionOpen = false;
          return unchangedResult(transition.resultingRevision);
        }
        dmlStarted = true;
        const graph = insertGraph(
          route, request, service, comparison, fact, ids, admission, transition.resultingRevision,
        );
        commitDispatched = true;
        writerDatabase.exec("COMMIT");
        if (writerDatabase.isTransaction) throw new Error("conversation-policy COMMIT left a transaction open");
        transactionOpen = false;
        result = route.tag === 0x07
          ? conversationResult("CREATED", graph, request)
          : changedResult("CHANGED", graph);
      }
    } catch (error) {
      deferredError = error;
      if (!commitDispatched) {
        try {
          if (transactionOpen || writerDatabase.isTransaction) writerDatabase.exec("ROLLBACK");
          transactionOpen = false;
        } catch (cleanupError) {
          discarded = true; try { writerDatabase.close(); } catch { /* terminal */ }
          throw new AggregateError([error, cleanupError], "policy write and rollback both failed");
        }
        if (!dmlStarted) throw error;
      } else if (isKnownForeignKeyCommitRejection(error, writerDatabase)) {
        try { writerDatabase.exec("ROLLBACK"); transactionOpen = false; }
        catch (cleanupError) {
          discarded = true; try { writerDatabase.close(); } catch { /* terminal */ }
          throw new AggregateError([error, cleanupError], "policy rejected COMMIT rollback failed");
        }
      } else {
        ambiguousCommit = true; discarded = true;
        try { writerDatabase.close(); } catch { /* terminal */ }
      }
      let classification: Classification;
      try { classification = classify(route, request, service, comparison, fact, ids); }
      catch (classificationError) {
        if (classificationError instanceof RegistryWriterErrorV12) throw classificationError;
        if (ambiguousCommit) fail("COMMIT_OUTCOME_UNKNOWN", "policy COMMIT could not be classified");
        throw classificationError;
      }
      if (classification === "EXACT") {
        if (!ambiguousCommit) fail("CORRUPT_STORED_STATE", "rolled-back policy attempt appears committed");
        return disclose(route, request, service, comparison, fact, "REPLAYED");
      } else if (classification === "ID_COLLISION") fail("ID_COLLISION", "policy handle ids collided");
      else if (classification === "CORRUPT") fail("CORRUPT_STORED_STATE", "policy classifier found corruption");
      else if (ambiguousCommit) fail("COMMIT_OUTCOME_UNKNOWN", "policy COMMIT has no durable exact graph");
      else throw deferredError;
    }
    if (result === null) throw deferredError;
    if (result.kind === "REPLAYED") {
      return disclose(route, request, service, comparison, fact, "REPLAYED");
    }
    return disclose(route, request, service, comparison, fact, route.tag === 0x07 ? "CREATED" : "CHANGED");
  };

  const writer = OBJECT_CREATE(null) as RegistryConversationPolicyWriterV12;
  const define = (name: keyof RegistryConversationPolicyWriterV12, value: Function): void => {
    OBJECT_DEFINE_PROPERTY(writer, name, { enumerable: true, value });
  };
  define("prepareCreateWebConversation", function prepareCreateWebConversation(
    this: RegistryConversationPolicyWriterV12,
    request: RegistryAuthenticatedRequestContextV12,
    service: RegistryAuthenticatedServiceContextV12,
    value: RegistryCreateWebConversationInputV12,
  ) {
    if (!(REFLECT_APPLY(WEAK_SET_HAS, writerBrand, [this as object]) as boolean)) throw new TypeError("invalid conversation-policy writer receiver");
    return prepare(0x07, request, service, value);
  });
  define("commitCreateWebConversation", function commitCreateWebConversation(
    this: RegistryConversationPolicyWriterV12,
    request: RegistryAuthenticatedRequestContextV12,
    service: RegistryAuthenticatedServiceContextV12,
    value: RegistryCreateWebConversationInputV12,
    handle: string,
  ) {
    if (!(REFLECT_APPLY(WEAK_SET_HAS, writerBrand, [this as object]) as boolean)) throw new TypeError("invalid conversation-policy writer receiver");
    return commit(0x07, request, service, value, handle) as RegistryConversationCreateResultV12;
  });
  define("prepareSetWebConversationStatus", function prepareSetWebConversationStatus(
    this: RegistryConversationPolicyWriterV12,
    request: RegistryAuthenticatedRequestContextV12,
    service: RegistryAuthenticatedServiceContextV12,
    value: RegistrySetWebConversationStatusInputV12,
  ) {
    if (!(REFLECT_APPLY(WEAK_SET_HAS, writerBrand, [this as object]) as boolean)) throw new TypeError("invalid conversation-policy writer receiver");
    return prepare(0x08, request, service, value);
  });
  define("commitSetWebConversationStatus", function commitSetWebConversationStatus(
    this: RegistryConversationPolicyWriterV12,
    request: RegistryAuthenticatedRequestContextV12,
    service: RegistryAuthenticatedServiceContextV12,
    value: RegistrySetWebConversationStatusInputV12,
    handle: string,
  ) {
    if (!(REFLECT_APPLY(WEAK_SET_HAS, writerBrand, [this as object]) as boolean)) throw new TypeError("invalid conversation-policy writer receiver");
    return commit(0x08, request, service, value, handle) as RegistryPolicyChangeResultV12;
  });
  define("prepareSetConversationAgentMembership", function prepareSetConversationAgentMembership(
    this: RegistryConversationPolicyWriterV12,
    request: RegistryAuthenticatedRequestContextV12,
    service: RegistryAuthenticatedServiceContextV12,
    value: RegistrySetConversationAgentMembershipInputV12,
  ) {
    if (!(REFLECT_APPLY(WEAK_SET_HAS, writerBrand, [this as object]) as boolean)) throw new TypeError("invalid conversation-policy writer receiver");
    return prepare(0x09, request, service, value);
  });
  define("commitSetConversationAgentMembership", function commitSetConversationAgentMembership(
    this: RegistryConversationPolicyWriterV12,
    request: RegistryAuthenticatedRequestContextV12,
    service: RegistryAuthenticatedServiceContextV12,
    value: RegistrySetConversationAgentMembershipInputV12,
    handle: string,
  ) {
    if (!(REFLECT_APPLY(WEAK_SET_HAS, writerBrand, [this as object]) as boolean)) throw new TypeError("invalid conversation-policy writer receiver");
    return commit(0x09, request, service, value, handle) as RegistryPolicyChangeResultV12;
  });
  define("prepareSetInteractionActionGrant", function prepareSetInteractionActionGrant(
    this: RegistryConversationPolicyWriterV12,
    request: RegistryAuthenticatedRequestContextV12,
    service: RegistryAuthenticatedServiceContextV12,
    value: RegistrySetInteractionActionGrantInputV12,
  ) {
    if (!(REFLECT_APPLY(WEAK_SET_HAS, writerBrand, [this as object]) as boolean)) throw new TypeError("invalid conversation-policy writer receiver");
    return prepare(0x0a, request, service, value);
  });
  define("commitSetInteractionActionGrant", function commitSetInteractionActionGrant(
    this: RegistryConversationPolicyWriterV12,
    request: RegistryAuthenticatedRequestContextV12,
    service: RegistryAuthenticatedServiceContextV12,
    value: RegistrySetInteractionActionGrantInputV12,
    handle: string,
  ) {
    if (!(REFLECT_APPLY(WEAK_SET_HAS, writerBrand, [this as object]) as boolean)) throw new TypeError("invalid conversation-policy writer receiver");
    return commit(0x0a, request, service, value, handle) as RegistryPolicyChangeResultV12;
  });
  REFLECT_APPLY(WEAK_SET_ADD, writerBrand, [writer]);
  return OBJECT_FREEZE(writer);
}
