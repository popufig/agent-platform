import assert from "node:assert/strict";
import test from "node:test";

import {
  ContractError,
  MAX_MESSAGE_UTF8_BYTES,
  type MessageSelector,
  parseAgentPage,
  parseAbortResult,
  parseConversationalScenarioScope,
  parseSessionPage,
  parseTranscriptSnapshot,
  parseTurnEvent,
  validMessageText,
} from "./contracts.ts";

const SELECTOR: MessageSelector = Object.freeze({
  conversationId: "cnv_AAAAAAAAAAAAAAAAAAAAAA",
  agentId: "agt_BBBBBBBBBBBBBBBBBBBBBB",
  sessionId: "ses_CCCCCCCCCCCCCCCCCCCCCC",
});
const TURN_ID = `pmt_${"T".repeat(22)}`;
const USER_MESSAGE_ID = `pmm_${"U".repeat(22)}`;

function snapshot(): unknown {
  return {
    sessionId: SELECTOR.sessionId,
    agentId: SELECTOR.agentId,
    conversationId: SELECTOR.conversationId,
    messages: [{
      id: USER_MESSAGE_ID,
      turnId: TURN_ID,
      role: "user",
      text: "你好",
      createdAtMs: "1000",
      durable: true,
    }],
    activeTurn: {
      turnId: TURN_ID,
      userMessageId: USER_MESSAGE_ID,
      state: "RUNNING",
    },
  };
}

test("transcript parser accepts the exact selector and durable message shape", () => {
  const parsed = parseTranscriptSnapshot(snapshot(), SELECTOR);
  assert.equal(parsed.messages[0]?.text, "你好");
  assert.equal(parsed.messages[0]?.createdAtMs, 1_000);
  assert.equal(parsed.activeTurn?.turnId, TURN_ID);
});

test("transcript parser rejects selector drift and non-durable entries", () => {
  const drifted = snapshot() as {
    conversationId: string;
    messages: Array<{ durable: boolean }>;
  };
  drifted.conversationId = "cnv_DDDDDDDDDDDDDDDDDDDDDD";
  assert.throws(() => parseTranscriptSnapshot(drifted, SELECTOR), ContractError);

  const notDurable = snapshot() as { messages: Array<{ durable: boolean }> };
  notDurable.messages[0]!.durable = false;
  assert.throws(() => parseTranscriptSnapshot(notDurable, SELECTOR), ContractError);
});

test("transcript parser enforces role-specific non-empty UTF-8 bounds", () => {
  const empty = snapshot() as { messages: Array<{ text: string }> };
  empty.messages[0]!.text = "";
  assert.throws(() => parseTranscriptSnapshot(empty, SELECTOR), ContractError);

  const oversizedUser = snapshot() as { messages: Array<{ text: string }> };
  oversizedUser.messages[0]!.text = "u".repeat(MAX_MESSAGE_UTF8_BYTES + 1);
  assert.throws(() => parseTranscriptSnapshot(oversizedUser, SELECTOR), ContractError);

  const maximumUser = snapshot() as { messages: Array<{ text: string }> };
  maximumUser.messages[0]!.text = "u".repeat(MAX_MESSAGE_UTF8_BYTES);
  assert.equal(parseTranscriptSnapshot(maximumUser, SELECTOR).messages[0]?.text.length, 8_192);

  const aggregate = snapshot() as { messages: unknown[]; activeTurn: unknown };
  aggregate.messages = Array.from({ length: 5 }, (_unused, index) => ({
    id: `pmm_${String(index).padStart(22, "A")}`,
    turnId: TURN_ID,
    role: "assistant",
    text: "a".repeat(256 * 1_024),
    createdAtMs: "1000",
    durable: true,
  }));
  aggregate.activeTurn = null;
  assert.throws(() => parseTranscriptSnapshot(aggregate, SELECTOR), ContractError);
});

test("SSE event parser keeps committed and provisional event types closed", () => {
  assert.deepEqual(
    parseTurnEvent("assistant_delta", {
      authority: "PROVISIONAL",
      payload: {
        turnId: TURN_ID,
        messageId: `provisional:${TURN_ID}`,
        delta: "字",
      },
    }),
    {
      type: "assistant_delta",
      turnId: TURN_ID,
      messageId: `provisional:${TURN_ID}`,
      delta: "字",
    },
  );
  assert.throws(
    () => parseTurnEvent("message_end", { authority: "PROVISIONAL", payload: {} }),
    ContractError,
  );
  assert.throws(
    () => parseTurnEvent("ready", { authority: "COMMITTED", payload: null }),
    ContractError,
  );
  assert.deepEqual(
    parseTurnEvent("ready", { authority: "PROVISIONAL", payload: null }),
    { type: "ready" },
  );
  assert.throws(
    () => parseTurnEvent("ready", { authority: "PROVISIONAL", payload: {} }),
    ContractError,
  );
});

test("scenario parser extracts only an exact complete conversational scope", () => {
  const scenario = {
    agentId: SELECTOR.agentId,
    conversationId: SELECTOR.conversationId,
    sessionId: SELECTOR.sessionId,
  };
  assert.deepEqual(parseConversationalScenarioScope(scenario), SELECTOR);
  assert.throws(
    () => parseConversationalScenarioScope({ ...scenario, legacy: true }),
    ContractError,
  );
  assert.throws(
    () => parseConversationalScenarioScope({
      agent: { agentId: SELECTOR.agentId },
      conversation: { conversationId: SELECTOR.conversationId },
      session: { sessionId: SELECTOR.sessionId },
    }),
    ContractError,
  );
});

test("Agent and Session pages validate the full current-v12 wire shape before projection", () => {
  const agentPage = {
    items: [{
      agentId: SELECTOR.agentId,
      displayName: "Exact Agent",
      status: "ACTIVE",
      currentConfigVersion: "1",
      nextConfigVersion: "2",
      rowVersion: "3",
    }],
    nextCursor: null,
    pageSize: 100,
    consistency: "LIVE",
  };
  assert.equal(parseAgentPage(agentPage).items[0]?.agentId, SELECTOR.agentId);
  assert.throws(
    () => parseAgentPage({ ...agentPage, legacy: true }),
    ContractError,
  );

  const sessionPage = {
    items: [{
      sessionId: SELECTOR.sessionId,
      agentId: SELECTOR.agentId,
      title: "Exact Session",
      status: "ACTIVE",
      createdConfigVersion: "1",
      createdConfigurationDigest: "a".repeat(64),
      createdResolvedBundleDigest: "b".repeat(64),
      createdAtMs: "1000",
    }],
    nextCursor: null,
    pageSize: 100,
    consistency: "LIVE",
  };
  assert.equal(parseSessionPage(sessionPage).items[0]?.sessionId, SELECTOR.sessionId);
  assert.throws(
    () => parseSessionPage({
      ...sessionPage,
      items: [{ ...sessionPage.items[0]!, legacy: true }],
    }),
    ContractError,
  );
});

test("abort parser accepts only the exact cancellation receipt", () => {
  assert.deepEqual(parseAbortResult({
    turnId: TURN_ID,
    cancellation: "REQUESTED",
  }), {
    turnId: TURN_ID,
    cancellation: "REQUESTED",
  });
  assert.throws(
    () => parseAbortResult({ turnId: TURN_ID, abort: "REQUESTED" }),
    ContractError,
  );
});

test("message preflight accepts every non-empty scalar text within the UTF-8 byte limit", () => {
  assert.equal(validMessageText("plain text"), true);
  assert.equal(validMessageText(" \t\n\r"), true);
  assert.equal(validMessageText("a".repeat(MAX_MESSAGE_UTF8_BYTES)), true);
  assert.equal(validMessageText("😀".repeat(MAX_MESSAGE_UTF8_BYTES / 4)), true);
});

test("message preflight rejects empty, NUL, invalid scalar, and oversized text", () => {
  assert.equal(validMessageText(""), false);
  assert.equal(validMessageText("contains\0nul"), false);
  assert.equal(validMessageText("\ud800"), false);
  assert.equal(validMessageText("\udc00"), false);
  assert.equal(validMessageText("\ud800x"), false);
  assert.equal(validMessageText("a".repeat(MAX_MESSAGE_UTF8_BYTES + 1)), false);
  assert.equal(validMessageText(`a${"😀".repeat(MAX_MESSAGE_UTF8_BYTES / 4)}`), false);
});
