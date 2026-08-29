/**
 * Bounded current-v12 model-only message kernel for the synthetic developer preview.
 *
 * This module deliberately owns a separate markerless SQLite database.  It is not a
 * contribution to the final control-plane manifest and must not be attached to, or
 * installed beside, the current 142-object Registry-local graph.  A trusted
 * composition revalidates current-v12 identity and SESSION_MESSAGE authorization
 * through the injected capabilities before this kernel consumes a handle.
 *
 * The useful boundary implemented here is intentionally narrow:
 *
 *   prepare -> opaque request-bound handle (at most 60 seconds)
 *   delivery -> one durable RUNNING Turn, globally and per-Session bounded
 *   model -> a closed MODEL_ONLY invocation with no Tools, Skills, or Workspace
 *   finish -> user and assistant entries become visible in one SQLite transaction
 *
 * There is no Fleet, Route, steering, Workspace, effect, legacy schema, migration,
 * repair, or product-initializer path in this file.
 */
import { Buffer } from "node:buffer";
import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { pathToFileURL } from "node:url";
import { TextDecoder, TextEncoder, types as utilTypes } from "node:util";

import {
  REGISTRY_WEB_MAX_RETAINED_MESSAGE_INTENTS as MAX_RETAINED_INTENTS,
  REGISTRY_WEB_MAX_SESSION_TRANSCRIPT_BYTES as MAX_SESSION_TRANSCRIPT_BYTES,
} from "../registry-web-wire-limits.ts";
import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  RegistryAuthenticatedRequestAcceptorV12,
  RegistryAuthenticatedRequestContextV12,
} from "./registry-admin-policy-v12.ts";
import {
  assertExistingSecureControlPlaneDatabasePath,
  assertUnchangedControlPlaneDatabasePath,
  openControlPlaneWriterDatabase,
} from "./sqlite-control-plane.ts";

const HANDLE_TTL_MS = 60_000;
const MAX_USER_MESSAGE_BYTES = 8_192;
const MAX_ASSISTANT_MESSAGE_BYTES = 256 * 1_024;
const MAX_LIVE_PREPARED_INTENTS = 64;
const MAX_SCOPE_TEXT_BYTES = 1_024;
const MAX_PROVIDER_ISSUER_BYTES = 2_048;
const HANDLE_PREFIX = "pmh1_";
const ACTION = "SESSION_MESSAGE" as const;
const REQUEST_DOMAIN = new TextEncoder().encode(
  "agent-platform/registry-model-only-message-preview/v12/request",
);
const HANDLE_DOMAIN = new TextEncoder().encode(
  "agent-platform/registry-model-only-message-preview/v12/handle",
);
const UTF8_ENCODER = new TextEncoder();
const UTF8_DECODER = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
const PLATFORM_IDS = Object.freeze({
  installationId: /^ins_[A-Za-z0-9_-]{22}$/,
  authSessionId: /^was_[A-Za-z0-9_-]{22}$/,
  actorId: /^act_[A-Za-z0-9_-]{22}$/,
  conversationId: /^cnv_[A-Za-z0-9_-]{22}$/,
  agentId: /^agt_[A-Za-z0-9_-]{22}$/,
  sessionId: /^ses_[A-Za-z0-9_-]{22}$/,
  sourceEventId: /^pme_[A-Za-z0-9_-]{22}$/,
  turnId: /^pmt_[A-Za-z0-9_-]{22}$/,
  messageId: /^pmm_[A-Za-z0-9_-]{22}$/,
  runtimeOwnerId: /^pmr_[A-Za-z0-9_-]{22}$/,
});

const EMPTY_TOOLS = Object.freeze([]) as readonly [];
const EMPTY_SKILLS = Object.freeze([]) as readonly [];

type SqlValue = null | number | bigint | string | Uint8Array;
type SqlRow = Record<string, SqlValue>;

export type RegistryModelOnlyMessagePreviewV12ErrorCode =
  | "INVALID_INPUT"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "INVALID_HANDLE"
  | "HANDLE_EXPIRED"
  | "HANDLE_MISMATCH"
  | "SESSION_BUSY"
  | "GLOBAL_CAPACITY_EXHAUSTED"
  | "TURN_ABORTED"
  | "MODEL_FAILED"
  | "COMMIT_OUTCOME_UNKNOWN"
  | "UNAVAILABLE"
  | "CORRUPT_STORED_STATE"
  | "CLOSED";

export class RegistryModelOnlyMessagePreviewV12Error extends Error {
  constructor(
    readonly code: RegistryModelOnlyMessagePreviewV12ErrorCode,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "RegistryModelOnlyMessagePreviewV12Error";
  }
}

export interface RegistryModelOnlyMessageScopeV12 {
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly conversationId: string;
  readonly agentId: string;
  readonly sessionId: string;
}

export interface RegistryModelOnlyMessageInputV12
  extends RegistryModelOnlyMessageScopeV12 {
  readonly text: string;
}

export interface RegistryModelOnlyMessageAuthorizationInputV12 {
  readonly action: "SESSION_MESSAGE";
  readonly phase: "PREPARE" | "DELIVER" | "ABORT";
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly scope: RegistryModelOnlyMessageScopeV12;
  readonly sourceEventId: string;
  readonly canonicalRequestDigest: string;
}

/** Trusted bridge to the current-v12 Registry authorization snapshot. */
export interface RegistryModelOnlyMessageAuthorizationPortV12 {
  authorize(input: RegistryModelOnlyMessageAuthorizationInputV12): void;
}

export interface RegistryModelOnlyTranscriptMessageV12 {
  readonly messageId: string;
  readonly turnId: string;
  readonly role: "user" | "assistant";
  readonly text: string;
  readonly createdAtMs: string;
}

export interface RegistryModelOnlyInvocationV12 {
  readonly mode: "MODEL_ONLY";
  readonly scope: RegistryModelOnlyMessageScopeV12;
  readonly sourceEventId: string;
  readonly turnId: string;
  readonly messages: readonly RegistryModelOnlyTranscriptMessageV12[];
  readonly tools: readonly [];
  readonly skills: readonly [];
  readonly workspace: null;
}

export interface RegistryModelOnlyModelResultV12 {
  readonly assistantText: string;
}

/** The model adapter receives no executable or mutable tenant resource. */
export interface RegistryModelOnlyModelPortV12 {
  invoke(input: RegistryModelOnlyInvocationV12): Promise<RegistryModelOnlyModelResultV12>;
}

export interface RegistryPreparedModelOnlyMessageV12 {
  readonly sourceEventId: string;
  readonly operationHandle: string;
  readonly issuedAtMs: string;
  readonly expiresAtMs: string;
  readonly canonicalRequestDigest: string;
  copyCanonicalRequestBytes(): Uint8Array;
}

declare const acceptedTurnCapabilityBrand: unique symbol;
export interface RegistryAcceptedModelOnlyTurnCapabilityV12 {
  readonly [acceptedTurnCapabilityBrand]: true;
}

export interface RegistryAcceptedModelOnlyTurnV12 {
  readonly kind: "ACCEPTED";
  readonly sourceEventId: string;
  readonly turnId: string;
  readonly turn: RegistryAcceptedModelOnlyTurnCapabilityV12;
  readonly invocation: RegistryModelOnlyInvocationV12;
}

export interface RegistryReplayedModelOnlyTurnV12 {
  readonly kind: "REPLAYED";
  readonly sourceEventId: string;
  readonly turnId: string;
  readonly status: "RUNNING" | "COMMITTED" | "ABORTED";
  readonly assistantText: string | null;
  readonly failureCode:
    | "MODEL_FAILED"
    | "PUBLICATION_FAILED"
    | "OPERATOR_ABORT"
    | "RUNTIME_SHUTDOWN"
    | null;
}

export type RegistryModelOnlyDeliveryV12 =
  | RegistryAcceptedModelOnlyTurnV12
  | RegistryReplayedModelOnlyTurnV12;

export interface RegistryAbortedModelOnlyTurnV12 {
  readonly sourceEventId: string;
  readonly turnId: string;
  readonly status: "ABORTED" | "COMMITTED";
  readonly failureCode:
    | "OPERATOR_ABORT"
    | "RUNTIME_SHUTDOWN"
    | "MODEL_FAILED"
    | "PUBLICATION_FAILED"
    | null;
}

export interface RegistryCommittedModelOnlyTurnV12 {
  readonly sourceEventId: string;
  readonly turnId: string;
  readonly status: "COMMITTED";
  readonly assistantText: string;
  readonly committedAtMs: string;
}

export interface RegistryModelOnlyTurnStateV12 {
  readonly turnId: string;
  readonly status: "RUNNING" | "COMMITTED" | "ABORTED";
  readonly failureCode:
    | "MODEL_FAILED"
    | "PUBLICATION_FAILED"
    | "OPERATOR_ABORT"
    | "RUNTIME_SHUTDOWN"
    | null;
}

export interface RegistryModelOnlyMessagePreviewKernelV12 {
  prepareMessage(
    request: unknown,
    input: RegistryModelOnlyMessageInputV12,
  ): RegistryPreparedModelOnlyMessageV12;
  acceptDelivery(
    request: unknown,
    operationHandle: unknown,
  ): RegistryModelOnlyDeliveryV12;
  runAcceptedTurn(
    turn: RegistryAcceptedModelOnlyTurnCapabilityV12,
  ): Promise<RegistryCommittedModelOnlyTurnV12>;
  abortTurn(
    request: unknown,
    scope: RegistryModelOnlyMessageScopeV12,
    turnId: unknown,
  ): RegistryAbortedModelOnlyTurnV12;
  /** Trusted Runtime inspection; this is not a browser authorization surface. */
  readAuthoritativeTranscriptForRuntime(
    scope: RegistryModelOnlyMessageScopeV12,
  ): readonly RegistryModelOnlyTranscriptMessageV12[];
  /** Trusted Runtime state check used before projecting a terminal event. */
  readTurnStateForRuntime(
    scope: RegistryModelOnlyMessageScopeV12,
    turnId: string,
  ): RegistryModelOnlyTurnStateV12;
  close(): void;
}

export interface InitializeRegistryModelOnlyMessagePreviewV12Input {
  readonly databasePath: string;
  readonly globalActiveTurnCap: number;
}

export interface OpenRegistryModelOnlyMessagePreviewV12Input {
  readonly databasePath: string;
  readonly expectedGlobalActiveTurnCap: number;
  readonly handleRoot: Uint8Array;
  readonly requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly authorizationPort: RegistryModelOnlyMessageAuthorizationPortV12;
  readonly modelPort: RegistryModelOnlyModelPortV12;
  /** Trusted synthetic-preview clock seam; defaults to Date.now. */
  readonly clock?: () => number;
  /** Trusted entropy seam; defaults to crypto.randomBytes. */
  readonly entropy?: () => Uint8Array;
}

interface SchemaObject {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

function schemaObject(
  type: SchemaObject["type"],
  name: string,
  table: string,
  sql: string,
): SchemaObject {
  return Object.freeze({ type, name, table, sql });
}

const SETTINGS_TABLE = `CREATE TABLE preview_v12_model_only_settings(
  singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
  global_active_turn_cap INTEGER NOT NULL
    CHECK (global_active_turn_cap BETWEEN 1 AND 2147483647)
) STRICT, WITHOUT ROWID`;

const INTENTS_TABLE = `CREATE TABLE preview_v12_model_only_prepared_intents(
  source_event_id TEXT COLLATE BINARY PRIMARY KEY
    CHECK (length(CAST(source_event_id AS BLOB)) = 26 AND substr(source_event_id, 1, 4) = 'pme_' AND substr(source_event_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  org_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(org_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(org_id, char(0)) = 0),
  application_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(application_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(application_id, char(0)) = 0),
  installation_id TEXT COLLATE BINARY NOT NULL
    CHECK (length(CAST(installation_id AS BLOB)) = 26 AND substr(installation_id, 1, 4) = 'ins_' AND substr(installation_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  conversation_id TEXT COLLATE BINARY NOT NULL
    CHECK (length(CAST(conversation_id AS BLOB)) = 26 AND substr(conversation_id, 1, 4) = 'cnv_' AND substr(conversation_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  agent_id TEXT COLLATE BINARY NOT NULL
    CHECK (length(CAST(agent_id AS BLOB)) = 26 AND substr(agent_id, 1, 4) = 'agt_' AND substr(agent_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  session_id TEXT COLLATE BINARY NOT NULL
    CHECK (length(CAST(session_id AS BLOB)) = 26 AND substr(session_id, 1, 4) = 'ses_' AND substr(session_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  auth_session_id TEXT COLLATE BINARY NOT NULL
    CHECK (length(CAST(auth_session_id AS BLOB)) = 26 AND substr(auth_session_id, 1, 4) = 'was_' AND substr(auth_session_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  actor_id TEXT COLLATE BINARY NOT NULL
    CHECK (length(CAST(actor_id AS BLOB)) = 26 AND substr(actor_id, 1, 4) = 'act_' AND substr(actor_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  provider_issuer TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(provider_issuer AS BLOB)) BETWEEN 1 AND 2048 AND instr(provider_issuer, char(0)) = 0),
  canonical_request_digest BLOB NOT NULL CHECK (length(canonical_request_digest) = 32),
  message_bytes BLOB NOT NULL CHECK (length(message_bytes) BETWEEN 1 AND 8192),
  handle_issued_at_ms INTEGER NOT NULL CHECK (handle_issued_at_ms >= 0),
  handle_expires_at_ms INTEGER NOT NULL CHECK (handle_expires_at_ms > handle_issued_at_ms),
  consumed_turn_id TEXT COLLATE BINARY
    CHECK (consumed_turn_id IS NULL OR (length(CAST(consumed_turn_id AS BLOB)) = 26 AND substr(consumed_turn_id, 1, 4) = 'pmt_' AND substr(consumed_turn_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  consumed_at_ms INTEGER CHECK (consumed_at_ms IS NULL OR consumed_at_ms >= handle_issued_at_ms),
  CHECK ((consumed_turn_id IS NULL AND consumed_at_ms IS NULL) OR (consumed_turn_id IS NOT NULL AND consumed_at_ms IS NOT NULL))
) STRICT, WITHOUT ROWID`;

const TURNS_TABLE = `CREATE TABLE preview_v12_model_only_turns(
  turn_id TEXT COLLATE BINARY PRIMARY KEY
    CHECK (length(CAST(turn_id AS BLOB)) = 26 AND substr(turn_id, 1, 4) = 'pmt_' AND substr(turn_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  source_event_id TEXT COLLATE BINARY NOT NULL
    CHECK (length(CAST(source_event_id AS BLOB)) = 26 AND substr(source_event_id, 1, 4) = 'pme_' AND substr(source_event_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  runtime_owner_id TEXT COLLATE BINARY NOT NULL
    CHECK (length(CAST(runtime_owner_id AS BLOB)) = 26 AND substr(runtime_owner_id, 1, 4) = 'pmr_' AND substr(runtime_owner_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  org_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(org_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(org_id, char(0)) = 0),
  application_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(application_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(application_id, char(0)) = 0),
  installation_id TEXT COLLATE BINARY NOT NULL
    CHECK (length(CAST(installation_id AS BLOB)) = 26 AND substr(installation_id, 1, 4) = 'ins_' AND substr(installation_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  conversation_id TEXT COLLATE BINARY NOT NULL
    CHECK (length(CAST(conversation_id AS BLOB)) = 26 AND substr(conversation_id, 1, 4) = 'cnv_' AND substr(conversation_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  agent_id TEXT COLLATE BINARY NOT NULL
    CHECK (length(CAST(agent_id AS BLOB)) = 26 AND substr(agent_id, 1, 4) = 'agt_' AND substr(agent_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  session_id TEXT COLLATE BINARY NOT NULL
    CHECK (length(CAST(session_id AS BLOB)) = 26 AND substr(session_id, 1, 4) = 'ses_' AND substr(session_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  auth_session_id TEXT COLLATE BINARY NOT NULL
    CHECK (length(CAST(auth_session_id AS BLOB)) = 26 AND substr(auth_session_id, 1, 4) = 'was_' AND substr(auth_session_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  actor_id TEXT COLLATE BINARY NOT NULL
    CHECK (length(CAST(actor_id AS BLOB)) = 26 AND substr(actor_id, 1, 4) = 'act_' AND substr(actor_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  provider_issuer TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(provider_issuer AS BLOB)) BETWEEN 1 AND 2048 AND instr(provider_issuer, char(0)) = 0),
  user_message_id TEXT COLLATE BINARY NOT NULL UNIQUE
    CHECK (length(CAST(user_message_id AS BLOB)) = 26 AND substr(user_message_id, 1, 4) = 'pmm_' AND substr(user_message_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  assistant_message_id TEXT COLLATE BINARY NOT NULL UNIQUE
    CHECK (length(CAST(assistant_message_id AS BLOB)) = 26 AND substr(assistant_message_id, 1, 4) = 'pmm_' AND substr(assistant_message_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  canonical_request_digest BLOB NOT NULL CHECK (length(canonical_request_digest) = 32),
  message_bytes BLOB NOT NULL CHECK (length(message_bytes) BETWEEN 1 AND 8192),
  handle_issued_at_ms INTEGER NOT NULL CHECK (handle_issued_at_ms >= 0),
  handle_expires_at_ms INTEGER NOT NULL CHECK (handle_expires_at_ms > handle_issued_at_ms),
  started_at_ms INTEGER NOT NULL CHECK (started_at_ms >= handle_issued_at_ms),
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN ('RUNNING', 'COMMITTED', 'ABORTED')),
  assistant_message_bytes BLOB,
  failure_code TEXT COLLATE BINARY CHECK (failure_code IN ('MODEL_FAILED', 'PUBLICATION_FAILED', 'OPERATOR_ABORT', 'RUNTIME_SHUTDOWN')),
  terminal_at_ms INTEGER,
  CHECK (
    (status = 'RUNNING' AND assistant_message_bytes IS NULL AND failure_code IS NULL AND terminal_at_ms IS NULL)
    OR (status = 'COMMITTED' AND assistant_message_bytes IS NOT NULL AND length(assistant_message_bytes) BETWEEN 1 AND 262144 AND failure_code IS NULL AND terminal_at_ms IS NOT NULL AND terminal_at_ms >= started_at_ms)
    OR (status = 'ABORTED' AND assistant_message_bytes IS NULL AND failure_code IS NOT NULL AND terminal_at_ms IS NOT NULL AND terminal_at_ms >= started_at_ms)
  )
) STRICT, WITHOUT ROWID`;

const EVENT_INDEX = `CREATE UNIQUE INDEX preview_v12_model_only_turn_event_unique
ON preview_v12_model_only_turns(source_event_id COLLATE BINARY)`;

const ACTIVE_SESSION_INDEX = `CREATE UNIQUE INDEX preview_v12_model_only_one_active_turn_per_session
ON preview_v12_model_only_turns(org_id COLLATE BINARY, application_id COLLATE BINARY, installation_id COLLATE BINARY, conversation_id COLLATE BINARY, agent_id COLLATE BINARY, session_id COLLATE BINARY)
WHERE status = 'RUNNING'`;

const TRANSCRIPT_TABLE = `CREATE TABLE preview_v12_model_only_transcript_entries(
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  message_id TEXT COLLATE BINARY PRIMARY KEY
    CHECK (length(CAST(message_id AS BLOB)) = 26 AND substr(message_id, 1, 4) = 'pmm_' AND substr(message_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  sequence INTEGER NOT NULL CHECK (sequence >= 1),
  turn_id TEXT COLLATE BINARY NOT NULL,
  role TEXT COLLATE BINARY NOT NULL CHECK (role IN ('user', 'assistant')),
  message_bytes BLOB NOT NULL,
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  CHECK (
    (role = 'user' AND length(message_bytes) BETWEEN 1 AND 8192)
    OR (role = 'assistant' AND length(message_bytes) BETWEEN 1 AND 262144)
  ),
  FOREIGN KEY (turn_id) REFERENCES preview_v12_model_only_turns(turn_id)
) STRICT, WITHOUT ROWID`;

const TRANSCRIPT_TURN_ROLE_INDEX = `CREATE UNIQUE INDEX preview_v12_model_only_transcript_turn_role_unique
ON preview_v12_model_only_transcript_entries(turn_id COLLATE BINARY, role COLLATE BINARY)`;

const TRANSCRIPT_SCOPE_SEQUENCE_INDEX = `CREATE UNIQUE INDEX preview_v12_model_only_transcript_scope_sequence_unique
ON preview_v12_model_only_transcript_entries(org_id COLLATE BINARY, application_id COLLATE BINARY, installation_id COLLATE BINARY, conversation_id COLLATE BINARY, agent_id COLLATE BINARY, session_id COLLATE BINARY, sequence)`;

const SETTINGS_IMMUTABLE_TRIGGER = `CREATE TRIGGER preview_v12_model_only_settings_immutable
BEFORE UPDATE ON preview_v12_model_only_settings
BEGIN
  SELECT RAISE(ABORT, 'preview model-only settings are immutable');
END`;

const SETTINGS_RETAINED_TRIGGER = `CREATE TRIGGER preview_v12_model_only_settings_retained
BEFORE DELETE ON preview_v12_model_only_settings
BEGIN
  SELECT RAISE(ABORT, 'preview model-only settings are retained');
END`;

const INTENT_CONSUME_TRIGGER = `CREATE TRIGGER preview_v12_model_only_prepared_intent_consume_exact
BEFORE UPDATE ON preview_v12_model_only_prepared_intents
WHEN OLD.consumed_turn_id IS NOT NULL
  OR NEW.source_event_id IS NOT OLD.source_event_id
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.application_id IS NOT OLD.application_id
  OR NEW.installation_id IS NOT OLD.installation_id
  OR NEW.conversation_id IS NOT OLD.conversation_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.auth_session_id IS NOT OLD.auth_session_id
  OR NEW.actor_id IS NOT OLD.actor_id
  OR NEW.provider_issuer IS NOT OLD.provider_issuer
  OR NEW.canonical_request_digest IS NOT OLD.canonical_request_digest
  OR NEW.message_bytes IS NOT OLD.message_bytes
  OR NEW.handle_issued_at_ms IS NOT OLD.handle_issued_at_ms
  OR NEW.handle_expires_at_ms IS NOT OLD.handle_expires_at_ms
  OR NEW.consumed_turn_id IS NULL
  OR NEW.consumed_at_ms IS NULL
  OR NOT EXISTS (
    SELECT 1 FROM preview_v12_model_only_turns AS turn
    WHERE turn.turn_id = NEW.consumed_turn_id
      AND turn.source_event_id = OLD.source_event_id
      AND turn.started_at_ms = NEW.consumed_at_ms
  )
BEGIN
  SELECT RAISE(ABORT, 'preview model-only prepared intent consumption is not exact');
END`;

const INTENT_RETAINED_TRIGGER = `CREATE TRIGGER preview_v12_model_only_prepared_intent_retained
BEFORE DELETE ON preview_v12_model_only_prepared_intents
BEGIN
  SELECT RAISE(ABORT, 'preview model-only prepared intent is retained');
END`;

const TURN_INSERT_TRIGGER = `CREATE TRIGGER preview_v12_model_only_turn_insert_running
BEFORE INSERT ON preview_v12_model_only_turns
WHEN NEW.status <> 'RUNNING'
  OR NEW.assistant_message_bytes IS NOT NULL
  OR NEW.failure_code IS NOT NULL
  OR NEW.terminal_at_ms IS NOT NULL
  OR NOT EXISTS (
    SELECT 1 FROM preview_v12_model_only_prepared_intents AS intent
    WHERE intent.source_event_id = NEW.source_event_id
      AND intent.consumed_turn_id IS NULL
      AND intent.org_id = NEW.org_id
      AND intent.application_id = NEW.application_id
      AND intent.installation_id = NEW.installation_id
      AND intent.conversation_id = NEW.conversation_id
      AND intent.agent_id = NEW.agent_id
      AND intent.session_id = NEW.session_id
      AND intent.auth_session_id = NEW.auth_session_id
      AND intent.actor_id = NEW.actor_id
      AND intent.provider_issuer = NEW.provider_issuer
      AND intent.canonical_request_digest IS NEW.canonical_request_digest
      AND intent.message_bytes IS NEW.message_bytes
      AND intent.handle_issued_at_ms = NEW.handle_issued_at_ms
      AND intent.handle_expires_at_ms = NEW.handle_expires_at_ms
  )
BEGIN
  SELECT RAISE(ABORT, 'preview model-only Turn must be born RUNNING');
END`;

const TURN_UPDATE_TRIGGER = `CREATE TRIGGER preview_v12_model_only_turn_terminal_exact
BEFORE UPDATE ON preview_v12_model_only_turns
WHEN OLD.status <> 'RUNNING'
  OR NEW.turn_id IS NOT OLD.turn_id
  OR NEW.source_event_id IS NOT OLD.source_event_id
  OR NEW.runtime_owner_id IS NOT OLD.runtime_owner_id
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.application_id IS NOT OLD.application_id
  OR NEW.installation_id IS NOT OLD.installation_id
  OR NEW.conversation_id IS NOT OLD.conversation_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.auth_session_id IS NOT OLD.auth_session_id
  OR NEW.actor_id IS NOT OLD.actor_id
  OR NEW.provider_issuer IS NOT OLD.provider_issuer
  OR NEW.user_message_id IS NOT OLD.user_message_id
  OR NEW.assistant_message_id IS NOT OLD.assistant_message_id
  OR NEW.canonical_request_digest IS NOT OLD.canonical_request_digest
  OR NEW.message_bytes IS NOT OLD.message_bytes
  OR NEW.handle_issued_at_ms IS NOT OLD.handle_issued_at_ms
  OR NEW.handle_expires_at_ms IS NOT OLD.handle_expires_at_ms
  OR NEW.started_at_ms IS NOT OLD.started_at_ms
  OR NEW.status NOT IN ('COMMITTED', 'ABORTED')
  OR (
    NEW.status = 'COMMITTED'
    AND (
      NEW.failure_code IS NOT NULL
      OR NEW.assistant_message_bytes IS NULL
      OR NEW.terminal_at_ms IS NULL
      OR (SELECT COUNT(*) FROM preview_v12_model_only_transcript_entries AS entry WHERE entry.turn_id = OLD.turn_id) <> 2
      OR NOT EXISTS (
        SELECT 1
        FROM preview_v12_model_only_transcript_entries AS user_entry
        JOIN preview_v12_model_only_transcript_entries AS assistant_entry
          ON assistant_entry.turn_id = user_entry.turn_id
         AND assistant_entry.role = 'assistant'
         AND assistant_entry.sequence = user_entry.sequence + 1
        WHERE user_entry.turn_id = OLD.turn_id
          AND user_entry.role = 'user'
          AND user_entry.message_id = OLD.user_message_id
          AND user_entry.message_bytes IS OLD.message_bytes
          AND assistant_entry.message_bytes IS NEW.assistant_message_bytes
          AND assistant_entry.message_id = OLD.assistant_message_id
          AND user_entry.created_at_ms IS OLD.started_at_ms
          AND assistant_entry.created_at_ms IS NEW.terminal_at_ms
      )
    )
  )
  OR (
    NEW.status = 'ABORTED'
    AND (
      NEW.assistant_message_bytes IS NOT NULL
      OR NEW.failure_code NOT IN ('MODEL_FAILED', 'PUBLICATION_FAILED', 'OPERATOR_ABORT', 'RUNTIME_SHUTDOWN')
      OR NEW.terminal_at_ms IS NULL
      OR (SELECT COUNT(*) FROM preview_v12_model_only_transcript_entries AS entry WHERE entry.turn_id = OLD.turn_id) <> 1
      OR NOT EXISTS (
        SELECT 1 FROM preview_v12_model_only_transcript_entries AS user_entry
        WHERE user_entry.turn_id = OLD.turn_id
          AND user_entry.role = 'user'
          AND user_entry.message_id = OLD.user_message_id
          AND user_entry.message_bytes IS OLD.message_bytes
          AND user_entry.created_at_ms IS OLD.started_at_ms
      )
    )
  )
BEGIN
  SELECT RAISE(ABORT, 'preview model-only Turn terminal transition is not exact');
END`;

const TURN_RETAINED_TRIGGER = `CREATE TRIGGER preview_v12_model_only_turn_retained
BEFORE DELETE ON preview_v12_model_only_turns
BEGIN
  SELECT RAISE(ABORT, 'preview model-only Turn is retained');
END`;

const TRANSCRIPT_INSERT_TRIGGER = `CREATE TRIGGER preview_v12_model_only_transcript_insert_exact
BEFORE INSERT ON preview_v12_model_only_transcript_entries
WHEN NOT EXISTS (
  SELECT 1
  FROM preview_v12_model_only_turns AS turn
  WHERE turn.turn_id = NEW.turn_id
    AND turn.status = 'RUNNING'
    AND turn.org_id = NEW.org_id
    AND turn.application_id = NEW.application_id
    AND turn.installation_id = NEW.installation_id
    AND turn.conversation_id = NEW.conversation_id
    AND turn.agent_id = NEW.agent_id
    AND turn.session_id = NEW.session_id
    AND (
      (NEW.role = 'user'
        AND NEW.message_id = turn.user_message_id
        AND NEW.message_bytes IS turn.message_bytes
        AND NEW.created_at_ms = turn.started_at_ms)
      OR
      (NEW.role = 'assistant'
        AND NEW.message_id = turn.assistant_message_id
        AND NEW.created_at_ms >= turn.started_at_ms)
    )
)
BEGIN
  SELECT RAISE(ABORT, 'preview model-only Transcript entry has no exact RUNNING Turn');
END`;

const TRANSCRIPT_IMMUTABLE_TRIGGER = `CREATE TRIGGER preview_v12_model_only_transcript_immutable
BEFORE UPDATE ON preview_v12_model_only_transcript_entries
BEGIN
  SELECT RAISE(ABORT, 'preview model-only Transcript is immutable');
END`;

const TRANSCRIPT_RETAINED_TRIGGER = `CREATE TRIGGER preview_v12_model_only_transcript_retained
BEFORE DELETE ON preview_v12_model_only_transcript_entries
BEGIN
  SELECT RAISE(ABORT, 'preview model-only Transcript is retained');
END`;

const SCHEMA_OBJECTS: readonly SchemaObject[] = Object.freeze([
  schemaObject("table", "preview_v12_model_only_settings", "preview_v12_model_only_settings", SETTINGS_TABLE),
  schemaObject("table", "preview_v12_model_only_prepared_intents", "preview_v12_model_only_prepared_intents", INTENTS_TABLE),
  schemaObject("table", "preview_v12_model_only_turns", "preview_v12_model_only_turns", TURNS_TABLE),
  schemaObject("index", "preview_v12_model_only_turn_event_unique", "preview_v12_model_only_turns", EVENT_INDEX),
  schemaObject("index", "preview_v12_model_only_one_active_turn_per_session", "preview_v12_model_only_turns", ACTIVE_SESSION_INDEX),
  schemaObject("table", "preview_v12_model_only_transcript_entries", "preview_v12_model_only_transcript_entries", TRANSCRIPT_TABLE),
  schemaObject("index", "preview_v12_model_only_transcript_turn_role_unique", "preview_v12_model_only_transcript_entries", TRANSCRIPT_TURN_ROLE_INDEX),
  schemaObject("index", "preview_v12_model_only_transcript_scope_sequence_unique", "preview_v12_model_only_transcript_entries", TRANSCRIPT_SCOPE_SEQUENCE_INDEX),
  schemaObject("trigger", "preview_v12_model_only_settings_immutable", "preview_v12_model_only_settings", SETTINGS_IMMUTABLE_TRIGGER),
  schemaObject("trigger", "preview_v12_model_only_settings_retained", "preview_v12_model_only_settings", SETTINGS_RETAINED_TRIGGER),
  schemaObject("trigger", "preview_v12_model_only_prepared_intent_consume_exact", "preview_v12_model_only_prepared_intents", INTENT_CONSUME_TRIGGER),
  schemaObject("trigger", "preview_v12_model_only_prepared_intent_retained", "preview_v12_model_only_prepared_intents", INTENT_RETAINED_TRIGGER),
  schemaObject("trigger", "preview_v12_model_only_turn_insert_running", "preview_v12_model_only_turns", TURN_INSERT_TRIGGER),
  schemaObject("trigger", "preview_v12_model_only_turn_terminal_exact", "preview_v12_model_only_turns", TURN_UPDATE_TRIGGER),
  schemaObject("trigger", "preview_v12_model_only_turn_retained", "preview_v12_model_only_turns", TURN_RETAINED_TRIGGER),
  schemaObject("trigger", "preview_v12_model_only_transcript_insert_exact", "preview_v12_model_only_transcript_entries", TRANSCRIPT_INSERT_TRIGGER),
  schemaObject("trigger", "preview_v12_model_only_transcript_immutable", "preview_v12_model_only_transcript_entries", TRANSCRIPT_IMMUTABLE_TRIGGER),
  schemaObject("trigger", "preview_v12_model_only_transcript_retained", "preview_v12_model_only_transcript_entries", TRANSCRIPT_RETAINED_TRIGGER),
]);

function fail(
  code: RegistryModelOnlyMessagePreviewV12ErrorCode,
  message: string,
  cause?: unknown,
): never {
  throw new RegistryModelOnlyMessagePreviewV12Error(
    code,
    message,
    cause === undefined ? undefined : { cause },
  );
}

function exactRecord(
  value: unknown,
  expectedKeys: readonly string[],
  label: string,
): Readonly<Record<string, unknown>> {
  if (
    value === null || typeof value !== "object" || utilTypes.isProxy(value) ||
    Array.isArray(value) ||
    (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null)
  ) {
    fail("INVALID_INPUT", `${label} must be an exact plain-data object`);
  }
  const keys = Reflect.ownKeys(value);
  if (
    keys.length !== expectedKeys.length ||
    keys.some((key) => typeof key !== "string" || !expectedKeys.includes(key))
  ) {
    fail("INVALID_INPUT", `${label} has the wrong fields`);
  }
  const captured = Object.create(null) as Record<string, unknown>;
  for (const key of expectedKeys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (descriptor === undefined || !("value" in descriptor) || descriptor.enumerable !== true) {
      fail("INVALID_INPUT", `${label}.${key} must be an enumerable data property`);
    }
    captured[key] = descriptor.value;
  }
  return Object.freeze(captured);
}

function exactRecordWithOptional(
  value: unknown,
  requiredKeys: readonly string[],
  optionalKeys: readonly string[],
  label: string,
): Readonly<Record<string, unknown>> {
  if (
    value === null || typeof value !== "object" || utilTypes.isProxy(value) ||
    Array.isArray(value) ||
    (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null)
  ) {
    fail("INVALID_INPUT", `${label} must be an exact plain-data object`);
  }
  const allowed = [...requiredKeys, ...optionalKeys];
  const keys = Reflect.ownKeys(value);
  if (
    keys.some((key) => typeof key !== "string" || !allowed.includes(key)) ||
    requiredKeys.some((key) => !keys.includes(key))
  ) {
    fail("INVALID_INPUT", `${label} has the wrong fields`);
  }
  const captured = Object.create(null) as Record<string, unknown>;
  for (const key of keys as string[]) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (descriptor === undefined || !("value" in descriptor) || descriptor.enumerable !== true) {
      fail("INVALID_INPUT", `${label}.${key} must be an enumerable data property`);
    }
    captured[key] = descriptor.value;
  }
  return Object.freeze(captured);
}

function frozenRecord<T extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): T {
  const value = Object.create(null) as T;
  for (const [key, item] of entries) {
    Object.defineProperty(value, key, {
      value: item,
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
  return Object.freeze(value);
}

function isUnicodeScalarText(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const unit = value.charCodeAt(index);
    if (unit === 0) return false;
    if (unit >= 0xd800 && unit <= 0xdbff) {
      if (index + 1 >= value.length) return false;
      const next = value.charCodeAt(index + 1);
      if (next < 0xdc00 || next > 0xdfff) return false;
      index += 1;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) {
      return false;
    }
  }
  return true;
}

function boundedText(
  value: unknown,
  minimumBytes: number,
  maximumBytes: number,
  label: string,
): Readonly<{ readonly value: string; readonly bytes: Uint8Array }> {
  if (typeof value !== "string" || !isUnicodeScalarText(value)) {
    fail("INVALID_INPUT", `${label} must be scalar NUL-free text`);
  }
  const bytes = UTF8_ENCODER.encode(value);
  if (bytes.byteLength < minimumBytes || bytes.byteLength > maximumBytes) {
    fail("INVALID_INPUT", `${label} must contain ${minimumBytes}..${maximumBytes} UTF-8 bytes`);
  }
  return Object.freeze({ value, bytes });
}

function platformId(
  value: unknown,
  kind: keyof typeof PLATFORM_IDS,
): string {
  if (typeof value !== "string" || !PLATFORM_IDS[kind].test(value)) {
    fail("INVALID_INPUT", `${kind} is not canonical`);
  }
  return value;
}

function positiveCap(value: unknown): number {
  if (!Number.isInteger(value) || (value as number) < 1 || (value as number) > 2_147_483_647) {
    fail("INVALID_INPUT", "global active-Turn cap must be a positive 32-bit integer");
  }
  return value as number;
}

function captureScope(value: unknown): RegistryModelOnlyMessageScopeV12 {
  const record = exactRecord(value, [
    "orgId", "applicationId", "installationId", "conversationId", "agentId", "sessionId",
  ], "message scope");
  return frozenRecord([
    ["orgId", boundedText(record.orgId, 1, MAX_SCOPE_TEXT_BYTES, "orgId").value],
    ["applicationId", boundedText(record.applicationId, 1, MAX_SCOPE_TEXT_BYTES, "applicationId").value],
    ["installationId", platformId(record.installationId, "installationId")],
    ["conversationId", platformId(record.conversationId, "conversationId")],
    ["agentId", platformId(record.agentId, "agentId")],
    ["sessionId", platformId(record.sessionId, "sessionId")],
  ]);
}

interface CapturedMessage {
  readonly scope: RegistryModelOnlyMessageScopeV12;
  readonly text: string;
  readonly textBytes: Uint8Array;
  readonly canonicalBytes: Uint8Array;
  readonly digest: Uint8Array;
  readonly digestHex: string;
}

function captureMessage(value: unknown): CapturedMessage {
  const record = exactRecord(value, [
    "orgId", "applicationId", "installationId", "conversationId", "agentId", "sessionId", "text",
  ], "message request");
  const scope = captureScope(frozenRecord([
    ["orgId", record.orgId], ["applicationId", record.applicationId],
    ["installationId", record.installationId], ["conversationId", record.conversationId],
    ["agentId", record.agentId], ["sessionId", record.sessionId],
  ]));
  const text = boundedText(record.text, 1, MAX_USER_MESSAGE_BYTES, "message text");
  const canonicalBytes = encodeRequest(scope, text.bytes);
  const digest = new Uint8Array(createHash("sha256").update(canonicalBytes).digest());
  return Object.freeze({
    scope,
    text: text.value,
    textBytes: new Uint8Array(text.bytes),
    canonicalBytes,
    digest,
    digestHex: Buffer.from(digest).toString("hex"),
  });
}

function captureRequest(value: unknown): RegistryAuthenticatedRequestContextV12 {
  const record = exactRecord(value, [
    "orgId", "applicationId", "installationId", "authSessionId", "actorId", "providerIssuer", "expiresAtMs",
  ], "accepted request context");
  if (typeof record.expiresAtMs !== "bigint" || record.expiresAtMs < 0n) {
    fail("UNAUTHENTICATED", "accepted request expiry is invalid");
  }
  return frozenRecord([
    ["orgId", boundedText(record.orgId, 1, MAX_SCOPE_TEXT_BYTES, "request orgId").value],
    ["applicationId", boundedText(record.applicationId, 1, MAX_SCOPE_TEXT_BYTES, "request applicationId").value],
    ["installationId", platformId(record.installationId, "installationId")],
    ["authSessionId", platformId(record.authSessionId, "authSessionId")],
    ["actorId", platformId(record.actorId, "actorId")],
    ["providerIssuer", boundedText(record.providerIssuer, 1, MAX_PROVIDER_ISSUER_BYTES, "providerIssuer").value],
    ["expiresAtMs", record.expiresAtMs],
  ]);
}

function assertRequestScope(
  request: RegistryAuthenticatedRequestContextV12,
  scope: RegistryModelOnlyMessageScopeV12,
): void {
  if (
    request.orgId !== scope.orgId ||
    request.applicationId !== scope.applicationId ||
    request.installationId !== scope.installationId
  ) {
    fail("HANDLE_MISMATCH", "message scope does not match the authenticated request");
  }
}

function frame(bytes: Uint8Array): Uint8Array {
  const output = new Uint8Array(4 + bytes.byteLength);
  new DataView(output.buffer).setUint32(0, bytes.byteLength, false);
  output.set(bytes, 4);
  return output;
}

function frameText(value: string): Uint8Array {
  return frame(UTF8_ENCODER.encode(value));
}

function concatenate(parts: readonly Uint8Array[]): Uint8Array {
  const size = parts.reduce((sum, part) => sum + part.byteLength, 0);
  const output = new Uint8Array(size);
  let offset = 0;
  for (const part of parts) {
    output.set(part, offset);
    offset += part.byteLength;
  }
  return output;
}

function encodeRequest(
  scope: RegistryModelOnlyMessageScopeV12,
  textBytes: Uint8Array,
): Uint8Array {
  return concatenate([
    frame(REQUEST_DOMAIN), frameText(ACTION), frameText(scope.orgId),
    frameText(scope.applicationId), frameText(scope.installationId),
    frameText(scope.conversationId), frameText(scope.agentId), frameText(scope.sessionId),
    frame(textBytes),
  ]);
}

function sameBytes(left: Uint8Array, right: Uint8Array): boolean {
  return left.byteLength === right.byteLength && timingSafeEqual(left, right);
}

function copyHandleRoot(value: unknown): Uint8Array {
  if (
    value === null || typeof value !== "object" || utilTypes.isProxy(value) ||
    Object.getPrototypeOf(value) !== Uint8Array.prototype ||
    !(value instanceof Uint8Array) || value.byteOffset !== 0 || value.byteLength !== 32 ||
    value.buffer.byteLength !== 32 ||
    (value.buffer as ArrayBuffer & { readonly resizable?: boolean }).resizable === true
  ) {
    fail("INVALID_INPUT", "handleRoot must be one exact private 32-byte Uint8Array");
  }
  return new Uint8Array(value);
}

function issueHandle(root: Uint8Array, sourceEventId: string): string {
  const token = sourceEventId.slice(4);
  const mac = createHmac("sha256", root)
    .update(HANDLE_DOMAIN)
    .update(UTF8_ENCODER.encode(sourceEventId))
    .digest("base64url");
  return `${HANDLE_PREFIX}${token}.${mac}`;
}

function acceptHandle(root: Uint8Array, value: unknown): string {
  if (typeof value !== "string") fail("INVALID_HANDLE", "message handle is not text");
  const match = /^pmh1_([A-Za-z0-9_-]{22})\.([A-Za-z0-9_-]{43})$/.exec(value);
  if (match === null) fail("INVALID_HANDLE", "message handle has an invalid envelope");
  const sourceEventId = platformId(`pme_${match[1]!}`, "sourceEventId");
  const suppliedMac = new Uint8Array(Buffer.from(match[2]!, "base64url"));
  if (
    suppliedMac.byteLength !== 32 ||
    Buffer.from(suppliedMac).toString("base64url") !== match[2]
  ) {
    fail("INVALID_HANDLE", "message handle MAC is not canonical");
  }
  const expectedMac = createHmac("sha256", root)
    .update(HANDLE_DOMAIN)
    .update(UTF8_ENCODER.encode(sourceEventId))
    .digest();
  if (!timingSafeEqual(suppliedMac, expectedMac)) {
    fail("INVALID_HANDLE", "message handle MAC is invalid");
  }
  return sourceEventId;
}

function currentTime(clock: () => number): number {
  const value = clock();
  if (!Number.isSafeInteger(value) || value < 0 || value > Number.MAX_SAFE_INTEGER - HANDLE_TTL_MS) {
    fail("UNAVAILABLE", "preview clock is unavailable");
  }
  return value;
}

function freshId(prefix: "pme_" | "pmt_" | "pmm_" | "pmr_", entropy: () => Uint8Array): string {
  let bytes: unknown;
  try { bytes = entropy(); } catch (cause) { fail("UNAVAILABLE", "preview entropy source failed", cause); }
  if (
    bytes === null || typeof bytes !== "object" || utilTypes.isProxy(bytes) ||
    !(bytes instanceof Uint8Array) || Object.getPrototypeOf(bytes) !== Uint8Array.prototype || bytes.byteOffset !== 0 ||
    bytes.byteLength !== 16 || bytes.buffer.byteLength !== 16
  ) {
    fail("UNAVAILABLE", "preview entropy source did not return an exact 16-byte value");
  }
  return prefix + Buffer.from(bytes).toString("base64url");
}

function captureOwnMethod(value: unknown, method: string, label: string): Function {
  if ((typeof value !== "object" && typeof value !== "function") || value === null || utilTypes.isProxy(value)) {
    fail("INVALID_INPUT", `${label} must be a non-proxy capability`);
  }
  const descriptor = Object.getOwnPropertyDescriptor(value, method);
  if (descriptor === undefined || !("value" in descriptor) || typeof descriptor.value !== "function") {
    fail("INVALID_INPUT", `${label}.${method} must be an own data method`);
  }
  return descriptor.value;
}

function configureFreshDatabase(database: DatabaseSync): void {
  database.exec(
    "PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON; " +
      "PRAGMA ignore_check_constraints = OFF; PRAGMA defer_foreign_keys = OFF; " +
      "PRAGMA trusted_schema = OFF;",
  );
}

function requireEmptyDatabase(database: DatabaseSync): void {
  const rows = database.prepare(
    "SELECT name FROM main.sqlite_schema WHERE name NOT LIKE 'sqlite_%' ORDER BY name",
  ).all() as SqlRow[];
  if (rows.length !== 0) fail("INVALID_INPUT", "preview message database must be exactly empty before initialization");
}

function assertExactSchema(database: DatabaseSync, expectedCap: number): void {
  const rows = database.prepare(
    `SELECT type, name, tbl_name, sql
       FROM main.sqlite_schema
      WHERE name NOT LIKE 'sqlite_%' AND sql IS NOT NULL
      ORDER BY type COLLATE BINARY, name COLLATE BINARY`,
  ).all() as SqlRow[];
  const expected = [...SCHEMA_OBJECTS].sort((left, right) =>
    left.type === right.type ? left.name.localeCompare(right.name) : left.type.localeCompare(right.type));
  if (rows.length !== expected.length) fail("CORRUPT_STORED_STATE", "preview message schema object count is not exact");
  for (let index = 0; index < expected.length; index += 1) {
    const row = rows[index]!;
    const object = expected[index]!;
    if (
      row.type !== object.type || row.name !== object.name || row.tbl_name !== object.table ||
      typeof row.sql !== "string" || normalizeSqlStructure(row.sql) !== normalizeSqlStructure(object.sql)
    ) {
      fail("CORRUPT_STORED_STATE", `preview message schema drifted at ${object.name}`);
    }
  }
  const setting = database.prepare(
    "SELECT singleton, global_active_turn_cap FROM main.preview_v12_model_only_settings",
  ).get() as SqlRow | undefined;
  if (setting?.singleton !== 1 || setting.global_active_turn_cap !== expectedCap) {
    fail("CORRUPT_STORED_STATE", "preview message global active-Turn cap is absent or changed");
  }
  if ((database.prepare("PRAGMA main.foreign_key_check").all() as SqlRow[]).length !== 0) {
    fail("CORRUPT_STORED_STATE", "preview message database has foreign-key violations");
  }
}

/**
 * Install the separate markerless preview database into an existing empty mode-0600
 * file.  This function never creates, repairs, migrates, or adopts a database.
 */
export function initializeRegistryModelOnlyMessagePreviewV12(
  inputValue: InitializeRegistryModelOnlyMessagePreviewV12Input,
): void {
  const input = exactRecord(inputValue, ["databasePath", "globalActiveTurnCap"], "preview initializer input");
  if (typeof input.databasePath !== "string") fail("INVALID_INPUT", "databasePath must be text");
  const databasePath = input.databasePath;
  const cap = positiveCap(input.globalActiveTurnCap);
  const fingerprint = assertExistingSecureControlPlaneDatabasePath(databasePath);
  const existingOnly = pathToFileURL(databasePath);
  existingOnly.searchParams.set("mode", "rw");
  const database = new DatabaseSync(existingOnly, {
    timeout: 5_000,
    readOnly: false,
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  let transaction = false;
  try {
    configureFreshDatabase(database);
    assertUnchangedControlPlaneDatabasePath(databasePath, fingerprint);
    requireEmptyDatabase(database);
    database.exec("PRAGMA main.journal_mode = WAL; PRAGMA main.synchronous = FULL;");
    database.exec("BEGIN IMMEDIATE");
    transaction = true;
    for (const object of SCHEMA_OBJECTS) database.exec(object.sql);
    database.prepare(
      "INSERT INTO main.preview_v12_model_only_settings(singleton, global_active_turn_cap) VALUES (1, ?)",
    ).run(cap);
    assertExactSchema(database, cap);
    database.exec("COMMIT");
    transaction = false;
    database.exec("PRAGMA main.wal_checkpoint(TRUNCATE)");
    assertUnchangedControlPlaneDatabasePath(databasePath, fingerprint);
  } catch (error) {
    if (transaction && database.isOpen && database.isTransaction) {
      try { database.exec("ROLLBACK"); } catch { /* primary error remains authoritative */ }
    }
    throw error;
  } finally {
    if (database.isOpen) database.close();
  }
}

interface StoredIntent {
  readonly sourceEventId: string;
  readonly scope: RegistryModelOnlyMessageScopeV12;
  readonly authSessionId: string;
  readonly actorId: string;
  readonly providerIssuer: string;
  readonly requestDigest: Uint8Array;
  readonly messageBytes: Uint8Array;
  readonly issuedAtMs: number;
  readonly expiresAtMs: number;
  readonly consumedTurnId: string | null;
  readonly consumedAtMs: number | null;
}

interface StoredTurn {
  readonly turnId: string;
  readonly sourceEventId: string;
  readonly runtimeOwnerId: string;
  readonly scope: RegistryModelOnlyMessageScopeV12;
  readonly authSessionId: string;
  readonly actorId: string;
  readonly providerIssuer: string;
  readonly userMessageId: string;
  readonly assistantMessageId: string;
  readonly requestDigest: Uint8Array;
  readonly messageBytes: Uint8Array;
  readonly issuedAtMs: number;
  readonly expiresAtMs: number;
  readonly startedAtMs: number;
  readonly status: "RUNNING" | "COMMITTED" | "ABORTED";
  readonly assistantBytes: Uint8Array | null;
  readonly failureCode:
    | "MODEL_FAILED"
    | "PUBLICATION_FAILED"
    | "OPERATOR_ABORT"
    | "RUNTIME_SHUTDOWN"
    | null;
  readonly terminalAtMs: number | null;
}

const TURN_PROJECTION = `
  CAST(turn_id AS BLOB) AS turn_id_bytes,
  CAST(source_event_id AS BLOB) AS source_event_id_bytes,
  CAST(runtime_owner_id AS BLOB) AS runtime_owner_id_bytes,
  CAST(org_id AS BLOB) AS org_id_bytes,
  CAST(application_id AS BLOB) AS application_id_bytes,
  CAST(installation_id AS BLOB) AS installation_id_bytes,
  CAST(conversation_id AS BLOB) AS conversation_id_bytes,
  CAST(agent_id AS BLOB) AS agent_id_bytes,
  CAST(session_id AS BLOB) AS session_id_bytes,
  CAST(auth_session_id AS BLOB) AS auth_session_id_bytes,
  CAST(actor_id AS BLOB) AS actor_id_bytes,
  CAST(provider_issuer AS BLOB) AS provider_issuer_bytes,
  CAST(user_message_id AS BLOB) AS user_message_id_bytes,
  CAST(assistant_message_id AS BLOB) AS assistant_message_id_bytes,
  canonical_request_digest,
  message_bytes,
  handle_issued_at_ms,
  handle_expires_at_ms,
  started_at_ms,
  CAST(status AS BLOB) AS status_bytes,
  assistant_message_bytes,
  CAST(failure_code AS BLOB) AS failure_code_bytes,
  terminal_at_ms`;

function storedBytes(row: SqlRow, key: string, exact?: number): Uint8Array {
  const value = row[key];
  if (!(value instanceof Uint8Array) || (exact !== undefined && value.byteLength !== exact)) {
    fail("CORRUPT_STORED_STATE", `stored ${key} is not a valid blob`);
  }
  return new Uint8Array(value);
}

function storedText(row: SqlRow, key: string, maximum: number): string {
  const bytes = storedBytes(row, key);
  if (bytes.byteLength < 1 || bytes.byteLength > maximum) {
    fail("CORRUPT_STORED_STATE", `stored ${key} is outside its byte bound`);
  }
  let value: string;
  try { value = UTF8_DECODER.decode(bytes); } catch { fail("CORRUPT_STORED_STATE", `stored ${key} is not UTF-8`); }
  if (!isUnicodeScalarText(value) || !sameBytes(UTF8_ENCODER.encode(value), bytes)) {
    fail("CORRUPT_STORED_STATE", `stored ${key} is not canonical scalar text`);
  }
  return value;
}

function storedInteger(row: SqlRow, key: string, nullable = false): number | null {
  const value = row[key];
  if (nullable && value === null) return null;
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    fail("CORRUPT_STORED_STATE", `stored ${key} is not a safe non-negative integer`);
  }
  return value;
}

function decodeTurn(row: SqlRow): StoredTurn {
  const status = storedText(row, "status_bytes", 16);
  if (status !== "RUNNING" && status !== "COMMITTED" && status !== "ABORTED") {
    fail("CORRUPT_STORED_STATE", "stored Turn status is invalid");
  }
  const failureRaw = row.failure_code_bytes;
  const failureCode = failureRaw === null ? null : storedText(row, "failure_code_bytes", 32);
  if (
    failureCode !== null && failureCode !== "MODEL_FAILED" &&
    failureCode !== "PUBLICATION_FAILED" && failureCode !== "OPERATOR_ABORT" &&
    failureCode !== "RUNTIME_SHUTDOWN"
  ) {
    fail("CORRUPT_STORED_STATE", "stored Turn failure code is invalid");
  }
  const assistantBytes = row.assistant_message_bytes === null
    ? null
    : storedBytes(row, "assistant_message_bytes");
  const scope = frozenRecord<RegistryModelOnlyMessageScopeV12>([
    ["orgId", storedText(row, "org_id_bytes", MAX_SCOPE_TEXT_BYTES)],
    ["applicationId", storedText(row, "application_id_bytes", MAX_SCOPE_TEXT_BYTES)],
    ["installationId", platformId(storedText(row, "installation_id_bytes", 26), "installationId")],
    ["conversationId", platformId(storedText(row, "conversation_id_bytes", 26), "conversationId")],
    ["agentId", platformId(storedText(row, "agent_id_bytes", 26), "agentId")],
    ["sessionId", platformId(storedText(row, "session_id_bytes", 26), "sessionId")],
  ]);
  return Object.freeze({
    turnId: platformId(storedText(row, "turn_id_bytes", 26), "turnId"),
    sourceEventId: platformId(storedText(row, "source_event_id_bytes", 26), "sourceEventId"),
    runtimeOwnerId: platformId(storedText(row, "runtime_owner_id_bytes", 26), "runtimeOwnerId"),
    scope,
    authSessionId: platformId(storedText(row, "auth_session_id_bytes", 26), "authSessionId"),
    actorId: platformId(storedText(row, "actor_id_bytes", 26), "actorId"),
    providerIssuer: storedText(row, "provider_issuer_bytes", MAX_PROVIDER_ISSUER_BYTES),
    userMessageId: platformId(storedText(row, "user_message_id_bytes", 26), "messageId"),
    assistantMessageId: platformId(storedText(row, "assistant_message_id_bytes", 26), "messageId"),
    requestDigest: storedBytes(row, "canonical_request_digest", 32),
    messageBytes: storedBytes(row, "message_bytes"),
    issuedAtMs: storedInteger(row, "handle_issued_at_ms")!,
    expiresAtMs: storedInteger(row, "handle_expires_at_ms")!,
    startedAtMs: storedInteger(row, "started_at_ms")!,
    status,
    assistantBytes,
    failureCode,
    terminalAtMs: storedInteger(row, "terminal_at_ms", true),
  });
}

function scopeBindings(scope: RegistryModelOnlyMessageScopeV12): readonly string[] {
  return [
    scope.orgId, scope.applicationId, scope.installationId,
    scope.conversationId, scope.agentId, scope.sessionId,
  ];
}

function sameScope(left: RegistryModelOnlyMessageScopeV12, right: RegistryModelOnlyMessageScopeV12): boolean {
  return left.orgId === right.orgId && left.applicationId === right.applicationId &&
    left.installationId === right.installationId && left.conversationId === right.conversationId &&
    left.agentId === right.agentId && left.sessionId === right.sessionId;
}

const INTENT_PROJECTION = `
  CAST(source_event_id AS BLOB) AS source_event_id_bytes,
  CAST(org_id AS BLOB) AS org_id_bytes,
  CAST(application_id AS BLOB) AS application_id_bytes,
  CAST(installation_id AS BLOB) AS installation_id_bytes,
  CAST(conversation_id AS BLOB) AS conversation_id_bytes,
  CAST(agent_id AS BLOB) AS agent_id_bytes,
  CAST(session_id AS BLOB) AS session_id_bytes,
  CAST(auth_session_id AS BLOB) AS auth_session_id_bytes,
  CAST(actor_id AS BLOB) AS actor_id_bytes,
  CAST(provider_issuer AS BLOB) AS provider_issuer_bytes,
  canonical_request_digest,
  message_bytes,
  handle_issued_at_ms,
  handle_expires_at_ms,
  CAST(consumed_turn_id AS BLOB) AS consumed_turn_id_bytes,
  consumed_at_ms`;

function decodeIntent(row: SqlRow): StoredIntent {
  const scope = frozenRecord<RegistryModelOnlyMessageScopeV12>([
    ["orgId", storedText(row, "org_id_bytes", MAX_SCOPE_TEXT_BYTES)],
    ["applicationId", storedText(row, "application_id_bytes", MAX_SCOPE_TEXT_BYTES)],
    ["installationId", platformId(storedText(row, "installation_id_bytes", 26), "installationId")],
    ["conversationId", platformId(storedText(row, "conversation_id_bytes", 26), "conversationId")],
    ["agentId", platformId(storedText(row, "agent_id_bytes", 26), "agentId")],
    ["sessionId", platformId(storedText(row, "session_id_bytes", 26), "sessionId")],
  ]);
  const consumedRaw = row.consumed_turn_id_bytes;
  return Object.freeze({
    sourceEventId: platformId(storedText(row, "source_event_id_bytes", 26), "sourceEventId"),
    scope,
    authSessionId: platformId(storedText(row, "auth_session_id_bytes", 26), "authSessionId"),
    actorId: platformId(storedText(row, "actor_id_bytes", 26), "actorId"),
    providerIssuer: storedText(row, "provider_issuer_bytes", MAX_PROVIDER_ISSUER_BYTES),
    requestDigest: storedBytes(row, "canonical_request_digest", 32),
    messageBytes: storedBytes(row, "message_bytes"),
    issuedAtMs: storedInteger(row, "handle_issued_at_ms")!,
    expiresAtMs: storedInteger(row, "handle_expires_at_ms")!,
    consumedTurnId: consumedRaw === null
      ? null
      : platformId(storedText(row, "consumed_turn_id_bytes", 26), "turnId"),
    consumedAtMs: storedInteger(row, "consumed_at_ms", true),
  });
}

function readIntentByEvent(database: DatabaseSync, sourceEventId: string): StoredIntent | null {
  const rows = database.prepare(
    `SELECT ${INTENT_PROJECTION}
       FROM main.preview_v12_model_only_prepared_intents
      WHERE source_event_id = ? COLLATE BINARY`,
  ).all(sourceEventId) as SqlRow[];
  if (rows.length > 1) fail("CORRUPT_STORED_STATE", "source event names more than one prepared intent");
  return rows.length === 0 ? null : decodeIntent(rows[0]!);
}

function captureStoredIntentMessage(intent: StoredIntent): CapturedMessage {
  if (intent.messageBytes.byteLength < 1 || intent.messageBytes.byteLength > MAX_USER_MESSAGE_BYTES) {
    fail("CORRUPT_STORED_STATE", "prepared message bytes are outside their bound");
  }
  let text: string;
  try { text = UTF8_DECODER.decode(intent.messageBytes); }
  catch { fail("CORRUPT_STORED_STATE", "prepared message is not UTF-8"); }
  if (!isUnicodeScalarText(text) || !sameBytes(UTF8_ENCODER.encode(text), intent.messageBytes)) {
    fail("CORRUPT_STORED_STATE", "prepared message is not canonical scalar text");
  }
  const canonicalBytes = encodeRequest(intent.scope, intent.messageBytes);
  const digest = new Uint8Array(createHash("sha256").update(canonicalBytes).digest());
  if (!sameBytes(digest, intent.requestDigest)) {
    fail("CORRUPT_STORED_STATE", "prepared message digest does not match its retained request");
  }
  return Object.freeze({
    scope: intent.scope,
    text,
    textBytes: new Uint8Array(intent.messageBytes),
    canonicalBytes,
    digest,
    digestHex: Buffer.from(digest).toString("hex"),
  });
}

function readTurnByEvent(database: DatabaseSync, sourceEventId: string): StoredTurn | null {
  const rows = database.prepare(
    `SELECT ${TURN_PROJECTION}
       FROM main.preview_v12_model_only_turns
      WHERE source_event_id = ? COLLATE BINARY`,
  ).all(sourceEventId) as SqlRow[];
  if (rows.length > 1) fail("CORRUPT_STORED_STATE", "source event names more than one Turn");
  return rows.length === 0 ? null : decodeTurn(rows[0]!);
}

function readTurnById(database: DatabaseSync, turnId: string): StoredTurn | null {
  const rows = database.prepare(
    `SELECT ${TURN_PROJECTION}
       FROM main.preview_v12_model_only_turns
      WHERE turn_id = ? COLLATE BINARY`,
  ).all(turnId) as SqlRow[];
  if (rows.length > 1) fail("CORRUPT_STORED_STATE", "Turn id names more than one row");
  return rows.length === 0 ? null : decodeTurn(rows[0]!);
}

function readTranscript(
  database: DatabaseSync,
  scope: RegistryModelOnlyMessageScopeV12,
): readonly RegistryModelOnlyTranscriptMessageV12[] {
  const rows = database.prepare(
    `SELECT CAST(entry.message_id AS BLOB) AS message_id_bytes,
            CAST(entry.turn_id AS BLOB) AS turn_id_bytes,
            CAST(entry.role AS BLOB) AS role_bytes,
            entry.message_bytes,
            entry.created_at_ms
       FROM main.preview_v12_model_only_transcript_entries AS entry
      WHERE entry.org_id = ? COLLATE BINARY
        AND entry.application_id = ? COLLATE BINARY
        AND entry.installation_id = ? COLLATE BINARY
        AND entry.conversation_id = ? COLLATE BINARY
        AND entry.agent_id = ? COLLATE BINARY
        AND entry.session_id = ? COLLATE BINARY
      ORDER BY entry.sequence ASC`,
  ).all(...scopeBindings(scope)) as SqlRow[];
  return Object.freeze(rows.map((row) => {
    const role = storedText(row, "role_bytes", 16);
    if (role !== "user" && role !== "assistant") fail("CORRUPT_STORED_STATE", "Transcript role is invalid");
    const bytes = storedBytes(row, "message_bytes");
    const maximum = role === "user" ? MAX_USER_MESSAGE_BYTES : MAX_ASSISTANT_MESSAGE_BYTES;
    if (bytes.byteLength < 1 || bytes.byteLength > maximum) {
      fail("CORRUPT_STORED_STATE", "Transcript message is outside its bound");
    }
    let text: string;
    try { text = UTF8_DECODER.decode(bytes); } catch { fail("CORRUPT_STORED_STATE", "Transcript message is not UTF-8"); }
    if (!isUnicodeScalarText(text) || !sameBytes(UTF8_ENCODER.encode(text), bytes)) {
      fail("CORRUPT_STORED_STATE", "Transcript message is not canonical scalar text");
    }
    return frozenRecord<RegistryModelOnlyTranscriptMessageV12>([
      ["messageId", platformId(storedText(row, "message_id_bytes", 26), "messageId")],
      ["turnId", platformId(storedText(row, "turn_id_bytes", 26), "turnId")],
      ["role", role], ["text", text],
      ["createdAtMs", String(storedInteger(row, "created_at_ms")!)],
    ]);
  }));
}

function beginImmediate(database: DatabaseSync): void {
  try { database.exec("BEGIN IMMEDIATE"); } catch (cause) { fail("UNAVAILABLE", "preview message writer is unavailable", cause); }
  if (!database.isTransaction) fail("UNAVAILABLE", "preview message writer did not acquire its transaction");
}

function rollback(database: DatabaseSync): void {
  if (database.isOpen && database.isTransaction) {
    try { database.exec("ROLLBACK"); } catch { /* caller reports the primary failure */ }
  }
}

function commit(database: DatabaseSync): void {
  try { database.exec("COMMIT"); } catch (cause) { fail("UNAVAILABLE", "preview message commit outcome is unavailable", cause); }
}

function replayProjection(turn: StoredTurn): RegistryReplayedModelOnlyTurnV12 {
  let assistantText: string | null = null;
  if (turn.assistantBytes !== null) {
    try { assistantText = UTF8_DECODER.decode(turn.assistantBytes); } catch { fail("CORRUPT_STORED_STATE", "stored assistant message is not UTF-8"); }
    if (!isUnicodeScalarText(assistantText) || !sameBytes(UTF8_ENCODER.encode(assistantText), turn.assistantBytes)) {
      fail("CORRUPT_STORED_STATE", "stored assistant message is not canonical scalar text");
    }
  }
  return frozenRecord([
    ["kind", "REPLAYED"], ["sourceEventId", turn.sourceEventId], ["turnId", turn.turnId],
    ["status", turn.status], ["assistantText", assistantText], ["failureCode", turn.failureCode],
  ]);
}

interface TurnCapabilityRecord {
  readonly sourceEventId: string;
  readonly turnId: string;
  readonly runtimeOwnerId: string;
  readonly scope: RegistryModelOnlyMessageScopeV12;
  readonly messageText: string;
  readonly messageBytes: Uint8Array;
  readonly invocation: RegistryModelOnlyInvocationV12;
  used: boolean;
  invalidated: boolean;
}

/** Open the exact separate preview database and return its closed model-only surface. */
export function openRegistryModelOnlyMessagePreviewV12(
  inputValue: OpenRegistryModelOnlyMessagePreviewV12Input,
): RegistryModelOnlyMessagePreviewKernelV12 {
  const input = exactRecordWithOptional(inputValue, [
    "databasePath", "expectedGlobalActiveTurnCap", "handleRoot", "requestAcceptor",
    "authorizationPort", "modelPort",
  ], [
    "clock", "entropy",
  ], "preview kernel input");
  if (typeof input.databasePath !== "string") fail("INVALID_INPUT", "databasePath must be text");
  const databasePath = input.databasePath;
  const expectedCap = positiveCap(input.expectedGlobalActiveTurnCap);
  const handleRoot = copyHandleRoot(input.handleRoot);
  const requestAcceptor = input.requestAcceptor as RegistryAuthenticatedRequestAcceptorV12;
  const authorizationPort = input.authorizationPort as RegistryModelOnlyMessageAuthorizationPortV12;
  const modelPort = input.modelPort as RegistryModelOnlyModelPortV12;
  const acceptRequestMethod = captureOwnMethod(requestAcceptor, "accept", "requestAcceptor");
  const authorizeMethod = captureOwnMethod(authorizationPort, "authorize", "authorizationPort");
  const invokeMethod = captureOwnMethod(modelPort, "invoke", "modelPort");
  if (input.clock !== undefined && typeof input.clock !== "function") fail("INVALID_INPUT", "clock must be a function");
  if (input.entropy !== undefined && typeof input.entropy !== "function") fail("INVALID_INPUT", "entropy must be a function");
  const clock = (input.clock as (() => number) | undefined) ?? Date.now;
  const entropy = (input.entropy as (() => Uint8Array) | undefined) ?? (() => new Uint8Array(randomBytes(16)));
  const runtimeOwnerId = freshId("pmr_", entropy);
  const fingerprint = assertExistingSecureControlPlaneDatabasePath(databasePath);
  const database = openControlPlaneWriterDatabase(databasePath);
  try {
    assertUnchangedControlPlaneDatabasePath(databasePath, fingerprint);
    assertExactSchema(database, expectedCap);
  } catch (error) {
    database.close();
    handleRoot.fill(0);
    throw error;
  }

  let closed = false;
  const turnCapabilities = new WeakMap<object, TurnCapabilityRecord>();
  const liveTurnsById = new Map<string, TurnCapabilityRecord>();
  let surface: RegistryModelOnlyMessagePreviewKernelV12;

  const ensureOpen = (): void => {
    if (closed || !database.isOpen) fail("CLOSED", "preview message kernel is closed");
  };

  const acceptRequest = (value: unknown): RegistryAuthenticatedRequestContextV12 => {
    let accepted: unknown;
    try { accepted = Reflect.apply(acceptRequestMethod, requestAcceptor, [value]); }
    catch { fail("UNAUTHENTICATED", "current-v12 request provenance was rejected"); }
    return captureRequest(accepted);
  };

  const authorize = (
    phase: "PREPARE" | "DELIVER" | "ABORT",
    request: RegistryAuthenticatedRequestContextV12,
    scope: RegistryModelOnlyMessageScopeV12,
    sourceEventId: string,
    digestHex: string,
  ): void => {
    const authorizationInput = frozenRecord<RegistryModelOnlyMessageAuthorizationInputV12>([
      ["action", ACTION], ["phase", phase], ["request", request], ["scope", scope],
      ["sourceEventId", sourceEventId], ["canonicalRequestDigest", digestHex],
    ]);
    try { Reflect.apply(authorizeMethod, authorizationPort, [authorizationInput]); }
    catch { fail("FORBIDDEN", "current SESSION_MESSAGE authorization was rejected"); }
  };

  const assertIdentityLive = (request: RegistryAuthenticatedRequestContextV12, now: number): void => {
    if (request.expiresAtMs <= BigInt(now)) fail("UNAUTHENTICATED", "current-v12 request identity has expired");
  };

  const verifyClaims = (
    request: RegistryAuthenticatedRequestContextV12,
    intent: StoredIntent,
    sourceEventId: string,
    now: number,
  ): void => {
    if (now >= intent.expiresAtMs) fail("HANDLE_EXPIRED", "message handle has expired");
    if (
      sourceEventId !== intent.sourceEventId ||
      intent.scope.orgId !== request.orgId ||
      intent.scope.applicationId !== request.applicationId ||
      intent.scope.installationId !== request.installationId ||
      intent.authSessionId !== request.authSessionId ||
      intent.actorId !== request.actorId ||
      intent.providerIssuer !== request.providerIssuer
    ) {
      fail("HANDLE_MISMATCH", "message handle does not bind this identity, scope, and request");
    }
  };

  const assertReplayExact = (
    turn: StoredTurn,
    request: RegistryAuthenticatedRequestContextV12,
    intent: StoredIntent,
    sourceEventId: string,
  ): void => {
    if (
      !sameScope(turn.scope, intent.scope) || turn.sourceEventId !== sourceEventId ||
      intent.consumedTurnId !== turn.turnId ||
      turn.authSessionId !== request.authSessionId || turn.actorId !== request.actorId ||
      turn.providerIssuer !== request.providerIssuer || !sameBytes(turn.requestDigest, intent.requestDigest) ||
      !sameBytes(turn.messageBytes, intent.messageBytes) || turn.issuedAtMs !== intent.issuedAtMs ||
      turn.expiresAtMs !== intent.expiresAtMs
    ) {
      fail("CORRUPT_STORED_STATE", "consumed message handle does not match its durable Turn");
    }
  };

  const abortTurn = (
    record: TurnCapabilityRecord,
    failureCode: "MODEL_FAILED" | "PUBLICATION_FAILED",
  ): void => {
    ensureOpen();
    beginImmediate(database);
    try {
      const current = readTurnById(database, record.turnId);
      if (current === null) fail("CORRUPT_STORED_STATE", "accepted Turn disappeared");
      if (current.status !== "RUNNING") {
        commit(database);
        record.invalidated = true;
        liveTurnsById.delete(record.turnId);
        return;
      }
      if (current.runtimeOwnerId !== record.runtimeOwnerId || !sameScope(current.scope, record.scope)) {
        fail("CORRUPT_STORED_STATE", "accepted Turn ownership changed");
      }
      const now = currentTime(clock);
      database.prepare(
        `UPDATE main.preview_v12_model_only_turns
            SET status = 'ABORTED', failure_code = ?, terminal_at_ms = ?
          WHERE turn_id = ? COLLATE BINARY AND status = 'RUNNING'`,
      ).run(failureCode, now, record.turnId);
      commit(database);
      record.invalidated = true;
      liveTurnsById.delete(record.turnId);
    } catch (error) {
      rollback(database);
      throw error;
    }
  };

  const commitTurn = (
    record: TurnCapabilityRecord,
    assistantText: string,
    assistantBytes: Uint8Array,
  ): RegistryCommittedModelOnlyTurnV12 => {
    ensureOpen();
    beginImmediate(database);
    try {
      const current = readTurnById(database, record.turnId);
      if (current === null || current.status !== "RUNNING") {
        fail("CORRUPT_STORED_STATE", "accepted Turn is no longer RUNNING");
      }
      if (
        current.runtimeOwnerId !== record.runtimeOwnerId || current.sourceEventId !== record.sourceEventId ||
        !sameScope(current.scope, record.scope) || !sameBytes(current.messageBytes, record.messageBytes)
      ) {
        fail("CORRUPT_STORED_STATE", "accepted Turn identity changed before commit");
      }
      const sequenceRow = database.prepare(
        `SELECT sequence AS user_sequence
           FROM main.preview_v12_model_only_transcript_entries
          WHERE message_id = ? COLLATE BINARY
            AND turn_id = ? COLLATE BINARY
            AND role = 'user'`,
      ).get(current.userMessageId, record.turnId) as SqlRow | undefined;
      const userSequence = sequenceRow?.user_sequence;
      if (typeof userSequence !== "number" || !Number.isSafeInteger(userSequence) || userSequence < 1 || userSequence >= Number.MAX_SAFE_INTEGER) {
        fail("CORRUPT_STORED_STATE", "accepted user Transcript sequence is invalid");
      }
      const transcriptSize = database.prepare(
        `SELECT COALESCE(SUM(length(message_bytes)), 0) AS byte_size
           FROM main.preview_v12_model_only_transcript_entries
          WHERE org_id = ? COLLATE BINARY
            AND application_id = ? COLLATE BINARY
            AND installation_id = ? COLLATE BINARY
            AND conversation_id = ? COLLATE BINARY
            AND agent_id = ? COLLATE BINARY
            AND session_id = ? COLLATE BINARY`,
      ).get(...scopeBindings(record.scope)) as SqlRow | undefined;
      if (
        typeof transcriptSize?.byte_size !== "number" ||
        !Number.isSafeInteger(transcriptSize.byte_size) ||
        transcriptSize.byte_size < 0 ||
        transcriptSize.byte_size + assistantBytes.byteLength > MAX_SESSION_TRANSCRIPT_BYTES
      ) {
        fail("CORRUPT_STORED_STATE", "Session Transcript byte reservation was violated");
      }
      const committedAtMs = currentTime(clock);
      database.prepare(
        `INSERT INTO main.preview_v12_model_only_transcript_entries(
           message_id,
           org_id, application_id, installation_id, conversation_id, agent_id, session_id,
           sequence, turn_id, role, message_bytes, created_at_ms
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'assistant', ?, ?)`,
      ).run(
        current.assistantMessageId, ...scopeBindings(record.scope), userSequence + 1,
        record.turnId, assistantBytes, committedAtMs,
      );
      const update = database.prepare(
        `UPDATE main.preview_v12_model_only_turns
            SET status = 'COMMITTED', assistant_message_bytes = ?, terminal_at_ms = ?
          WHERE turn_id = ? COLLATE BINARY AND status = 'RUNNING'`,
      ).run(assistantBytes, committedAtMs, record.turnId);
      if (update.changes !== 1) fail("CORRUPT_STORED_STATE", "accepted Turn did not commit exactly once");
      commit(database);
      record.invalidated = true;
      liveTurnsById.delete(record.turnId);
      return frozenRecord([
        ["sourceEventId", record.sourceEventId], ["turnId", record.turnId],
        ["status", "COMMITTED"], ["assistantText", assistantText],
        ["committedAtMs", String(committedAtMs)],
      ]);
    } catch (error) {
      rollback(database);
      throw error;
    }
  };

  surface = frozenRecord<RegistryModelOnlyMessagePreviewKernelV12>([
    ["prepareMessage", function prepareMessage(
      this: RegistryModelOnlyMessagePreviewKernelV12,
      requestValue: unknown,
      inputMessage: RegistryModelOnlyMessageInputV12,
    ): RegistryPreparedModelOnlyMessageV12 {
      if (this !== surface) throw new TypeError("invalid preview message kernel receiver");
      ensureOpen();
      // Provenance is deliberately accepted before selectors, ids, text, entropy, or SQL.
      const request = acceptRequest(requestValue);
      const message = captureMessage(inputMessage);
      assertRequestScope(request, message.scope);
      const issuedAtMs = currentTime(clock);
      assertIdentityLive(request, issuedAtMs);
      const sourceEventId = freshId("pme_", entropy);
      authorize("PREPARE", request, message.scope, sourceEventId, message.digestHex);
      const maximumExpiry = BigInt(issuedAtMs + HANDLE_TTL_MS);
      const expiresAtMs = request.expiresAtMs < maximumExpiry ? request.expiresAtMs : maximumExpiry;
      if (expiresAtMs <= BigInt(issuedAtMs)) fail("UNAUTHENTICATED", "request identity expires before handle issue");
      beginImmediate(database);
      try {
        const intentCounts = database.prepare(
          `SELECT
             COUNT(*) AS retained_count,
             COALESCE(SUM(CASE
               WHEN consumed_turn_id IS NULL AND handle_expires_at_ms > ? THEN 1
               ELSE 0
             END), 0) AS live_count
           FROM main.preview_v12_model_only_prepared_intents`,
        ).get(issuedAtMs) as SqlRow | undefined;
        if (
          typeof intentCounts?.retained_count !== "number" ||
          !Number.isSafeInteger(intentCounts.retained_count) ||
          intentCounts.retained_count < 0 ||
          typeof intentCounts.live_count !== "number" ||
          !Number.isSafeInteger(intentCounts.live_count) ||
          intentCounts.live_count < 0
        ) {
          fail("CORRUPT_STORED_STATE", "prepared-intent counts are invalid");
        }
        if (
          intentCounts.retained_count >= MAX_RETAINED_INTENTS ||
          intentCounts.live_count >= MAX_LIVE_PREPARED_INTENTS
        ) {
          fail("GLOBAL_CAPACITY_EXHAUSTED", "prepared-message capacity is exhausted");
        }
        database.prepare(
          `INSERT INTO main.preview_v12_model_only_prepared_intents(
             source_event_id,
             org_id, application_id, installation_id, conversation_id, agent_id, session_id,
             auth_session_id, actor_id, provider_issuer,
             canonical_request_digest, message_bytes,
             handle_issued_at_ms, handle_expires_at_ms, consumed_turn_id, consumed_at_ms
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL)`,
        ).run(
          sourceEventId, ...scopeBindings(message.scope),
          request.authSessionId, request.actorId, request.providerIssuer,
          message.digest, message.textBytes, issuedAtMs, Number(expiresAtMs),
        );
        commit(database);
      } catch (cause) {
        rollback(database);
        if (cause instanceof RegistryModelOnlyMessagePreviewV12Error) throw cause;
        fail("UNAVAILABLE", "prepared message intent could not be retained", cause);
      }
      const canonicalCopy = new Uint8Array(message.canonicalBytes);
      return frozenRecord([
        ["sourceEventId", sourceEventId], ["operationHandle", issueHandle(handleRoot, sourceEventId)],
        ["issuedAtMs", String(issuedAtMs)], ["expiresAtMs", expiresAtMs.toString()],
        ["canonicalRequestDigest", message.digestHex],
        ["copyCanonicalRequestBytes", function copyCanonicalRequestBytes(): Uint8Array {
          return new Uint8Array(canonicalCopy);
        }],
      ]);
    }],
    ["acceptDelivery", function acceptDelivery(
      this: RegistryModelOnlyMessagePreviewKernelV12,
      requestValue: unknown,
      operationHandle: unknown,
    ): RegistryModelOnlyDeliveryV12 {
      if (this !== surface) throw new TypeError("invalid preview message kernel receiver");
      ensureOpen();
      const request = acceptRequest(requestValue);
      const sourceEventId = acceptHandle(handleRoot, operationHandle);
      const now = currentTime(clock);
      assertIdentityLive(request, now);
      const initialIntent = readIntentByEvent(database, sourceEventId);
      if (initialIntent === null) fail("INVALID_HANDLE", "message handle names no retained prepared intent");
      verifyClaims(request, initialIntent, sourceEventId, now);
      assertRequestScope(request, initialIntent.scope);
      const message = captureStoredIntentMessage(initialIntent);
      authorize("DELIVER", request, initialIntent.scope, sourceEventId, message.digestHex);

      beginImmediate(database);
      try {
        const intent = readIntentByEvent(database, sourceEventId);
        if (intent === null) fail("CORRUPT_STORED_STATE", "prepared message intent disappeared");
        verifyClaims(request, intent, sourceEventId, now);
        const retainedMessage = captureStoredIntentMessage(intent);
        if (intent.consumedTurnId !== null) {
          const existing = readTurnById(database, intent.consumedTurnId);
          if (existing === null) fail("CORRUPT_STORED_STATE", "consumed message intent has no Turn");
          assertReplayExact(existing, request, intent, sourceEventId);
          commit(database);
          return replayProjection(existing);
        }
        const busy = database.prepare(
          `SELECT COUNT(*) AS count
             FROM main.preview_v12_model_only_turns
            WHERE org_id = ? COLLATE BINARY
              AND application_id = ? COLLATE BINARY
              AND installation_id = ? COLLATE BINARY
              AND conversation_id = ? COLLATE BINARY
              AND agent_id = ? COLLATE BINARY
              AND session_id = ? COLLATE BINARY
              AND status = 'RUNNING'`,
        ).get(...scopeBindings(intent.scope)) as SqlRow | undefined;
        if (busy?.count !== 0) fail("SESSION_BUSY", "Session already owns an active model-only Turn");
        const active = database.prepare(
          "SELECT COUNT(*) AS count FROM main.preview_v12_model_only_turns WHERE status = 'RUNNING'",
        ).get() as SqlRow | undefined;
        if (typeof active?.count !== "number" || !Number.isSafeInteger(active.count) || active.count < 0) {
          fail("CORRUPT_STORED_STATE", "global active-Turn count is invalid");
        }
        if (active.count >= expectedCap) {
          fail("GLOBAL_CAPACITY_EXHAUSTED", "global model-only active-Turn cap is exhausted");
        }
        const transcriptSize = database.prepare(
          `SELECT COALESCE(SUM(length(message_bytes)), 0) AS byte_size
             FROM main.preview_v12_model_only_transcript_entries
            WHERE org_id = ? COLLATE BINARY
              AND application_id = ? COLLATE BINARY
              AND installation_id = ? COLLATE BINARY
              AND conversation_id = ? COLLATE BINARY
              AND agent_id = ? COLLATE BINARY
              AND session_id = ? COLLATE BINARY`,
        ).get(...scopeBindings(intent.scope)) as SqlRow | undefined;
        if (
          typeof transcriptSize?.byte_size !== "number" ||
          !Number.isSafeInteger(transcriptSize.byte_size) ||
          transcriptSize.byte_size < 0
        ) {
          fail("CORRUPT_STORED_STATE", "Session Transcript byte count is invalid");
        }
        if (
          transcriptSize.byte_size + retainedMessage.textBytes.byteLength +
              MAX_ASSISTANT_MESSAGE_BYTES > MAX_SESSION_TRANSCRIPT_BYTES
        ) {
          fail("GLOBAL_CAPACITY_EXHAUSTED", "Session Transcript capacity is exhausted");
        }
        const turnId = freshId("pmt_", entropy);
        const userMessageId = freshId("pmm_", entropy);
        const assistantMessageId = freshId("pmm_", entropy);
        database.prepare(
          `INSERT INTO main.preview_v12_model_only_turns(
             turn_id, source_event_id, runtime_owner_id,
             org_id, application_id, installation_id, conversation_id, agent_id, session_id,
             auth_session_id, actor_id, provider_issuer,
             user_message_id, assistant_message_id,
             canonical_request_digest, message_bytes,
             handle_issued_at_ms, handle_expires_at_ms, started_at_ms,
             status, assistant_message_bytes, failure_code, terminal_at_ms
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'RUNNING', NULL, NULL, NULL)`,
        ).run(
          turnId, sourceEventId, runtimeOwnerId,
          ...scopeBindings(intent.scope), request.authSessionId, request.actorId, request.providerIssuer,
          userMessageId, assistantMessageId,
          retainedMessage.digest, retainedMessage.textBytes,
          intent.issuedAtMs, intent.expiresAtMs, now,
        );
        const sequenceRow = database.prepare(
          `SELECT COALESCE(MAX(sequence), 0) AS maximum_sequence
             FROM main.preview_v12_model_only_transcript_entries
            WHERE org_id = ? COLLATE BINARY
              AND application_id = ? COLLATE BINARY
              AND installation_id = ? COLLATE BINARY
              AND conversation_id = ? COLLATE BINARY
              AND agent_id = ? COLLATE BINARY
              AND session_id = ? COLLATE BINARY`,
        ).get(...scopeBindings(intent.scope)) as SqlRow | undefined;
        const maximum = sequenceRow?.maximum_sequence;
        if (typeof maximum !== "number" || !Number.isSafeInteger(maximum) || maximum < 0 || maximum >= Number.MAX_SAFE_INTEGER) {
          fail("CORRUPT_STORED_STATE", "Transcript sequence allocator is invalid");
        }
        database.prepare(
          `INSERT INTO main.preview_v12_model_only_transcript_entries(
             message_id,
             org_id, application_id, installation_id, conversation_id, agent_id, session_id,
             sequence, turn_id, role, message_bytes, created_at_ms
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'user', ?, ?)`,
        ).run(
          userMessageId, ...scopeBindings(intent.scope), maximum + 1,
          turnId, retainedMessage.textBytes, now,
        );
        const consumed = database.prepare(
          `UPDATE main.preview_v12_model_only_prepared_intents
              SET consumed_turn_id = ?, consumed_at_ms = ?
            WHERE source_event_id = ? COLLATE BINARY AND consumed_turn_id IS NULL`,
        ).run(turnId, now, sourceEventId);
        if (consumed.changes !== 1) fail("CORRUPT_STORED_STATE", "prepared message was not consumed exactly once");
        const history = readTranscript(database, intent.scope);
        const invocation = frozenRecord<RegistryModelOnlyInvocationV12>([
          ["mode", "MODEL_ONLY"], ["scope", intent.scope],
          ["sourceEventId", sourceEventId], ["turnId", turnId],
          ["messages", history],
          ["tools", EMPTY_TOOLS], ["skills", EMPTY_SKILLS], ["workspace", null],
        ]);
        const turn = frozenRecord<RegistryAcceptedModelOnlyTurnCapabilityV12>([]);
        const capabilityRecord: TurnCapabilityRecord = {
          sourceEventId,
          turnId,
          runtimeOwnerId,
          scope: intent.scope,
          messageText: retainedMessage.text,
          messageBytes: new Uint8Array(retainedMessage.textBytes),
          invocation,
          used: false,
          invalidated: false,
        };
        turnCapabilities.set(turn as object, capabilityRecord);
        liveTurnsById.set(turnId, capabilityRecord);
        commit(database);
        return frozenRecord([
          ["kind", "ACCEPTED"], ["sourceEventId", sourceEventId], ["turnId", turnId],
          ["turn", turn], ["invocation", invocation],
        ]);
      } catch (error) {
        rollback(database);
        throw error;
      }
    }],
    ["runAcceptedTurn", async function runAcceptedTurn(
      this: RegistryModelOnlyMessagePreviewKernelV12,
      turn: RegistryAcceptedModelOnlyTurnCapabilityV12,
    ): Promise<RegistryCommittedModelOnlyTurnV12> {
      if (this !== surface) throw new TypeError("invalid preview message kernel receiver");
      ensureOpen();
      if ((typeof turn !== "object" && typeof turn !== "function") || turn === null) {
        fail("INVALID_INPUT", "accepted Turn capability is invalid");
      }
      const record = turnCapabilities.get(turn as object);
      if (record === undefined || record.used) fail("INVALID_INPUT", "accepted Turn capability is foreign or already used");
      if (record.invalidated) fail("TURN_ABORTED", "accepted Turn was durably aborted");
      record.used = true;
      let result: unknown;
      try {
        result = await Reflect.apply(invokeMethod, modelPort, [record.invocation]);
      } catch (cause) {
        if (record.invalidated) fail("TURN_ABORTED", "accepted Turn was durably aborted while the model ran", cause);
        try { abortTurn(record, "MODEL_FAILED"); }
        catch (abortCause) { throw new RegistryModelOnlyMessagePreviewV12Error(
          "COMMIT_OUTCOME_UNKNOWN",
          "model failed and durable abort also failed",
          { cause: new AggregateError([cause, abortCause]) },
        ); }
        fail("MODEL_FAILED", "model invocation failed", cause);
      }
      if (record.invalidated) fail("TURN_ABORTED", "accepted Turn was durably aborted while the model ran");
      let assistant;
      try {
        const captured = exactRecord(result, ["assistantText"], "model result");
        assistant = boundedText(captured.assistantText, 1, MAX_ASSISTANT_MESSAGE_BYTES, "assistant text");
      } catch (cause) {
        try { abortTurn(record, "MODEL_FAILED"); }
        catch (abortCause) { throw new RegistryModelOnlyMessagePreviewV12Error(
          "COMMIT_OUTCOME_UNKNOWN",
          "model result was invalid and durable abort also failed",
          { cause: new AggregateError([cause, abortCause]) },
        ); }
        fail("MODEL_FAILED", "model result was invalid", cause);
      }
      try {
        return commitTurn(record, assistant.value, assistant.bytes);
      } catch (cause) {
        const terminal = readTurnById(database, record.turnId);
        if (terminal?.status === "ABORTED" && terminal.failureCode === "OPERATOR_ABORT") {
          record.invalidated = true;
          liveTurnsById.delete(record.turnId);
          fail("TURN_ABORTED", "accepted Turn was durably aborted before publication", cause);
        }
        try { abortTurn(record, "PUBLICATION_FAILED"); }
        catch (abortCause) { throw new RegistryModelOnlyMessagePreviewV12Error(
          "COMMIT_OUTCOME_UNKNOWN",
          "Transcript publication and durable abort both failed",
          { cause: new AggregateError([cause, abortCause]) },
        ); }
        fail("UNAVAILABLE", "Transcript publication failed and the Turn was aborted", cause);
      }
    }],
    ["abortTurn", function abortRequestedTurn(
      this: RegistryModelOnlyMessagePreviewKernelV12,
      requestValue: unknown,
      scopeValue: RegistryModelOnlyMessageScopeV12,
      turnIdValue: unknown,
    ): RegistryAbortedModelOnlyTurnV12 {
      if (this !== surface) throw new TypeError("invalid preview message kernel receiver");
      ensureOpen();
      // Provenance remains first; selectors are not inspected for foreign callers.
      const request = acceptRequest(requestValue);
      const scope = captureScope(scopeValue);
      const turnId = platformId(turnIdValue, "turnId");
      assertIdentityLive(request, currentTime(clock));
      assertRequestScope(request, scope);
      const initial = readTurnById(database, turnId);
      if (initial === null || !sameScope(initial.scope, scope)) {
        fail("HANDLE_MISMATCH", "Turn does not belong to the requested Session scope");
      }
      authorize(
        "ABORT", request, scope, initial.sourceEventId,
        Buffer.from(initial.requestDigest).toString("hex"),
      );

      let result: RegistryAbortedModelOnlyTurnV12;
      beginImmediate(database);
      try {
        const current = readTurnById(database, turnId);
        if (current === null || !sameScope(current.scope, scope)) {
          fail("CORRUPT_STORED_STATE", "authorized Turn disappeared or changed scope");
        }
        if (current.status === "RUNNING") {
          const terminalAtMs = currentTime(clock);
          const update = database.prepare(
            `UPDATE main.preview_v12_model_only_turns
                SET status = 'ABORTED', failure_code = 'OPERATOR_ABORT', terminal_at_ms = ?
              WHERE turn_id = ? COLLATE BINARY AND status = 'RUNNING'`,
          ).run(terminalAtMs, turnId);
          if (update.changes !== 1) fail("CORRUPT_STORED_STATE", "Turn abort was not exact");
          result = frozenRecord([
            ["sourceEventId", current.sourceEventId], ["turnId", current.turnId],
            ["status", "ABORTED"], ["failureCode", "OPERATOR_ABORT"],
          ]);
        } else {
          result = frozenRecord([
            ["sourceEventId", current.sourceEventId], ["turnId", current.turnId],
            ["status", current.status], ["failureCode", current.failureCode],
          ]);
        }
        commit(database);
      } catch (error) {
        rollback(database);
        throw error;
      }
      const live = liveTurnsById.get(turnId);
      if (live !== undefined) {
        live.invalidated = true;
        liveTurnsById.delete(turnId);
      }
      return result;
    }],
    ["readAuthoritativeTranscriptForRuntime", function readAuthoritativeTranscriptForRuntime(
      this: RegistryModelOnlyMessagePreviewKernelV12,
      scopeValue: RegistryModelOnlyMessageScopeV12,
    ): readonly RegistryModelOnlyTranscriptMessageV12[] {
      if (this !== surface) throw new TypeError("invalid preview message kernel receiver");
      ensureOpen();
      return readTranscript(database, captureScope(scopeValue));
    }],
    ["readTurnStateForRuntime", function readTurnStateForRuntime(
      this: RegistryModelOnlyMessagePreviewKernelV12,
      scopeValue: RegistryModelOnlyMessageScopeV12,
      turnIdValue: string,
    ): RegistryModelOnlyTurnStateV12 {
      if (this !== surface) throw new TypeError("invalid preview message kernel receiver");
      ensureOpen();
      const scope = captureScope(scopeValue);
      const turnId = platformId(turnIdValue, "turnId");
      const turn = readTurnById(database, turnId);
      if (turn === null || !sameScope(turn.scope, scope)) {
        fail("CORRUPT_STORED_STATE", "Runtime Turn state does not match its Session scope");
      }
      return frozenRecord<RegistryModelOnlyTurnStateV12>([
        ["turnId", turn.turnId],
        ["status", turn.status],
        ["failureCode", turn.failureCode],
      ]);
    }],
    ["close", function close(this: RegistryModelOnlyMessagePreviewKernelV12): void {
      if (this !== surface) throw new TypeError("invalid preview message kernel receiver");
      if (closed) return;
      beginImmediate(database);
      try {
        const terminalAtMs = currentTime(clock);
        database.prepare(
          `UPDATE main.preview_v12_model_only_turns
              SET status = 'ABORTED', failure_code = 'RUNTIME_SHUTDOWN', terminal_at_ms = ?
            WHERE runtime_owner_id = ? COLLATE BINARY AND status = 'RUNNING'`,
        ).run(terminalAtMs, runtimeOwnerId);
        commit(database);
      } catch (error) {
        rollback(database);
        throw error;
      }
      for (const record of liveTurnsById.values()) record.invalidated = true;
      liveTurnsById.clear();
      closed = true;
      handleRoot.fill(0);
      database.close();
    }],
  ]);
  return surface;
}
