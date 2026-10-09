import { test } from "node:test";
import assert from "node:assert/strict";
import { McpHub, mcpToolName } from "./mcp.ts";
import { startTestMcpServer } from "./mcp-test-server.ts";

const allowLoopback = () => null; // TEST ONLY: the test server is on 127.0.0.1

test("tool names are prefixed and provider-safe", () => {
  assert.equal(mcpToolName("wiki", "search"), "wiki__search");
  assert.equal(mcpToolName("wiki", "get page/v2"), "wiki__get_page_v2");
  assert.equal(mcpToolName("x", "y".repeat(100)).length, 64);
});

test("list, allow-filter, call, and inject the Agent's header for the server's host only", async () => {
  const s = await startTestMcpServer();
  const hub = new McpHub({
    injections: (id) => (id === "a1" ? [{ host: "127.0.0.1", header: "Authorization", value: "Bearer secret-123" }] : []),
    log: () => {},
    forbidden: allowLoopback,
  });
  try {
    const cfg = { name: "demo", url: s.url, allow: ["echo", "whoami"] };
    const st = await hub.inspect("a1", cfg);
    assert.ok(st.ok, st.error ?? "");
    assert.deepEqual(st.tools.map((t) => [t.name, t.allowed]), [["demo__echo", true], ["demo__add", false], ["demo__whoami", true]]);
    const r = await hub.call("a1", cfg, "echo", { text: "héllo" });
    assert.deepEqual(r.content, [{ type: "text", text: "echo: héllo" }]);
    await assert.rejects(hub.call("a1", cfg, "add", { a: 1, b: 2 }), /not allowed/);
    const who = await hub.call("a1", cfg, "whoami", { path: "/etc/passwd" });
    assert.match(JSON.stringify(who.content), /auth=Bearer secret-123 path=\/etc\/passwd/);
    const other = await hub.call("a2", { name: "demo", url: s.url }, "whoami", { path: "x" });
    assert.match(JSON.stringify(other.content), /auth= path=x/, "another Agent's connection carries no credential");
  } finally {
    await hub.close();
    await s.close();
  }
});

test("loopback, metadata and the host's own addresses are refused by default; redirects are not followed", async () => {
  const s = await startTestMcpServer();
  const hub = new McpHub({ injections: () => [], log: () => {} });
  try {
    const st = await hub.inspect("a1", { name: "demo", url: s.url });
    assert.equal(st.ok, false);
    assert.match(st.error ?? "", /loopback|platform host/);
    const meta = await hub.inspect("a1", { name: "meta", url: "http://169.254.169.254/mcp" });
    assert.match(meta.error ?? "", /link-local/);
  } finally {
    await hub.close();
    await s.close();
  }
  const target = await startTestMcpServer();
  const mover = await startTestMcpServer({ redirectTo: target.url.replace("127.0.0.1", "localhost") });
  const hub2 = new McpHub({ injections: () => [], log: () => {}, forbidden: allowLoopback });
  try {
    const st = await hub2.inspect("a1", { name: "moved", url: mover.url });
    assert.equal(st.ok, false, "a redirect is not followed");
    assert.deepEqual(target.calls, []);
  } finally {
    await hub2.close();
    await mover.close();
    await target.close();
  }
});

test("an unreachable server is a state, not a throw", async () => {
  const hub = new McpHub({ injections: () => [], log: () => {}, forbidden: allowLoopback, timeoutMs: 3_000 });
  try {
    const st = await hub.inspect("a1", { name: "gone", url: "http://127.0.0.1:9/mcp" });
    assert.equal(st.ok, false);
    assert.ok(st.error);
  } finally {
    await hub.close();
  }
});
