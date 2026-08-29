import {
  AssistantRuntimeProvider,
  useExternalStoreRuntime,
  type AppendMessage,
  type AssistantRuntime,
  type ExternalStoreAdapter,
  type ThreadMessageLike,
} from "@assistant-ui/react";
import {
  type Dispatch,
  type PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from "react";

import { ApiError, RegistryMessageClient } from "./api-client.ts";
import {
  type MessageSelector,
  type TurnEvent,
  validMessageText,
} from "./contracts.ts";
import { abortableDelay } from "./abortable-delay.ts";
import {
  INITIAL_THREAD_PROJECTION,
  type ThreadAction,
  type ThreadProjection,
  type ViewMessage,
  projectedMessages,
  reduceThreadProjection,
} from "./thread-state.ts";

export interface AuthorityThreadController {
  readonly runtime: AssistantRuntime;
  readonly projection: ThreadProjection;
  readonly refetch: () => Promise<void>;
  readonly submitText: (text: string) => Promise<void>;
}

export interface AuthorityRuntimeProviderProps extends PropsWithChildren {
  readonly runtime: AssistantRuntime;
}

function errorText(error: unknown): string {
  if (error instanceof ApiError) return `[${error.code}] ${error.message}`;
  if (error instanceof Error) return error.message;
  return "发生未知错误。";
}

function appendMessageText(message: AppendMessage): string {
  if (
    message.role !== "user" ||
    message.sourceId !== null ||
    message.steer === true ||
    message.content.length !== 1
  ) {
    throw new ApiError(
      "INVALID_INPUT",
      "仅支持一条新的纯文本用户消息；编辑、分支和 steering 均未启用。",
      null,
    );
  }
  const part = message.content[0];
  if (part?.type !== "text" || !validMessageText(part.text)) {
    throw new ApiError(
      "INVALID_INPUT",
      "消息必须是 1–8192 UTF-8 字节的有效非空纯文本。",
      null,
    );
  }
  if (message.attachments !== undefined && message.attachments.length !== 0) {
    throw new ApiError("INVALID_INPUT", "当前消息后端不接受附件。", null);
  }
  return part.text;
}

function requireValidMessageText(text: string): string {
  if (!validMessageText(text)) {
    throw new ApiError(
      "INVALID_INPUT",
      "消息必须是 1–8192 UTF-8 字节的有效非空纯文本。",
      null,
    );
  }
  return text;
}

function convertMessage(message: ViewMessage): ThreadMessageLike {
  const custom = {
    authority: message.authority,
    turnId: message.turnId,
    errorCode: message.errorCode,
  };
  if (message.role === "user") {
    return {
      id: message.id,
      role: "user",
      content: [{ type: "text", text: message.text }],
      createdAt: new Date(message.createdAtMs),
      attachments: [],
      metadata: { custom },
    };
  }

  const status = (() => {
    switch (message.assistantStatus) {
      case "running":
        return { type: "running" } as const;
      case "aborted":
        return { type: "incomplete", reason: "cancelled" } as const;
      case "failed":
        return {
          type: "incomplete",
          reason: "error",
          error: { code: message.errorCode ?? "TURN_FAILED" },
        } as const;
      case "complete":
      case null:
        return { type: "complete", reason: "stop" } as const;
    }
  })();
  return {
    id: message.id,
    role: "assistant",
    content: [{ type: "text", text: message.text }],
    createdAt: new Date(message.createdAtMs),
    status,
    metadata: { custom },
  };
}

async function handleTurnEvent(
  event: TurnEvent,
  dispatch: Dispatch<ThreadAction>,
  loadSnapshot: (preserveTerminalProvisional: boolean) => Promise<void>,
): Promise<void> {
  if (event.type === "ready") {
    await loadSnapshot(false);
    dispatch({ type: "stream_state", value: "live" });
    return;
  }
  dispatch({ type: "turn_event", event, atMs: Date.now() });
  if (event.type === "turn_committed") await loadSnapshot(false);
  else if (event.type === "turn_failed" || event.type === "turn_aborted") {
    await loadSnapshot(true);
  }
}

export function useAuthorityThread(
  client: RegistryMessageClient,
  selector: MessageSelector,
  onAuthenticationLost: () => void,
): AuthorityThreadController {
  const [projection, dispatch] = useReducer(
    reduceThreadProjection,
    INITIAL_THREAD_PROJECTION,
  );
  const snapshotRequest = useRef(0);
  const projectionRef = useRef(projection);
  projectionRef.current = projection;

  const reportError = useCallback((error: unknown) => {
    if (
      error instanceof ApiError &&
      (error.code === "UNAUTHENTICATED" || error.code === "IDENTITY_EXPIRED")
    ) {
      onAuthenticationLost();
    }
    dispatch({ type: "error", message: errorText(error) });
  }, [onAuthenticationLost]);

  const loadSnapshot = useCallback(async (
    preserveTerminalProvisional: boolean,
  ): Promise<void> => {
    const requestId = ++snapshotRequest.current;
    dispatch({ type: "snapshot_started" });
    try {
      const snapshot = await client.transcript(selector);
      if (requestId !== snapshotRequest.current) return;
      dispatch({
        type: "snapshot_received",
        snapshot,
        atMs: Date.now(),
        preserveTerminalProvisional,
      });
    } catch (error) {
      if (requestId === snapshotRequest.current) {
        if (
          error instanceof ApiError &&
          (error.code === "UNAUTHENTICATED" || error.code === "IDENTITY_EXPIRED")
        ) {
          onAuthenticationLost();
        }
        dispatch({ type: "snapshot_failed", message: errorText(error) });
      }
      throw error;
    }
  }, [client, onAuthenticationLost, selector]);

  useEffect(() => {
    const controller = new AbortController();
    let reconnectCount = 0;

    const run = async (): Promise<void> => {
      while (!controller.signal.aborted) {
        dispatch({
          type: "stream_state",
          value: reconnectCount === 0 ? "connecting" : "reconnecting",
        });
        try {
          await client.consumeEvents(
            selector,
            (event) => handleTurnEvent(event, dispatch, loadSnapshot),
            controller.signal,
          );
        } catch (error) {
          if (controller.signal.aborted) break;
          reportError(error);
        }
        reconnectCount += 1;
        const delay = Math.min(1_000 * 2 ** Math.min(reconnectCount - 1, 4), 15_000);
        try {
          await abortableDelay(delay, controller.signal);
        } catch {
          break;
        }
      }
      dispatch({ type: "stream_state", value: "stopped" });
    };

    void run();
    return () => {
      controller.abort(new DOMException("Selector changed", "AbortError"));
      snapshotRequest.current += 1;
    };
  }, [client, loadSnapshot, reportError, selector]);

  const submitText = useCallback(async (candidate: string): Promise<void> => {
    const text = requireValidMessageText(candidate);
    dispatch({ type: "submitting", value: true });
    let deliveryMayHaveRun = false;
    try {
      const prepared = await client.prepareMessage(selector, text);
      deliveryMayHaveRun = true;
      const delivered = await client.deliverMessage(selector, prepared.deliveryHandle);
      dispatch({ type: "delivered", turnId: delivered.turnId });
      await loadSnapshot(false);
    } catch (error) {
      if (deliveryMayHaveRun) {
        try {
          await loadSnapshot(false);
        } catch {
          // The original mutation error remains the primary user-facing outcome.
        }
      }
      reportError(error);
      throw error;
    } finally {
      dispatch({ type: "submitting", value: false });
    }
  }, [client, loadSnapshot, reportError, selector]);

  const onNew = useCallback(
    (message: AppendMessage): Promise<void> => submitText(appendMessageText(message)),
    [submitText],
  );

  const onCancel = useCallback(async (): Promise<void> => {
    const turnId = projectionRef.current.activeTurnId;
    if (turnId === null) return;
    try {
      const result = await client.abortTurn(selector, turnId);
      if (result.turnId !== turnId) {
        throw new ApiError("INVALID_RESPONSE", "Abort receipt names a different Turn", null);
      }
      dispatch({ type: "abort_requested", turnId });
    } catch (error) {
      reportError(error);
      throw error;
    }
  }, [client, reportError, selector]);

  const refetch = useCallback(() => loadSnapshot(false), [loadSnapshot]);
  const messages = useMemo(() => projectedMessages(projection), [projection]);
  const adapter = useMemo<ExternalStoreAdapter<ViewMessage>>(() => ({
    messages,
    convertMessage,
    isRunning: projection.activeTurnId !== null,
    isLoading: projection.snapshotLoading,
    isDisabled: false,
    isSendDisabled:
      projection.snapshotLoading ||
      projection.submitting ||
      projection.activeTurnId !== null ||
      projection.streamState !== "live",
    onNew,
    onCancel,
    onRefetchThread: refetch,
  }), [messages, onCancel, onNew, projection, refetch]);
  const runtime = useExternalStoreRuntime(adapter);

  return { runtime, projection, refetch, submitText };
}

export function AuthorityRuntimeProvider({
  runtime,
  children,
}: AuthorityRuntimeProviderProps): React.JSX.Element {
  return (
    <AssistantRuntimeProvider runtime={runtime}>
      {children}
    </AssistantRuntimeProvider>
  );
}
