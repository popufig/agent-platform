import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { Children, createElement, isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { rememberScope, ScopeSelector, selectionUrl } from "./scope-selector.tsx";

const SCOPE = {
  agentId: `agt_${"A".repeat(22)}`,
  conversationId: `cnv_${"C".repeat(22)}`,
  sessionId: `ses_${"S".repeat(22)}`,
};
const OTHER_AGENT = `agt_${"B".repeat(22)}`;
const OTHER_CONVERSATION = `cnv_${"D".repeat(22)}`;
const OTHER_SESSION = `ses_${"T".repeat(22)}`;
const DEFAULTS = {
  ...SCOPE,
  knownScopes: [],
  sessions: [],
  onConversationChange: () => {},
  onSessionChange: () => {},
};

test("reload with no remembered scopes keeps both exact IDs editable", () => {
  const html = renderToStaticMarkup(createElement(ScopeSelector, DEFAULTS));
  assert.equal((html.match(/<input /g) ?? []).length, 2);
  assert(!html.includes("<select"));
  assert(html.includes(`value="${SCOPE.conversationId}"`));
  assert(html.includes(`value="${SCOPE.sessionId}"`));
  assert(html.includes('list="conversation-options"'));
  assert(html.includes('list="session-options"'));
});

test("empty discovery never disables manual conversation or session entry", () => {
  const html = renderToStaticMarkup(createElement(ScopeSelector, {
    ...DEFAULTS, conversationId: "", sessionId: "",
  }));
  assert.equal((html.match(/<input /g) ?? []).length, 2);
  assert(!/disabled|readonly|required|<select/.test(html));
});

test("both input event handlers forward exact manual values only to their own callback", () => {
  const conversations: string[] = [];
  const sessions: string[] = [];
  type InputProps = {
    children?: ReactNode;
    onChange?: (event: { target: { value: string } }) => void;
  };
  const inputs: InputProps[] = [];
  const visit = (node: ReactNode): void => {
    Children.forEach(node, (child) => {
      if (!isValidElement<InputProps>(child)) return;
      if (child.type === "input") inputs.push(child.props);
      visit(child.props.children);
    });
  };
  visit(ScopeSelector({
    ...DEFAULTS,
    onConversationChange: (value) => conversations.push(value),
    onSessionChange: (value) => sessions.push(value),
  }));
  assert.equal(inputs.length, 2);
  assert.equal(typeof inputs[0]?.onChange, "function");
  assert.equal(typeof inputs[1]?.onChange, "function");
  inputs[0]!.onChange!({ target: { value: OTHER_CONVERSATION } });
  assert.deepEqual(conversations, [OTHER_CONVERSATION]);
  assert.deepEqual(sessions, []);
  inputs[1]!.onChange!({ target: { value: OTHER_SESSION } });
  inputs[1]!.onChange!({ target: { value: "" } });
  assert.deepEqual(conversations, [OTHER_CONVERSATION]);
  assert.deepEqual(sessions, [OTHER_SESSION, ""]);
});

test("conversation suggestions are Agent-scoped and deduplicated", () => {
  const html = renderToStaticMarkup(createElement(ScopeSelector, {
    ...DEFAULTS,
    knownScopes: [SCOPE, SCOPE, { ...SCOPE, agentId: OTHER_AGENT, conversationId: OTHER_CONVERSATION }],
  }));
  assert.equal((html.match(new RegExp(`<option value="${SCOPE.conversationId}"`, "g")) ?? []).length, 1);
  assert(!html.includes(OTHER_CONVERSATION));
});

test("remembered Session suggestions require both Agent and Conversation", () => {
  const html = renderToStaticMarkup(createElement(ScopeSelector, {
    ...DEFAULTS,
    knownScopes: [SCOPE, { ...SCOPE, conversationId: OTHER_CONVERSATION, sessionId: OTHER_SESSION }],
  }));
  assert(html.includes(`<option value="${SCOPE.sessionId}"`));
  assert(!html.includes(OTHER_SESSION));
});

test("server titles replace duplicate hints and remain escaped text", () => {
  const html = renderToStaticMarkup(createElement(ScopeSelector, {
    ...DEFAULTS,
    knownScopes: [SCOPE],
    sessions: [{ ...SCOPE, title: "<script>bad</script>", status: "ACTIVE", createdAtMs: 1 }],
  }));
  assert.equal((html.match(new RegExp(`<option value="${SCOPE.sessionId}"`, "g")) ?? []).length, 1);
  assert(html.includes("&lt;script&gt;bad&lt;/script&gt;"));
  assert(!html.includes("<script>"));
});

test("foreign Agent sessions never enter the current suggestions", () => {
  const html = renderToStaticMarkup(createElement(ScopeSelector, {
    ...DEFAULTS,
    sessions: [{ sessionId: OTHER_SESSION, agentId: OTHER_AGENT, title: null, status: "ACTIVE", createdAtMs: 1 }],
  }));
  assert(!html.includes(OTHER_SESSION));
});

test("same-Agent Conversations remain discoverable even before one is selected", () => {
  const html = renderToStaticMarkup(createElement(ScopeSelector, {
    ...DEFAULTS, conversationId: "", sessionId: "",
    knownScopes: [SCOPE, { ...SCOPE, conversationId: OTHER_CONVERSATION, sessionId: OTHER_SESSION }],
  }));
  assert(html.includes(`<option value="${SCOPE.conversationId}"`));
  assert(html.includes(`<option value="${OTHER_CONVERSATION}"`));
  assert(!html.includes(`<option value="${SCOPE.sessionId}"`));
  assert(!html.includes(`<option value="${OTHER_SESSION}"`));
});

test("scope hints deduplicate exact tuples and retain only the latest 64", () => {
  const first = rememberScope([], SCOPE);
  assert.equal(rememberScope(first, SCOPE), first);
  let scopes = first;
  for (let index = 0; index < 70; index += 1) {
    scopes = rememberScope(scopes, { ...SCOPE, sessionId: `ses_${String(index).padStart(22, "0")}` });
  }
  assert.equal(scopes.length, 64);
  assert.equal(scopes[0]?.sessionId, `ses_${"6".padStart(22, "0")}`);
  assert.equal(scopes.at(-1)?.sessionId, `ses_${"69".padStart(22, "0")}`);
});

test("current selection round-trips through the existing URL query without changing other fields", () => {
  const url = new URL(selectionUrl("https://preview.example.test/view?theme=dark&sessionId=old#section", SCOPE));
  assert.equal(url.origin, "https://preview.example.test");
  assert.equal(url.pathname, "/view");
  assert.equal(url.searchParams.get("theme"), "dark");
  assert.equal(url.hash, "#section");
  for (const [name, value] of Object.entries(SCOPE)) {
    assert.deepEqual(url.searchParams.getAll(name), [value]);
  }
});

// These are source-contract checks, not mounted-browser race tests.
test("App source contract clears selection and pagination at both parent changes", () => {
  const source = readFileSync(new URL("./app.tsx", import.meta.url), "utf8");
  const clear = source.slice(source.indexOf("const clearSessionSelection"), source.indexOf("const loadAgents"));
  for (const expected of [
    "sessionRequest.current += 1", "setSessions([])", "setSessionCursor(null)",
    'setSessionId("")', "setSessionsLoading(false)",
  ]) assert(clear.includes(expected), expected);
  assert.match(source, /clearSessionSelection\(\);\s+setAgentId\(event\.target\.value\);\s+setConversationId\(""\)/);
  assert.match(source, /onConversationChange=\{\(value\) => \{\s+clearSessionSelection\(\);\s+setConversationId\(value\)/);
  assert.match(source, /await client\.createConversationalScenario\([^;]+;\s+clearSessionSelection\(\)/);
  assert.match(source, /const authenticationLost = useCallback\(\(\) => \{\s+sessionRequest\.current \+= 1;\s+setSessionsLoading\(false\)/);
});

test("App source contract fences stale reads and preserves a manually chosen Session", () => {
  const source = readFileSync(new URL("./app.tsx", import.meta.url), "utf8");
  const load = source.slice(source.indexOf("const loadSessions"), source.indexOf("const selectSessions"));
  assert(load.includes("const request = ++sessionRequest.current"));
  assert.equal((load.match(/if \(request !== sessionRequest.current\) return;/g) ?? []).length, 2);
  assert(load.includes("if (request === sessionRequest.current) setSessionsLoading(false)"));
  assert(load.includes('setSessionId((current) => current === "" ? firstSessionId : current)'));
});
