import {
  AuiIf,
  ComposerPrimitive,
  ErrorPrimitive,
  MessagePrimitive,
  ThreadPrimitive,
  type MessageState,
  useAui,
  useAuiState,
} from "@assistant-ui/react";
import {
  type FormEvent,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { ApiError, RegistryMessageClient } from "./api-client.ts";
import { clearBootToken, consumeBootToken } from "./auth.ts";
import {
  type AgentOption,
  type ConversationalScenarioScope,
  type MessageSelector,
  type SessionOption,
  isUnicodeScalarText,
  validPlatformId,
} from "./contracts.ts";
import {
  AuthorityRuntimeProvider,
  type AuthorityThreadController,
  useAuthorityThread,
} from "./runtime-provider.tsx";
import {
  canSubmitWhitespaceComposerValue,
  isWhitespaceComposerValue,
} from "./composer-submit.ts";
import type { ThreadProjection } from "./thread-state.ts";
import { rememberScope, ScopeSelector, selectionUrl } from "./scope-selector.tsx";

function initialQueryId(name: string, prefix: "agt" | "cnv" | "ses"): string {
  const value = new URLSearchParams(window.location.search).get(name) ?? "";
  return validPlatformId(value, prefix) ? value : "";
}

function errorText(error: unknown): string {
  if (error instanceof ApiError) return `[${error.code}] ${error.message}`;
  return error instanceof Error ? error.message : "发生未知错误。";
}

function boundedScenarioText(value: string, maximumBytes: number): boolean {
  return value.length !== 0 &&
    isUnicodeScalarText(value) &&
    new TextEncoder().encode(value).byteLength <= maximumBytes;
}

function authority(message: MessageState): "COMMITTED" | "PROVISIONAL" {
  // Only an explicit backend Transcript projection earns the committed label.
  // assistant-ui may briefly create its own optimistic message while onNew runs.
  return message.metadata.custom.authority === "COMMITTED"
    ? "COMMITTED"
    : "PROVISIONAL";
}

function MessageCard({ message }: { readonly message: MessageState }): React.JSX.Element {
  const messageAuthority = authority(message);
  const incomplete = message.status?.type === "incomplete";
  return (
    <MessagePrimitive.Root
      className={`message message-${message.role} authority-${messageAuthority.toLowerCase()}`}
    >
      <div className="message-meta">
        <span>{message.role === "user" ? "你" : "Agent"}</span>
        <span className="authority-badge">
          {messageAuthority === "COMMITTED" ? "已提交" : "临时输出"}
        </span>
        {incomplete ? (
          <span className="message-state">
            {message.status?.reason === "cancelled" ? "已终止" : "未完成"}
          </span>
        ) : null}
      </div>
      <div className="message-content">
        <MessagePrimitive.Parts>
          {({ part }) => part.type === "text" ? (
            <p>{part.text === "" ? "正在等待模型输出…" : part.text}</p>
          ) : null}
        </MessagePrimitive.Parts>
      </div>
      <MessagePrimitive.Error>
        <ErrorPrimitive.Root className="message-error">
          <span>模型返回错误：</span> <ErrorPrimitive.Message />
        </ErrorPrimitive.Root>
      </MessagePrimitive.Error>
    </MessagePrimitive.Root>
  );
}

function connectionLabel(projection: ThreadProjection): string {
  if (projection.streamState === "live") return "事件流在线";
  if (projection.streamState === "reconnecting") return "正在重连并同步";
  if (projection.streamState === "connecting") return "正在连接";
  return "事件流已停止";
}

function AuthorityComposer({
  controller,
}: {
  readonly controller: AuthorityThreadController;
}): React.JSX.Element {
  const aui = useAui();
  const text = useAuiState((state) => state.composer.text);
  const threadRunning = useAuiState((state) => state.thread.isRunning);
  const whitespaceComposer = isWhitespaceComposerValue(text);
  const submissionDisabled =
    controller.projection.snapshotLoading ||
    controller.projection.submitting ||
    controller.projection.activeTurnId !== null ||
    controller.projection.streamState !== "live";

  const submitWhitespace = useCallback(() => {
    const currentText = aui.composer.getState().text;
    if (
      submissionDisabled ||
      !canSubmitWhitespaceComposerValue(currentText)
    ) return;

    // Match assistant-ui's normal send behavior: clear the composer before
    // dispatch, while sending the exact original bytes to the backend.
    aui.composer.setText("");
    void controller.submitText(currentText).catch(() => {
      // submitText already projects the user-facing error. Catch here because
      // this narrow path intentionally bypasses assistant-ui's trim-empty gate.
    });
  }, [aui, controller, submissionDisabled]);

  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key !== "Enter" ||
      event.shiftKey ||
      event.nativeEvent.isComposing ||
      !canSubmitWhitespaceComposerValue(event.currentTarget.value)
    ) return;
    event.preventDefault();
    submitWhitespace();
  }, [submitWhitespace]);

  return (
    <ComposerPrimitive.Root className="composer">
      <ComposerPrimitive.Input
        className="composer-input"
        placeholder="输入消息；Enter 发送，Shift+Enter 换行"
        aria-label="消息内容"
        submitMode="enter"
        rows={2}
        maxLength={8_192}
        addAttachmentOnPaste={false}
        onKeyDown={handleKeyDown}
      />
      <div className="composer-actions">
        <span>仅纯文本 · 最多 8192 UTF-8 字节</span>
        {threadRunning ? (
          <ComposerPrimitive.Cancel className="button button-danger">
            终止本轮
          </ComposerPrimitive.Cancel>
        ) : whitespaceComposer ? (
          <button
            className="button button-primary"
            type="button"
            disabled={
              submissionDisabled ||
              !canSubmitWhitespaceComposerValue(text)
            }
            onClick={submitWhitespace}
          >
            发送
          </button>
        ) : (
          <ComposerPrimitive.Send className="button button-primary">
            发送
          </ComposerPrimitive.Send>
        )}
      </div>
    </ComposerPrimitive.Root>
  );
}

function ThreadPanel({
  client,
  selector,
  onAuthenticationLost,
}: {
  readonly client: RegistryMessageClient;
  readonly selector: MessageSelector;
  readonly onAuthenticationLost: () => void;
}): React.JSX.Element {
  const controller = useAuthorityThread(client, selector, onAuthenticationLost);
  const { projection } = controller;
  const synchronizedAt = projection.lastSynchronizedAtMs === null
    ? "尚未读取"
    : new Intl.DateTimeFormat("zh-CN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).format(projection.lastSynchronizedAtMs);

  return (
    <AuthorityRuntimeProvider runtime={controller.runtime}>
      <section className="thread-panel" aria-label="Session 对话">
        <header className="thread-header">
          <div>
            <p className="eyebrow">当前 Session</p>
            <h2>{selector.sessionId}</h2>
          </div>
          <div className="thread-status">
            <span className={`connection connection-${projection.streamState}`}>
              {connectionLabel(projection)}
            </span>
            <button
              className="button button-quiet"
              type="button"
              disabled={projection.snapshotLoading}
              onClick={() => void controller.refetch()}
            >
              刷新权威记录
            </button>
          </div>
        </header>

        <div className="authority-note">
          <span><strong>已提交</strong>来自 durable Transcript</span>
          <span><strong>临时输出</strong>仅来自当前 SSE，重连时会丢弃并重新同步</span>
          <span>最近同步：{synchronizedAt}</span>
        </div>

        {projection.error !== null ? (
          <div className="notice notice-error" role="alert">{projection.error}</div>
        ) : null}
        {projection.notice !== null ? (
          <div className="notice notice-info" role="status">{projection.notice}</div>
        ) : null}

        <ThreadPrimitive.Root className="thread-root">
          <ThreadPrimitive.Viewport className="thread-viewport">
            <AuiIf condition={(state) => state.thread.isEmpty}>
              <div className="thread-empty">
                <span className="empty-orbit" aria-hidden="true" />
                <h3>这段对话还没有 committed 消息</h3>
                <p>发送一条纯文本消息，后端会先创建一次性 intent，再消费它启动 Turn。</p>
              </div>
            </AuiIf>
            <ThreadPrimitive.Messages>
              {({ message }) => <MessageCard message={message} />}
            </ThreadPrimitive.Messages>
            <ThreadPrimitive.ViewportFooter className="thread-footer">
              <ThreadPrimitive.ScrollToBottom className="scroll-button">
                回到底部
              </ThreadPrimitive.ScrollToBottom>
              <AuthorityComposer controller={controller} />
            </ThreadPrimitive.ViewportFooter>
          </ThreadPrimitive.Viewport>
        </ThreadPrimitive.Root>
      </section>
    </AuthorityRuntimeProvider>
  );
}

function MissingToken(): React.JSX.Element {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="eyebrow">开发预览身份</p>
        <h1>缺少启动令牌</h1>
        <p>
          请使用后端启动日志中的完整地址打开本页，地址应以
          <code>#token=…</code> 结尾。令牌会立刻从地址栏移除，只保留在当前标签页。
        </p>
      </section>
    </main>
  );
}

export function App(): React.JSX.Element {
  const [token, setToken] = useState<string | null>(consumeBootToken);
  const [agents, setAgents] = useState<readonly AgentOption[]>([]);
  const [agentCursor, setAgentCursor] = useState<string | null>(null);
  const [agentId, setAgentId] = useState(() => initialQueryId("agentId", "agt"));
  const [conversationId, setConversationId] = useState(
    () => initialQueryId("conversationId", "cnv"),
  );
  const [sessions, setSessions] = useState<readonly SessionOption[]>([]);
  const [sessionCursor, setSessionCursor] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState(() => initialQueryId("sessionId", "ses"));
  const [knownScopes, setKnownScopes] = useState<readonly ConversationalScenarioScope[]>([]);
  const sessionRequest = useRef(0);
  const [agentsLoading, setAgentsLoading] = useState(false);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [scenarioLoading, setScenarioLoading] = useState(false);
  const [scenarioName, setScenarioName] = useState("可对话测试 Agent");
  const [scenarioTitle, setScenarioTitle] = useState("第一段测试对话");
  const [selectionError, setSelectionError] = useState<string | null>(null);
  const client = useMemo(
    () => token === null ? null : new RegistryMessageClient(token),
    [token],
  );

  const authenticationLost = useCallback(() => {
    sessionRequest.current += 1;
    setSessionsLoading(false);
    clearBootToken();
    setToken(null);
  }, []);

  const clearSessionSelection = (): void => {
    sessionRequest.current += 1;
    setSessions([]);
    setSessionCursor(null);
    setSessionId("");
    setSessionsLoading(false);
    setSelectionError(null);
  };

  const loadAgents = useCallback(async (append: boolean): Promise<void> => {
    if (client === null) return;
    setAgentsLoading(true);
    setSelectionError(null);
    try {
      const page = await client.listAgents(append ? agentCursor : null);
      setAgents((current) => append ? [...current, ...page.items] : page.items);
      setAgentCursor(page.nextCursor);
      if (!append && agentId === "" && page.items[0] !== undefined) {
        setAgentId(page.items[0].agentId);
      }
    } catch (error) {
      setSelectionError(errorText(error));
      if (error instanceof ApiError && error.status === 401) authenticationLost();
    } finally {
      setAgentsLoading(false);
    }
  }, [agentCursor, agentId, authenticationLost, client]);

  useEffect(() => {
    void loadAgents(false);
    // The initial read intentionally runs only when the authenticated client changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client]);

  const loadSessions = useCallback(async (append: boolean): Promise<void> => {
    if (client === null) return;
    if (!validPlatformId(agentId, "agt") || !validPlatformId(conversationId, "cnv")) {
      setSelectionError("请先选择规范的 Agent ID，并输入规范的 Conversation ID。");
      return;
    }
    const request = ++sessionRequest.current;
    setSessionsLoading(true);
    setSelectionError(null);
    try {
      const page = await client.listSessions(
        conversationId,
        agentId,
        append ? sessionCursor : null,
      );
      if (request !== sessionRequest.current) return;
      setSessions((current) => append ? [...current, ...page.items] : page.items);
      setSessionCursor(page.nextCursor);
      const firstSessionId = page.items[0]?.sessionId;
      if (!append && firstSessionId !== undefined) {
        setSessionId((current) => current === "" ? firstSessionId : current);
      }
    } catch (error) {
      if (request !== sessionRequest.current) return;
      setSelectionError(errorText(error));
      if (error instanceof ApiError && error.status === 401) authenticationLost();
    } finally {
      if (request === sessionRequest.current) setSessionsLoading(false);
    }
  }, [agentId, authenticationLost, client, conversationId, sessionCursor]);

  const selectSessions = (event: FormEvent): void => {
    event.preventDefault();
    setSessions([]);
    setSessionCursor(null);
    void loadSessions(false);
  };

  const createScenario = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    if (client === null) return;
    if (
      !boundedScenarioText(scenarioName, 256) ||
      !boundedScenarioText(scenarioTitle, 512)
    ) {
      setSelectionError("Agent 名称或 Session 标题为空、不是有效 Unicode，或超过后端 UTF-8 上限。");
      return;
    }
    setScenarioLoading(true);
    setSelectionError(null);
    try {
      const scope = await client.createConversationalScenario(scenarioName, scenarioTitle);
      clearSessionSelection();
      setAgents((current) => current.some((agent) => agent.agentId === scope.agentId)
        ? current
        : [...current, Object.freeze({
            agentId: scope.agentId,
            displayName: scenarioName,
            status: "ACTIVE" as const,
          })]);
      setAgentId(scope.agentId);
      setConversationId(scope.conversationId);
      setSessionId(scope.sessionId);
      setKnownScopes((current) => rememberScope(current, scope));
    } catch (error) {
      setSelectionError(errorText(error));
      if (error instanceof ApiError && error.status === 401) authenticationLost();
    } finally {
      setScenarioLoading(false);
    }
  };

  const selector = useMemo<MessageSelector | null>(() => {
    if (
      !validPlatformId(agentId, "agt") ||
      !validPlatformId(conversationId, "cnv") ||
      !validPlatformId(sessionId, "ses")
    ) return null;
    return Object.freeze({ agentId, conversationId, sessionId });
  }, [agentId, conversationId, sessionId]);

  useEffect(() => {
    if (selector !== null && client !== null) {
      window.history.replaceState(window.history.state, "", selectionUrl(window.location.href, selector));
    }
  }, [client, selector]);

  if (client === null) return <MissingToken />;

  return (
    <main className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">Agent Platform · current-v12 preview</p>
          <h1>对话测试台</h1>
          <p className="hero-copy">
            选择精确的 Agent、Conversation 与 Session，直接验证新的消息 intent、Turn、SSE 和
            durable Transcript 主干。
          </p>
        </div>
        <span className="preview-chip">DEV PREVIEW</span>
      </header>

      <section className="selector-card" aria-labelledby="selector-title">
        <div className="section-title">
          <div>
            <p className="eyebrow">范围选择器，不是写权限</p>
            <h2 id="selector-title">选择测试范围</h2>
          </div>
          <button
            className="button button-quiet"
            type="button"
            disabled={agentsLoading}
            onClick={() => void loadAgents(false)}
          >
            {agentsLoading ? "读取中…" : "刷新 Agent"}
          </button>
        </div>

        <form className="scenario-form" onSubmit={(event) => void createScenario(event)}>
          <div className="scenario-copy">
            <strong>第一次试用？创建一套可对话样例</strong>
            <span>
              这会依次执行 16 次 durable commit，创建 Agent、模型配置、Conversation、授权和
              Session，并自动进入聊天；失败不会整体回滚或自动重试。仅创建一个普通 Agent
              还不能发送消息。
            </span>
          </div>
          <label>
            <span>Agent 名称</span>
            <input
              value={scenarioName}
              onChange={(event) => setScenarioName(event.target.value)}
              maxLength={256}
            />
          </label>
          <label>
            <span>Session 标题</span>
            <input
              value={scenarioTitle}
              onChange={(event) => setScenarioTitle(event.target.value)}
              maxLength={512}
            />
          </label>
          <button className="button button-primary" type="submit" disabled={scenarioLoading}>
            {scenarioLoading ? "正在创建…" : "创建并开始测试"}
          </button>
        </form>

        <form className="selector-grid" onSubmit={selectSessions}>
          <label>
            <span>Agent</span>
            <select
              value={agentId}
              onChange={(event) => {
                clearSessionSelection();
                setAgentId(event.target.value);
                setConversationId("");
              }}
            >
              <option value="">请选择 Agent</option>
              {agentId !== "" && !agents.some((agent) => agent.agentId === agentId) ? (
                <option value={agentId}>{agentId}</option>
              ) : null}
              {agents.map((agent) => (
                <option key={agent.agentId} value={agent.agentId}>
                  {agent.displayName} · {agent.agentId}
                </option>
              ))}
            </select>
          </label>

          <ScopeSelector
            agentId={agentId}
            conversationId={conversationId}
            sessionId={sessionId}
            knownScopes={knownScopes}
            sessions={sessions}
            onConversationChange={(value) => {
              clearSessionSelection();
              setConversationId(value);
            }}
            onSessionChange={setSessionId}
          />

          <button className="button button-secondary selector-submit" type="submit">
            {sessionsLoading ? "读取 Session…" : "读取 Session"}
          </button>
        </form>

        <div className="selector-footer">
          <span>已读取 {agents.length} 个 Agent · {sessions.length} 个 Session</span>
          {agentCursor !== null ? (
            <button className="text-button" type="button" onClick={() => void loadAgents(true)}>
              加载更多 Agent
            </button>
          ) : null}
          {sessionCursor !== null ? (
            <button className="text-button" type="button" onClick={() => void loadSessions(true)}>
              加载更多 Session
            </button>
          ) : null}
        </div>
        {selectionError !== null ? (
          <div className="notice notice-error" role="alert">{selectionError}</div>
        ) : null}
      </section>

      {selector === null ? (
        <section className="waiting-card">
          <p>完成三个规范 ID 后，对话区会连接该 Session 的权威 Transcript 与 SSE。</p>
        </section>
      ) : (
        <ThreadPanel
          key={`${selector.conversationId}:${selector.agentId}:${selector.sessionId}`}
          client={client}
          selector={selector}
          onAuthenticationLost={authenticationLost}
        />
      )}
    </main>
  );
}
