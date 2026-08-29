import {
  REGISTRY_WEB_MAX_COMMITTED_TRANSCRIPT_MESSAGES,
  REGISTRY_WEB_MAX_SESSION_TRANSCRIPT_BYTES,
} from "../../registry-web-wire-limits.ts";

export const PLATFORM_ID = /^(agt|cnv|ses)_[A-Za-z0-9_-]{22}$/;
export const BOOT_TOKEN = /^[A-Za-z0-9_-]{43}$/;
export const MAX_MESSAGE_UTF8_BYTES = 8_192;

const TEXT_ENCODER = new TextEncoder();
const DECIMAL_INTEGER = /^(0|[1-9][0-9]*)$/;
const PREVIEW_MESSAGE_ID = /^pmm_[A-Za-z0-9_-]{22}$/;
const PREVIEW_TURN_ID = /^pmt_[A-Za-z0-9_-]{22}$/;
const SHA256_HEX = /^[a-f0-9]{64}$/;
const MAX_OPAQUE_TEXT_BYTES = 1_024;
const MAX_TRANSCRIPT_TEXT_BYTES = 256 * 1_024;
const MAX_DATE_MILLISECONDS = 8_640_000_000_000_000;

export class ContractError extends Error {
  readonly code = "INVALID_RESPONSE";

  constructor(message: string) {
    super(message);
    this.name = "ContractError";
  }
}

export interface MessageSelector {
  readonly conversationId: string;
  readonly agentId: string;
  readonly sessionId: string;
}

export interface AgentOption {
  readonly agentId: string;
  readonly displayName: string;
  readonly status: "ACTIVE";
}

export interface SessionOption {
  readonly sessionId: string;
  readonly agentId: string;
  readonly title: string | null;
  readonly status: "ACTIVE";
  readonly createdAtMs: number;
}

export interface PageResult<Item> {
  readonly items: readonly Item[];
  readonly nextCursor: string | null;
}

export interface PreparedMessage {
  readonly deliveryHandle: string;
  readonly expiresAtMs: number;
}

export interface DeliveredMessage {
  readonly turnId: string;
  readonly accepted: true;
}

export interface ConversationalScenarioScope extends MessageSelector {}

export interface TranscriptMessage {
  readonly id: string;
  readonly turnId: string;
  readonly role: "user" | "assistant";
  readonly text: string;
  readonly createdAtMs: number;
  readonly durable: true;
}

export interface ActiveTurn {
  readonly turnId: string;
  readonly userMessageId: string;
  readonly state: "RUNNING";
}

export interface TranscriptSnapshot extends MessageSelector {
  readonly messages: readonly TranscriptMessage[];
  readonly activeTurn: ActiveTurn | null;
}

export type TurnEvent =
  | Readonly<{ readonly type: "ready" }>
  | Readonly<{ readonly type: "turn_started"; readonly turnId: string }>
  | Readonly<{
      readonly type: "assistant_delta";
      readonly turnId: string;
      readonly messageId: string;
      readonly delta: string;
    }>
  | Readonly<{
      readonly type: "turn_committed";
      readonly turnId: string;
      readonly assistantMessageId: string;
    }>
  | Readonly<{
      readonly type: "turn_failed";
      readonly turnId: string;
      readonly code: string;
    }>
  | Readonly<{ readonly type: "turn_aborted"; readonly turnId: string }>;

export interface AbortResult {
  readonly turnId: string;
  readonly cancellation: "REQUESTED";
}

export const API_PATHS = Object.freeze({
  agents: "/api/agents",
  sessions: "/api/sessions",
  messageIntent(sessionId: string): string {
    return `/api/sessions/${encodeURIComponent(sessionId)}/message-intents`;
  },
  messages(sessionId: string): string {
    return `/api/sessions/${encodeURIComponent(sessionId)}/messages`;
  },
  transcript(sessionId: string): string {
    return `/api/sessions/${encodeURIComponent(sessionId)}/transcript`;
  },
  events(sessionId: string): string {
    return `/api/sessions/${encodeURIComponent(sessionId)}/events`;
  },
  abort(sessionId: string): string {
    return `/api/sessions/${encodeURIComponent(sessionId)}/abort`;
  },
});

export function isUnicodeScalarText(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const unit = value.charCodeAt(index);
    if (unit === 0) return false;
    if (unit >= 0xd800 && unit <= 0xdbff) {
      if (index + 1 >= value.length) return false;
      const next = value.charCodeAt(index + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) return false;
      index += 1;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) {
      return false;
    }
  }
  return true;
}

export function validMessageText(value: string): boolean {
  return value.length !== 0 &&
    isUnicodeScalarText(value) &&
    TEXT_ENCODER.encode(value).byteLength <= MAX_MESSAGE_UTF8_BYTES;
}

export function validPlatformId(value: string, prefix: "agt" | "cnv" | "ses"): boolean {
  return value.startsWith(`${prefix}_`) && PLATFORM_ID.test(value);
}

function record(value: unknown, label: string): Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new ContractError(`${label} must be an object`);
  }
  return value as Record<string, unknown>;
}

function exactRecord(
  value: unknown,
  keys: readonly string[],
  label: string,
): Record<string, unknown> {
  const result = record(value, label);
  const actualKeys = Object.keys(result);
  if (
    actualKeys.length !== keys.length ||
    keys.some((key, index) => actualKeys[index] !== key)
  ) {
    throw new ContractError(`${label} has an unexpected shape`);
  }
  return result;
}

function scalarText(
  value: unknown,
  label: string,
  minimumBytes = 1,
  maximumBytes = MAX_OPAQUE_TEXT_BYTES,
): string {
  if (typeof value !== "string" || !isUnicodeScalarText(value)) {
    throw new ContractError(`${label} must be canonical Unicode text`);
  }
  const bytes = TEXT_ENCODER.encode(value).byteLength;
  if (bytes < minimumBytes || bytes > maximumBytes) {
    throw new ContractError(`${label} has an invalid UTF-8 length`);
  }
  return value;
}

function platformId(
  value: unknown,
  prefix: "agt" | "cnv" | "ses",
  label: string,
): string {
  const result = scalarText(value, label, 26, 26);
  if (!validPlatformId(result, prefix)) {
    throw new ContractError(`${label} is not a canonical ${prefix} id`);
  }
  return result;
}

function opaqueText(value: unknown, label: string): string {
  return scalarText(value, label);
}

function previewMessageId(value: unknown, label: string): string {
  const result = scalarText(value, label, 26, 26);
  if (!PREVIEW_MESSAGE_ID.test(result)) {
    throw new ContractError(`${label} is not a current-v12 preview message id`);
  }
  return result;
}

function previewTurnId(value: unknown, label: string): string {
  const result = scalarText(value, label, 26, 26);
  if (!PREVIEW_TURN_ID.test(result)) {
    throw new ContractError(`${label} is not a current-v12 preview Turn id`);
  }
  return result;
}

function decimalMilliseconds(value: unknown, label: string): number {
  if (typeof value !== "string" || !DECIMAL_INTEGER.test(value)) {
    throw new ContractError(`${label} must be a canonical decimal integer string`);
  }
  const result = Number(value);
  if (!Number.isSafeInteger(result) || result < 0 || result > MAX_DATE_MILLISECONDS) {
    throw new ContractError(`${label} is outside the supported browser timestamp range`);
  }
  return result;
}

function positiveRevision(value: unknown, label: string): string {
  if (typeof value !== "string" || !/^[1-9][0-9]*$/.test(value)) {
    throw new ContractError(`${label} must be a positive canonical decimal revision`);
  }
  return value;
}

function digest(value: unknown, label: string): string {
  if (typeof value !== "string" || !SHA256_HEX.test(value)) {
    throw new ContractError(`${label} must be a lowercase SHA-256 digest`);
  }
  return value;
}

function exactLivePage(value: unknown, label: string): Record<string, unknown> {
  const page = exactRecord(
    value,
    ["items", "nextCursor", "pageSize", "consistency"],
    label,
  );
  if (
    !Number.isSafeInteger(page.pageSize) ||
    (page.pageSize as number) < 1 ||
    (page.pageSize as number) > 100 ||
    page.consistency !== "LIVE"
  ) {
    throw new ContractError(`${label} metadata is invalid`);
  }
  return page;
}

function nullableCursor(value: unknown, label: string): string | null {
  if (value === null) return null;
  return opaqueText(value, label);
}

function assertSelector(snapshot: TranscriptSnapshot, selector: MessageSelector): void {
  if (
    snapshot.sessionId !== selector.sessionId ||
    snapshot.agentId !== selector.agentId ||
    snapshot.conversationId !== selector.conversationId
  ) {
    throw new ContractError("transcript selector does not match the request");
  }
}

export function parseAgentPage(value: unknown): PageResult<AgentOption> {
  const page = exactLivePage(value, "Agent page");
  if (!Array.isArray(page.items)) {
    throw new ContractError("Agent page.items must be an array");
  }
  const items = page.items.map((item, index): AgentOption => {
    const source = exactRecord(
      item,
      [
        "agentId",
        "displayName",
        "status",
        "currentConfigVersion",
        "nextConfigVersion",
        "rowVersion",
      ],
      `Agent page.items[${index}]`,
    );
    const status = source.status;
    if (status !== "ACTIVE") {
      throw new ContractError(`Agent page.items[${index}].status must equal ACTIVE`);
    }
    if (source.currentConfigVersion !== null) {
      positiveRevision(
        source.currentConfigVersion,
        `Agent page.items[${index}].currentConfigVersion`,
      );
    }
    positiveRevision(
      source.nextConfigVersion,
      `Agent page.items[${index}].nextConfigVersion`,
    );
    positiveRevision(source.rowVersion, `Agent page.items[${index}].rowVersion`);
    return Object.freeze({
      agentId: platformId(source.agentId, "agt", `Agent page.items[${index}].agentId`),
      displayName: scalarText(
        source.displayName,
        `Agent page.items[${index}].displayName`,
        1,
        256,
      ),
      status,
    });
  });
  return Object.freeze({
    items: Object.freeze(items),
    nextCursor: nullableCursor(page.nextCursor, "Agent page.nextCursor"),
  });
}

export function parseSessionPage(value: unknown): PageResult<SessionOption> {
  const page = exactLivePage(value, "Session page");
  if (!Array.isArray(page.items)) {
    throw new ContractError("Session page.items must be an array");
  }
  const items = page.items.map((item, index): SessionOption => {
    const source = exactRecord(
      item,
      [
        "sessionId",
        "agentId",
        "title",
        "status",
        "createdConfigVersion",
        "createdConfigurationDigest",
        "createdResolvedBundleDigest",
        "createdAtMs",
      ],
      `Session page.items[${index}]`,
    );
    const status = source.status;
    if (status !== "ACTIVE") {
      throw new ContractError(`Session page.items[${index}].status must equal ACTIVE`);
    }
    const title = source.title === null
      ? null
      : scalarText(source.title, `Session page.items[${index}].title`, 1, 512);
    positiveRevision(
      source.createdConfigVersion,
      `Session page.items[${index}].createdConfigVersion`,
    );
    digest(
      source.createdConfigurationDigest,
      `Session page.items[${index}].createdConfigurationDigest`,
    );
    digest(
      source.createdResolvedBundleDigest,
      `Session page.items[${index}].createdResolvedBundleDigest`,
    );
    return Object.freeze({
      sessionId: platformId(source.sessionId, "ses", `Session page.items[${index}].sessionId`),
      agentId: platformId(source.agentId, "agt", `Session page.items[${index}].agentId`),
      title,
      status,
      createdAtMs: decimalMilliseconds(
        source.createdAtMs,
        `Session page.items[${index}].createdAtMs`,
      ),
    });
  });
  return Object.freeze({
    items: Object.freeze(items),
    nextCursor: nullableCursor(page.nextCursor, "Session page.nextCursor"),
  });
}

export function parsePreparedMessage(value: unknown): PreparedMessage {
  const source = exactRecord(
    value,
    ["deliveryHandle", "expiresAtMs"],
    "prepared message",
  );
  return Object.freeze({
    deliveryHandle: opaqueText(source.deliveryHandle, "prepared message.deliveryHandle"),
    expiresAtMs: decimalMilliseconds(source.expiresAtMs, "prepared message.expiresAtMs"),
  });
}

export function parseDeliveredMessage(value: unknown): DeliveredMessage {
  const source = exactRecord(value, ["turnId", "accepted"], "delivered message");
  if (source.accepted !== true) {
    throw new ContractError("delivered message.accepted must equal true");
  }
  return Object.freeze({
    turnId: previewTurnId(source.turnId, "delivered message.turnId"),
    accepted: true,
  });
}

export function parseConversationalScenarioScope(value: unknown): ConversationalScenarioScope {
  const source = exactRecord(
    value,
    ["agentId", "conversationId", "sessionId"],
    "conversational scenario",
  );
  return Object.freeze({
    agentId: platformId(source.agentId, "agt", "conversational scenario.agentId"),
    conversationId: platformId(
      source.conversationId,
      "cnv",
      "conversational scenario.conversationId",
    ),
    sessionId: platformId(
      source.sessionId,
      "ses",
      "conversational scenario.sessionId",
    ),
  });
}

export function parseTranscriptSnapshot(
  value: unknown,
  selector: MessageSelector,
): TranscriptSnapshot {
  const source = exactRecord(
    value,
    ["sessionId", "agentId", "conversationId", "messages", "activeTurn"],
    "transcript snapshot",
  );
  if (!Array.isArray(source.messages)) {
    throw new ContractError("transcript snapshot.messages must be an array");
  }
  if (source.messages.length > REGISTRY_WEB_MAX_COMMITTED_TRANSCRIPT_MESSAGES) {
    throw new ContractError("transcript snapshot.messages exceeds its retained-message bound");
  }
  const seenIds = new Set<string>();
  let aggregateTextBytes = 0;
  const messages = source.messages.map((item, index): TranscriptMessage => {
    const message = exactRecord(
      item,
      ["id", "turnId", "role", "text", "createdAtMs", "durable"],
      `transcript snapshot.messages[${index}]`,
    );
    const id = previewMessageId(message.id, `transcript snapshot.messages[${index}].id`);
    if (seenIds.has(id)) {
      throw new ContractError("transcript snapshot contains a duplicate message id");
    }
    seenIds.add(id);
    if (message.role !== "user" && message.role !== "assistant") {
      throw new ContractError(`transcript snapshot.messages[${index}].role is invalid`);
    }
    if (message.durable !== true) {
      throw new ContractError(`transcript snapshot.messages[${index}].durable must equal true`);
    }
    const text = scalarText(
      message.text,
      `transcript snapshot.messages[${index}].text`,
      1,
      message.role === "user" ? MAX_MESSAGE_UTF8_BYTES : MAX_TRANSCRIPT_TEXT_BYTES,
    );
    const textBytes = TEXT_ENCODER.encode(text).byteLength;
    if (textBytes > REGISTRY_WEB_MAX_SESSION_TRANSCRIPT_BYTES - aggregateTextBytes) {
      throw new ContractError("transcript snapshot exceeds its aggregate text bound");
    }
    aggregateTextBytes += textBytes;
    return Object.freeze({
      id,
      turnId: previewTurnId(
        message.turnId,
        `transcript snapshot.messages[${index}].turnId`,
      ),
      role: message.role,
      text,
      createdAtMs: decimalMilliseconds(
        message.createdAtMs,
        `transcript snapshot.messages[${index}].createdAtMs`,
      ),
      durable: true,
    });
  });

  let activeTurn: ActiveTurn | null = null;
  if (source.activeTurn !== null) {
    const active = exactRecord(
      source.activeTurn,
      ["turnId", "userMessageId", "state"],
      "transcript snapshot.activeTurn",
    );
    if (active.state !== "RUNNING") {
      throw new ContractError("transcript snapshot.activeTurn.state must equal RUNNING");
    }
    activeTurn = Object.freeze({
      turnId: previewTurnId(active.turnId, "transcript snapshot.activeTurn.turnId"),
      userMessageId: previewMessageId(
        active.userMessageId,
        "transcript snapshot.activeTurn.userMessageId",
      ),
      state: "RUNNING",
    });
  }

  const snapshot = Object.freeze({
    sessionId: platformId(source.sessionId, "ses", "transcript snapshot.sessionId"),
    agentId: platformId(source.agentId, "agt", "transcript snapshot.agentId"),
    conversationId: platformId(
      source.conversationId,
      "cnv",
      "transcript snapshot.conversationId",
    ),
    messages: Object.freeze(messages),
    activeTurn,
  });
  assertSelector(snapshot, selector);
  return snapshot;
}

export function parseTurnEvent(eventName: string, value: unknown): TurnEvent {
  const envelope = exactRecord(
    value,
    ["authority", "payload"],
    `${eventName} SSE envelope`,
  );
  if (envelope.authority !== "PROVISIONAL") {
    throw new ContractError(`${eventName} SSE authority must equal PROVISIONAL`);
  }
  const payload = envelope.payload;
  switch (eventName) {
    case "ready":
      if (payload !== null) {
        throw new ContractError("ready event payload must equal null");
      }
      return Object.freeze({ type: "ready" });
    case "turn_started": {
      const source = exactRecord(payload, ["turnId"], "turn_started event payload");
      return Object.freeze({
        type: "turn_started",
        turnId: previewTurnId(source.turnId, "turn_started event.turnId"),
      });
    }
    case "assistant_delta": {
      const source = exactRecord(
        payload,
        ["turnId", "messageId", "delta"],
        "assistant_delta event",
      );
      const turnId = previewTurnId(source.turnId, "assistant_delta event.turnId");
      const messageId = scalarText(
        source.messageId,
        "assistant_delta event.messageId",
        38,
        38,
      );
      if (messageId !== `provisional:${turnId}`) {
        throw new ContractError("assistant_delta event.messageId does not match its Turn");
      }
      return Object.freeze({
        type: "assistant_delta",
        turnId,
        messageId,
        delta: scalarText(source.delta, "assistant_delta event.delta", 0, 64 * 1_024),
      });
    }
    case "turn_committed": {
      const source = exactRecord(
        payload,
        ["turnId", "assistantMessageId"],
        "turn_committed event",
      );
      return Object.freeze({
        type: "turn_committed",
        turnId: previewTurnId(source.turnId, "turn_committed event.turnId"),
        assistantMessageId: previewMessageId(
          source.assistantMessageId,
          "turn_committed event.assistantMessageId",
        ),
      });
    }
    case "turn_failed": {
      const source = exactRecord(payload, ["turnId", "code"], "turn_failed event payload");
      if (source.code !== "MODEL_FAILED" && source.code !== "COMMIT_OUTCOME_UNKNOWN") {
        throw new ContractError("turn_failed event.code is invalid");
      }
      return Object.freeze({
        type: "turn_failed",
        turnId: previewTurnId(source.turnId, "turn_failed event.turnId"),
        code: source.code,
      });
    }
    case "turn_aborted": {
      const source = exactRecord(payload, ["turnId"], "turn_aborted event payload");
      return Object.freeze({
        type: "turn_aborted",
        turnId: previewTurnId(source.turnId, "turn_aborted event.turnId"),
      });
    }
    default:
      throw new ContractError(`unsupported SSE event ${JSON.stringify(eventName)}`);
  }
}

export function parseAbortResult(value: unknown): AbortResult {
  const source = exactRecord(value, ["turnId", "cancellation"], "abort result");
  if (source.cancellation !== "REQUESTED") {
    throw new ContractError("abort result.cancellation must equal REQUESTED");
  }
  return Object.freeze({
    turnId: previewTurnId(source.turnId, "abort result.turnId"),
    cancellation: "REQUESTED",
  });
}
