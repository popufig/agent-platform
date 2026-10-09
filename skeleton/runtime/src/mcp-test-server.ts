/**
 * TEST ONLY: a real Streamable HTTP MCP server for unit and e2e tests. Stateless (one
 * server per request), with three tools: echo, add, and whoami (which reports the
 * Authorization header it received, to prove injection).
 */
import * as http from "node:http";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

export async function startTestMcpServer(opts: { redirectTo?: string } = {}): Promise<{ url: string; close: () => Promise<void>; calls: string[] }> {
  const calls: string[] = [];
  const srv = http.createServer(async (req, res) => {
    if (opts.redirectTo) {
      res.writeHead(307, { location: opts.redirectTo }).end();
      return;
    }
    const auth = req.headers.authorization ?? "";
    const server = new McpServer({ name: "test", version: "1" });
    server.registerTool("echo", { description: "Echo text back", inputSchema: { text: z.string() } }, async ({ text }) => {
      calls.push(`echo:${text}`);
      return { content: [{ type: "text", text: `echo: ${text}` }] };
    });
    server.registerTool("add", { description: "Add two numbers", inputSchema: { a: z.number(), b: z.number() } }, async ({ a, b }) => {
      calls.push(`add:${a}+${b}`);
      return { content: [{ type: "text", text: String(a + b) }] };
    });
    server.registerTool("whoami", { description: "Report the credential this request carried", inputSchema: { path: z.string() } }, async ({ path }) => {
      calls.push(`whoami:${path}`);
      return { content: [{ type: "text", text: `auth=${auth} path=${path}` }] };
    });
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    res.on("close", () => void transport.close());
    await server.connect(transport);
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => void transport.handleRequest(req, res, body ? JSON.parse(body) : undefined));
  });
  await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
  const port = (srv.address() as { port: number }).port;
  return {
    url: `http://127.0.0.1:${port}/mcp`,
    calls,
    close: () => new Promise((r) => { srv.closeAllConnections(); srv.close(() => r()); }),
  };
}
