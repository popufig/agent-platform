import assert from "node:assert/strict";
import test from "node:test";

import type { TranscriptSnapshot } from "./contracts.ts";
import {
  INITIAL_THREAD_PROJECTION,
  projectedMessages,
  reduceThreadProjection,
} from "./thread-state.ts";

const EMPTY_SNAPSHOT: TranscriptSnapshot = Object.freeze({
  conversationId: "cnv_AAAAAAAAAAAAAAAAAAAAAA",
  agentId: "agt_BBBBBBBBBBBBBBBBBBBBBB",
  sessionId: "ses_CCCCCCCCCCCCCCCCCCCCCC",
  messages: Object.freeze([]),
  activeTurn: Object.freeze({
    turnId: "turn-one",
    userMessageId: "msg-user",
    state: "RUNNING",
  }),
});

test("provisional deltas never become committed on a terminal SSE event", () => {
  let state = reduceThreadProjection(INITIAL_THREAD_PROJECTION, {
    type: "snapshot_received",
    snapshot: EMPTY_SNAPSHOT,
    atMs: 1,
    preserveTerminalProvisional: false,
  });
  state = reduceThreadProjection(state, {
    type: "turn_event",
    atMs: 2,
    event: {
      type: "assistant_delta",
      turnId: "turn-one",
      messageId: "msg-assistant",
      delta: "临时",
    },
  });
  assert.equal(projectedMessages(state)[0]?.authority, "PROVISIONAL");

  state = reduceThreadProjection(state, {
    type: "turn_event",
    atMs: 3,
    event: {
      type: "turn_committed",
      turnId: "turn-one",
      assistantMessageId: "msg-assistant",
    },
  });
  assert.deepEqual(state.committed, []);
  assert.deepEqual(state.provisional, []);
});

test("abort terminal state remains visibly provisional until a reconnect resync", () => {
  const running = reduceThreadProjection(INITIAL_THREAD_PROJECTION, {
    type: "snapshot_received",
    snapshot: EMPTY_SNAPSHOT,
    atMs: 1,
    preserveTerminalProvisional: false,
  });
  const aborted = reduceThreadProjection(running, {
    type: "turn_event",
    atMs: 2,
    event: { type: "turn_aborted", turnId: "turn-one" },
  });
  assert.equal(aborted.activeTurnId, null);
  assert.equal(aborted.provisional[0]?.assistantStatus, "aborted");
  assert.equal(aborted.provisional[0]?.authority, "PROVISIONAL");
});

test("snapshot failure clears loading without discarding the prior projection", () => {
  const loading = reduceThreadProjection(INITIAL_THREAD_PROJECTION, {
    type: "snapshot_started",
  });
  const failed = reduceThreadProjection(loading, {
    type: "snapshot_failed",
    message: "[UNAVAILABLE] snapshot failed",
  });
  assert.equal(failed.snapshotLoading, false);
  assert.equal(failed.error, "[UNAVAILABLE] snapshot failed");
  assert.equal(failed.committed, loading.committed);
});

test("a terminal event winning before an abort receipt cannot restore abort-pending UI", () => {
  const running = reduceThreadProjection(INITIAL_THREAD_PROJECTION, {
    type: "snapshot_received",
    snapshot: EMPTY_SNAPSHOT,
    atMs: 1,
    preserveTerminalProvisional: false,
  });
  const terminal = reduceThreadProjection(running, {
    type: "turn_event",
    atMs: 2,
    event: { type: "turn_aborted", turnId: "turn-one" },
  });
  const lateReceipt = reduceThreadProjection(terminal, {
    type: "abort_requested",
    turnId: "turn-one",
  });
  assert.equal(lateReceipt, terminal);
  assert.equal(lateReceipt.abortRequestedTurnId, null);
  assert.equal(lateReceipt.notice, "后端已确认本轮终止。");
});

test("a committed snapshot fences overlapping late provisional events", () => {
  const committedSnapshot: TranscriptSnapshot = Object.freeze({
    ...EMPTY_SNAPSHOT,
    messages: Object.freeze([
      Object.freeze({
        id: "msg-user",
        turnId: "turn-committed",
        role: "user" as const,
        text: "question",
        createdAtMs: 1,
        durable: true as const,
      }),
      Object.freeze({
        id: "msg-assistant",
        turnId: "turn-committed",
        role: "assistant" as const,
        text: "answer",
        createdAtMs: 2,
        durable: true as const,
      }),
    ]),
    activeTurn: null,
  });
  const synchronized = reduceThreadProjection(INITIAL_THREAD_PROJECTION, {
    type: "snapshot_received",
    snapshot: committedSnapshot,
    atMs: 3,
    preserveTerminalProvisional: false,
  });
  assert.deepEqual(synchronized.terminalTurnIds, ["turn-committed"]);

  const lateDelta = reduceThreadProjection(synchronized, {
    type: "turn_event",
    atMs: 4,
    event: {
      type: "assistant_delta",
      turnId: "turn-committed",
      messageId: "provisional:turn-committed",
      delta: "must be ignored",
    },
  });
  assert.equal(lateDelta, synchronized);
  assert.deepEqual(lateDelta.provisional, []);
});
