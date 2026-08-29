import type { TranscriptMessage, TranscriptSnapshot, TurnEvent } from "./contracts.ts";

const MAX_TERMINAL_TURN_IDS = 64;

export type StreamState = "connecting" | "live" | "reconnecting" | "stopped";
export type AssistantViewStatus = "running" | "complete" | "failed" | "aborted";

export interface ViewMessage {
  readonly id: string;
  readonly turnId: string;
  readonly role: "user" | "assistant";
  readonly text: string;
  readonly createdAtMs: number;
  readonly authority: "COMMITTED" | "PROVISIONAL";
  readonly assistantStatus: AssistantViewStatus | null;
  readonly errorCode: string | null;
}

export interface ThreadProjection {
  readonly committed: readonly ViewMessage[];
  readonly provisional: readonly ViewMessage[];
  readonly activeTurnId: string | null;
  readonly terminalTurnIds: readonly string[];
  readonly streamState: StreamState;
  readonly snapshotLoading: boolean;
  readonly submitting: boolean;
  readonly abortRequestedTurnId: string | null;
  readonly lastSynchronizedAtMs: number | null;
  readonly notice: string | null;
  readonly error: string | null;
}

export type ThreadAction =
  | Readonly<{ readonly type: "snapshot_started" }>
  | Readonly<{ readonly type: "snapshot_failed"; readonly message: string }>
  | Readonly<{
      readonly type: "snapshot_received";
      readonly snapshot: TranscriptSnapshot;
      readonly atMs: number;
      readonly preserveTerminalProvisional: boolean;
    }>
  | Readonly<{ readonly type: "stream_state"; readonly value: StreamState }>
  | Readonly<{ readonly type: "submitting"; readonly value: boolean }>
  | Readonly<{ readonly type: "delivered"; readonly turnId: string }>
  | Readonly<{ readonly type: "turn_event"; readonly event: TurnEvent; readonly atMs: number }>
  | Readonly<{ readonly type: "abort_requested"; readonly turnId: string }>
  | Readonly<{ readonly type: "notice"; readonly message: string | null }>
  | Readonly<{ readonly type: "error"; readonly message: string | null }>;

export const INITIAL_THREAD_PROJECTION: ThreadProjection = Object.freeze({
  committed: Object.freeze([]),
  provisional: Object.freeze([]),
  activeTurnId: null,
  terminalTurnIds: Object.freeze([]),
  streamState: "connecting",
  snapshotLoading: true,
  submitting: false,
  abortRequestedTurnId: null,
  lastSynchronizedAtMs: null,
  notice: null,
  error: null,
});

function committedMessage(message: TranscriptMessage): ViewMessage {
  return Object.freeze({
    id: message.id,
    turnId: message.turnId,
    role: message.role,
    text: message.text,
    createdAtMs: message.createdAtMs,
    authority: "COMMITTED",
    assistantStatus: message.role === "assistant" ? "complete" : null,
    errorCode: null,
  });
}

function terminalIds(ids: readonly string[], turnId: string): readonly string[] {
  const withoutDuplicate = ids.filter((id) => id !== turnId);
  return Object.freeze([...withoutDuplicate, turnId].slice(-MAX_TERMINAL_TURN_IDS));
}

function isTerminal(state: ThreadProjection, turnId: string): boolean {
  return state.terminalTurnIds.includes(turnId);
}

function terminalMessage(
  existing: ViewMessage | undefined,
  turnId: string,
  status: "failed" | "aborted",
  atMs: number,
  code: string | null,
): ViewMessage {
  const fallbackText = status === "aborted"
    ? "本轮已终止；这条状态仅用于界面提示，没有写入 committed transcript。"
    : `本轮执行失败${code === null ? "" : `（${code}）`}；未完成内容没有写入 committed transcript。`;
  return Object.freeze({
    id: existing?.id ?? `provisional:${turnId}:${status}`,
    turnId,
    role: "assistant",
    text: existing?.text === "" || existing === undefined ? fallbackText : existing.text,
    createdAtMs: existing?.createdAtMs ?? atMs,
    authority: "PROVISIONAL",
    assistantStatus: status,
    errorCode: code,
  });
}

function reduceTurnEvent(
  state: ThreadProjection,
  event: TurnEvent,
  atMs: number,
): ThreadProjection {
  if (event.type === "ready") return state;
  if (event.type === "turn_started") {
    if (isTerminal(state, event.turnId)) return state;
    return Object.freeze({
      ...state,
      activeTurnId: event.turnId,
      abortRequestedTurnId: null,
      notice: "Turn 已由后端接受，正在等待模型输出。",
      error: null,
    });
  }
  if (event.type === "assistant_delta") {
    if (isTerminal(state, event.turnId)) return state;
    const current = state.provisional.find((message) => message.id === event.messageId);
    if (current !== undefined && current.turnId !== event.turnId) {
      return Object.freeze({
        ...state,
        error: "后端复用了 provisional message id；已拒绝合并该增量。",
      });
    }
    const nextMessage: ViewMessage = Object.freeze({
      id: event.messageId,
      turnId: event.turnId,
      role: "assistant",
      text: `${current?.text ?? ""}${event.delta}`,
      createdAtMs: current?.createdAtMs ?? atMs,
      authority: "PROVISIONAL",
      assistantStatus: "running",
      errorCode: null,
    });
    const provisional = current === undefined
      ? [...state.provisional, nextMessage]
      : state.provisional.map((message) => message.id === event.messageId ? nextMessage : message);
    return Object.freeze({
      ...state,
      provisional: Object.freeze(provisional),
      activeTurnId: event.turnId,
      notice: null,
      error: null,
    });
  }

  const prior = state.provisional.find((message) => message.turnId === event.turnId);
  if (event.type === "turn_committed") {
    return Object.freeze({
      ...state,
      provisional: Object.freeze(
        state.provisional.filter((message) => message.turnId !== event.turnId),
      ),
      activeTurnId: state.activeTurnId === event.turnId ? null : state.activeTurnId,
      terminalTurnIds: terminalIds(state.terminalTurnIds, event.turnId),
      abortRequestedTurnId: null,
      notice: "Turn 已 durable commit，正在刷新权威 Transcript。",
      error: null,
    });
  }

  const failed = event.type === "turn_failed";
  const replacement = terminalMessage(
    prior,
    event.turnId,
    failed ? "failed" : "aborted",
    atMs,
    failed ? event.code : null,
  );
  const remaining = state.provisional.filter((message) => message.turnId !== event.turnId);
  return Object.freeze({
    ...state,
    provisional: Object.freeze([...remaining, replacement]),
    activeTurnId: state.activeTurnId === event.turnId ? null : state.activeTurnId,
    terminalTurnIds: terminalIds(state.terminalTurnIds, event.turnId),
    abortRequestedTurnId: null,
    notice: failed ? null : "后端已确认本轮终止。",
    error: failed ? `模型 Turn 失败：${event.code}` : null,
  });
}

export function reduceThreadProjection(
  state: ThreadProjection,
  action: ThreadAction,
): ThreadProjection {
  switch (action.type) {
    case "snapshot_started":
      return Object.freeze({ ...state, snapshotLoading: true, error: null });
    case "snapshot_failed":
      return Object.freeze({
        ...state,
        snapshotLoading: false,
        error: action.message,
      });
    case "snapshot_received": {
      const activeTurnId = action.snapshot.activeTurn?.turnId ?? null;
      const committedAssistantTurnIds = new Set(
        action.snapshot.messages
          .filter((message) => message.role === "assistant")
          .map((message) => message.turnId),
      );
      const preserved = action.preserveTerminalProvisional
        ? state.provisional.filter((message) =>
            message.assistantStatus !== "running" &&
            !committedAssistantTurnIds.has(message.turnId)
          )
        : [];
      let snapshotTerminalTurnIds = state.terminalTurnIds;
      for (const turnId of committedAssistantTurnIds) {
        snapshotTerminalTurnIds = terminalIds(snapshotTerminalTurnIds, turnId);
      }
      if (activeTurnId !== null) {
        snapshotTerminalTurnIds = Object.freeze(
          snapshotTerminalTurnIds.filter((turnId) => turnId !== activeTurnId),
        );
      }
      return Object.freeze({
        ...state,
        committed: Object.freeze(action.snapshot.messages.map(committedMessage)),
        provisional: Object.freeze(preserved),
        activeTurnId,
        terminalTurnIds: snapshotTerminalTurnIds,
        snapshotLoading: false,
        lastSynchronizedAtMs: action.atMs,
        abortRequestedTurnId: activeTurnId === state.abortRequestedTurnId
          ? state.abortRequestedTurnId
          : null,
        error: null,
      });
    }
    case "stream_state":
      return Object.freeze({ ...state, streamState: action.value });
    case "submitting":
      return Object.freeze({ ...state, submitting: action.value });
    case "delivered":
      return Object.freeze({
        ...state,
        activeTurnId: action.turnId,
        notice: "消息已由后端接受；正在重新读取权威 Transcript。",
        error: null,
      });
    case "turn_event":
      return reduceTurnEvent(state, action.event, action.atMs);
    case "abort_requested": {
      if (
        state.activeTurnId !== action.turnId ||
        isTerminal(state, action.turnId)
      ) {
        return state;
      }
      return Object.freeze({
        ...state,
        abortRequestedTurnId: action.turnId,
        notice: "终止请求已提交；在 turn_aborted 到达前仍保持 RUNNING。",
      });
    }
    case "notice":
      return Object.freeze({ ...state, notice: action.message });
    case "error":
      return Object.freeze({ ...state, error: action.message });
  }
}

export function projectedMessages(state: ThreadProjection): readonly ViewMessage[] {
  return Object.freeze([...state.committed, ...state.provisional]);
}
