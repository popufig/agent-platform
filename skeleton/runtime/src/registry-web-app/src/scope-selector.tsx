import type {
  ConversationalScenarioScope,
  MessageSelector,
  SessionOption,
} from "./contracts.ts";

/** Only the last 64 page-created scopes are offered as hints. */
export function rememberScope(
  current: readonly ConversationalScenarioScope[],
  scope: ConversationalScenarioScope,
): readonly ConversationalScenarioScope[] {
  if (current.some((item) => item.agentId === scope.agentId &&
    item.conversationId === scope.conversationId && item.sessionId === scope.sessionId)) return current;
  return [...current.slice(-63), scope];
}

/** Existing URL selectors stay untrusted; this only makes the current selection reloadable. */
export function selectionUrl(href: string, selector: MessageSelector): string {
  const url = new URL(href);
  url.searchParams.set("agentId", selector.agentId);
  url.searchParams.set("conversationId", selector.conversationId);
  url.searchParams.set("sessionId", selector.sessionId);
  return url.href;
}

interface ScopeSelectorProps {
  readonly agentId: string;
  readonly conversationId: string;
  readonly sessionId: string;
  readonly knownScopes: readonly ConversationalScenarioScope[];
  readonly sessions: readonly SessionOption[];
  readonly onConversationChange: (value: string) => void;
  readonly onSessionChange: (value: string) => void;
}

/** Suggestions are page-local conveniences, never authorization or durable discovery. */
export function ScopeSelector(props: ScopeSelectorProps): React.JSX.Element {
  const conversations = new Set<string>();
  const sessions = new Map<string, string | null>();
  for (const scope of props.knownScopes) {
    if (scope.agentId !== props.agentId) continue;
    conversations.add(scope.conversationId);
    if (scope.conversationId === props.conversationId) {
      sessions.set(scope.sessionId, null);
    }
  }
  for (const session of props.sessions) {
    if (session.agentId === props.agentId) {
      sessions.set(session.sessionId, session.title);
    }
  }

  return (
    <>
      <label>
        <span>Conversation ID</span>
        <input
          value={props.conversationId}
          onChange={(event) => props.onConversationChange(event.target.value)}
          placeholder="cnv_…"
          list="conversation-options"
          spellCheck={false}
          autoComplete="off"
        />
        <datalist id="conversation-options">
          {[...conversations].map((id) => <option key={id} value={id} />)}
        </datalist>
      </label>
      <label>
        <span>Session ID</span>
        <input
          value={props.sessionId}
          onChange={(event) => props.onSessionChange(event.target.value)}
          placeholder="ses_…"
          list="session-options"
          spellCheck={false}
          autoComplete="off"
        />
        <datalist id="session-options">
          {[...sessions].map(([id, title]) => (
            <option key={id} value={id}>{title}</option>
          ))}
        </datalist>
      </label>
    </>
  );
}
