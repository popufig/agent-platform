import assert from "node:assert/strict";
import * as http from "node:http";
import type { AddressInfo, Socket } from "node:net";
import test from "node:test";

import { createDeploymentModelProfile } from "./deployment-model-profile.ts";
import {
  MAX_CRS_ERROR_RESPONSE_BYTES,
  MAX_CRS_RESPONSE_BYTES,
  MAX_CRS_SSE_EVENT_BYTES,
  MAX_CRS_SSE_EVENTS,
} from "./registry-web-bounded-responses-provider.ts";
import {
  createRegistryWebModelRunner,
  RegistryWebModelRunnerError,
  type RegistryWebModelRunInput,
} from "./registry-web-model-runner.ts";

const TEST_API_KEY = "crs-test-key";
const MODEL_TIMEOUT_MS = 5 * 60 * 1_000;
const MAX_MODEL_OUTPUT_BYTES = 256 * 1_024;
const MAX_MODEL_TEXT_DELTA_BYTES = 64 * 1_024;
const TEXT_ENCODER = new TextEncoder();

type CapturedRequest = Readonly<{
  method: string | undefined;
  url: string | undefined;
  headers: http.IncomingHttpHeaders;
  body: Record<string, unknown>;
}>;

type FakeResponsesServer = Readonly<{
  baseUrl: string;
  requests: CapturedRequest[];
  handlerErrors: unknown[];
  close(): Promise<void>;
}>;

type Deferred = Readonly<{
  promise: Promise<void>;
  resolve(): void;
}>;

function deferred(): Deferred {
  let resolve!: () => void;
  const promise = new Promise<void>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

async function readJsonBody(request: http.IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  const parsed: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  assert.ok(parsed !== null && typeof parsed === "object" && !Array.isArray(parsed));
  return parsed as Record<string, unknown>;
}

async function startFakeResponsesServer(
  handler: (
    request: CapturedRequest,
    response: http.ServerResponse,
  ) => void | Promise<void>,
): Promise<FakeResponsesServer> {
  const requests: CapturedRequest[] = [];
  const handlerErrors: unknown[] = [];
  const sockets = new Set<Socket>();
  const server = http.createServer((incoming, response) => {
    void (async () => {
      const request = Object.freeze({
        method: incoming.method,
        url: incoming.url,
        headers: incoming.headers,
        body: await readJsonBody(incoming),
      });
      requests.push(request);
      await handler(request, response);
    })().catch((cause: unknown) => {
      handlerErrors.push(cause);
      if (!response.headersSent) response.writeHead(500, { "content-type": "text/plain" });
      if (!response.destroyed) response.end("fake CRS handler failed");
    });
  });
  server.on("connection", (socket) => {
    sockets.add(socket);
    socket.once("close", () => sockets.delete(socket));
  });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      server.removeListener("error", reject);
      resolve();
    });
  });
  const address = server.address() as AddressInfo;
  return Object.freeze({
    baseUrl: `http://127.0.0.1:${address.port}/v1`,
    requests,
    handlerErrors,
    async close(): Promise<void> {
      for (const socket of sockets) socket.destroy();
      await new Promise<void>((resolve, reject) => {
        server.close((error) => error === undefined ? resolve() : reject(error));
      });
    },
  });
}

function writeEvent(response: http.ServerResponse, event: Record<string, unknown>): void {
  response.write(`event: ${String(event.type)}\ndata: ${JSON.stringify(event)}\n\n`);
}

function messageItem(text: string, status: "in_progress" | "completed"): Record<string, unknown> {
  return {
    id: "msg_test",
    type: "message",
    status,
    role: "assistant",
    content: status === "completed"
      ? [{ type: "output_text", text, annotations: [] }]
      : [],
  };
}

function sendCompletedResponse(
  response: http.ServerResponse,
  text: string,
  deltas: readonly string[],
): void {
  response.writeHead(200, {
    "content-type": "text/event-stream",
    "cache-control": "no-cache",
    connection: "close",
  });
  writeEvent(response, {
    type: "response.output_item.added",
    output_index: 0,
    item: messageItem("", "in_progress"),
  });
  for (const delta of deltas) {
    writeEvent(response, {
      type: "response.output_text.delta",
      output_index: 0,
      content_index: 0,
      item_id: "msg_test",
      delta,
      logprobs: [],
    });
  }
  const item = messageItem(text, "completed");
  writeEvent(response, {
    type: "response.output_item.done",
    output_index: 0,
    item,
  });
  writeEvent(response, {
    type: "response.completed",
    response: {
      id: "resp_test",
      object: "response",
      created_at: 1,
      status: "completed",
      output: [item],
      usage: {
        input_tokens: 7,
        input_tokens_details: { cached_tokens: 2, cache_write_tokens: 1 },
        output_tokens: 4,
        output_tokens_details: { reasoning_tokens: 0 },
        total_tokens: 11,
      },
    },
  });
  response.end("data: [DONE]\n\n");
}

function sendProviderFailure(response: http.ServerResponse): void {
  response.writeHead(503, {
    "content-type": "application/json",
    // A relay controls this value. The runner must not wait for it.
    "retry-after-ms": "999999999",
  });
  response.end(JSON.stringify({ error: { message: "relay unavailable", type: "server_error" } }));
}

function sendUnexpectedToolResponse(response: http.ServerResponse): void {
  response.writeHead(200, {
    "content-type": "text/event-stream",
    "cache-control": "no-cache",
    connection: "close",
  });
  const item = {
    id: "fc_test",
    type: "function_call",
    call_id: "call_test",
    name: "unexpected_tool",
    arguments: "{}",
    status: "completed",
  };
  writeEvent(response, { type: "response.output_item.added", output_index: 0, item });
  writeEvent(response, { type: "response.output_item.done", output_index: 0, item });
  writeEvent(response, {
    type: "response.incomplete",
    response: {
      id: "resp_tool_test",
      object: "response",
      created_at: 1,
      status: "incomplete",
      incomplete_details: { reason: "max_output_tokens" },
      output: [item],
    },
  });
  response.end("data: [DONE]\n\n");
}

function createRunner(baseUrl: string) {
  return createRegistryWebModelRunner(createDeploymentModelProfile({
    profileId: "crs-test-profile",
    baseUrl,
    modelId: "test-model",
    effort: "low",
  }));
}

function runInput(
  signal: AbortSignal,
  onTextDelta: (delta: string) => void = () => undefined,
): RegistryWebModelRunInput {
  return {
    sessionId: "ses_crs_test_0001",
    systemPrompt: "Answer only from the supplied conversation.",
    history: [
      { role: "user", text: "first question", createdAtMs: 1 },
      { role: "assistant", text: "first answer", createdAtMs: 2 },
      { role: "user", text: "second question", createdAtMs: 3 },
    ],
    signal,
    onTextDelta,
  };
}

async function withTestApiKey<T>(operation: () => Promise<T>): Promise<T> {
  const previous = process.env.CRS_API_KEY;
  process.env.CRS_API_KEY = TEST_API_KEY;
  try {
    return await operation();
  } finally {
    if (previous === undefined) delete process.env.CRS_API_KEY;
    else process.env.CRS_API_KEY = previous;
  }
}

async function expectRunnerError(
  operation: Promise<unknown>,
  code: RegistryWebModelRunnerError["code"],
): Promise<void> {
  await assert.rejects(operation, (error: unknown) => {
    assert.ok(error instanceof RegistryWebModelRunnerError);
    assert.equal(error.code, code);
    return true;
  });
}

test("real CRS runner sends a model-only Responses request and streams text", async () => {
  const server = await startFakeResponsesServer((_request, response) => {
    sendCompletedResponse(response, "Hello, Boss", ["Hello", ", Boss"]);
  });
  try {
    await withTestApiKey(async () => {
      const deltas: string[] = [];
      const runner = createRunner(server.baseUrl);
      const result = await runner.run(runInput(new AbortController().signal, (delta) => deltas.push(delta)));

      assert.equal(result.text, "Hello, Boss");
      assert.equal(result.stopReason, "stop");
      assert.equal(result.provider, "crs");
      assert.equal(result.modelId, "test-model");
      assert.deepEqual(result.usage, {
        input: 4,
        output: 4,
        cacheRead: 2,
        cacheWrite: 1,
        totalTokens: 11,
      });
      assert.deepEqual(deltas, ["Hello", ", Boss"]);
      assert.equal(server.requests.length, 1);
      const request = server.requests[0]!;
      assert.equal(request.method, "POST");
      assert.equal(request.url, "/v1/responses");
      assert.equal(request.headers.authorization, `Bearer ${TEST_API_KEY}`);
      assert.equal(request.headers["x-stainless-timeout"], String(MODEL_TIMEOUT_MS / 1_000));
      assert.equal(request.headers["x-client-request-id"], "ses_crs_test_0001");
      assert.equal(request.headers.session_id, "ses_crs_test_0001");
      assert.equal(request.body.model, "test-model");
      assert.equal(request.body.stream, true);
      assert.equal(request.body.store, false);
      assert.equal(Object.hasOwn(request.body, "tools"), false);
      assert.equal(Object.hasOwn(request.body, "tool_choice"), false);
      assert.equal(Object.hasOwn(request.body, "skills"), false);
      const serialized = JSON.stringify(request.body);
      assert.match(serialized, /Answer only from the supplied conversation/);
      assert.match(serialized, /first answer/);
      assert.doesNotMatch(serialized, /"type":"function"/);
    });
    assert.deepEqual(server.handlerErrors, []);
  } finally {
    await server.close();
  }
});

test("real CRS runner rejects an unexpected provider tool call", async () => {
  const server = await startFakeResponsesServer((_request, response) => sendUnexpectedToolResponse(response));
  try {
    await withTestApiKey(async () => {
      await expectRunnerError(
        createRunner(server.baseUrl).run(runInput(new AbortController().signal)),
        "PROVIDER_FAILED",
      );
      assert.equal(server.requests.length, 1);
    });
    assert.deepEqual(server.handlerErrors, []);
  } finally {
    await server.close();
  }
});

test("real CRS runner enforces the 256 KiB UTF-8 limit on deltas and final text", async () => {
  const exact = `${"界".repeat(87_381)}a`;
  const oversized = `${exact}b`;
  assert.equal(TEXT_ENCODER.encode(exact).byteLength, MAX_MODEL_OUTPUT_BYTES);
  assert.equal(TEXT_ENCODER.encode(oversized).byteLength, MAX_MODEL_OUTPUT_BYTES + 1);
  const server = await startFakeResponsesServer((_request, response) => {
    if (server.requests.length === 1) sendCompletedResponse(response, exact, [exact]);
    else if (server.requests.length === 2) sendCompletedResponse(response, oversized, [exact, "b"]);
    else sendCompletedResponse(response, oversized, []);
  });
  try {
    await withTestApiKey(async () => {
      let exactDeltaBytes = 0;
      const runner = createRunner(server.baseUrl);
      const result = await runner.run(runInput(
        new AbortController().signal,
        (delta) => { exactDeltaBytes += TEXT_ENCODER.encode(delta).byteLength; },
      ));
      assert.equal(result.text, exact);
      assert.equal(exactDeltaBytes, MAX_MODEL_OUTPUT_BYTES);

      let streamedBytes = 0;
      await expectRunnerError(
        runner.run(runInput(
          new AbortController().signal,
          (delta) => { streamedBytes += TEXT_ENCODER.encode(delta).byteLength; },
        )),
        "OUTPUT_TOO_LARGE",
      );
      assert.equal(streamedBytes, MAX_MODEL_OUTPUT_BYTES);

      let finalOnlyBytes = 0;
      await expectRunnerError(
        runner.run(runInput(
          new AbortController().signal,
          (delta) => { finalOnlyBytes += TEXT_ENCODER.encode(delta).byteLength; },
        )),
        "OUTPUT_TOO_LARGE",
      );
      assert.equal(finalOnlyBytes, 0);
      assert.equal(server.requests.length, 3);
    });
    assert.deepEqual(server.handlerErrors, []);
  } finally {
    await server.close();
  }
});

test("real CRS runner splits one legal provider delta on UTF-8 scalar boundaries", async () => {
  const delta = `${"a".repeat(MAX_MODEL_TEXT_DELTA_BYTES - 4)}🙂${"界".repeat(1_000)}${"z".repeat(70_000)}`;
  assert.ok(TEXT_ENCODER.encode(delta).byteLength < MAX_MODEL_OUTPUT_BYTES);
  const server = await startFakeResponsesServer((_request, response) => {
    sendCompletedResponse(response, delta, [delta]);
  });
  try {
    await withTestApiKey(async () => {
      const chunks: string[] = [];
      const result = await createRunner(server.baseUrl).run(runInput(
        new AbortController().signal,
        (chunk) => chunks.push(chunk),
      ));
      assert.equal(result.text, delta);
      assert.equal(chunks.join(""), delta);
      assert.ok(chunks.length >= 2);
      assert.equal(TEXT_ENCODER.encode(chunks[0]!).byteLength, MAX_MODEL_TEXT_DELTA_BYTES);
      for (const chunk of chunks) {
        assert.ok(TEXT_ENCODER.encode(chunk).byteLength <= MAX_MODEL_TEXT_DELTA_BYTES);
        assert.ok(!(chunk.charCodeAt(0) >= 0xdc00 && chunk.charCodeAt(0) <= 0xdfff));
        const last = chunk.charCodeAt(chunk.length - 1);
        assert.ok(!(last >= 0xd800 && last <= 0xdbff));
      }
      assert.equal(server.requests.length, 1);
    });
    assert.deepEqual(server.handlerErrors, []);
  } finally {
    await server.close();
  }
});

test("real CRS runner rejects non-scalar provider deltas without partial publication or retry", async () => {
  const invalidDeltas = ["valid-prefix\ud800", "\udc00valid-suffix"] as const;
  const server = await startFakeResponsesServer((_request, response) => {
    sendCompletedResponse(response, "must not commit", [invalidDeltas[server.requests.length - 1]!]);
  });
  try {
    await withTestApiKey(async () => {
      const runner = createRunner(server.baseUrl);
      for (let index = 0; index < invalidDeltas.length; index += 1) {
        const chunks: string[] = [];
        await expectRunnerError(
          runner.run(runInput(new AbortController().signal, (chunk) => chunks.push(chunk))),
          "PROVIDER_FAILED",
        );
        assert.deepEqual(chunks, []);
        assert.equal(server.requests.length, index + 1);
      }
    });
    assert.deepEqual(server.handlerErrors, []);
  } finally {
    await server.close();
  }
});

test("real CRS runner rejects a NUL delta before any partial publication or retry", async () => {
  const invalidDelta = `${"x".repeat(MAX_MODEL_TEXT_DELTA_BYTES)}\0invalid-suffix`;
  const server = await startFakeResponsesServer((_request, response) => {
    sendCompletedResponse(response, "must not commit", [invalidDelta]);
  });
  try {
    await withTestApiKey(async () => {
      const chunks: string[] = [];
      await expectRunnerError(
        createRunner(server.baseUrl).run(runInput(
          new AbortController().signal,
          (chunk) => chunks.push(chunk),
        )),
        "PROVIDER_FAILED",
      );
      assert.deepEqual(chunks, []);
      assert.equal(server.requests.length, 1);
    });
    assert.deepEqual(server.handlerErrors, []);
  } finally {
    await server.close();
  }
});

test("real CRS runner stops split-delta callbacks when the caller aborts", async () => {
  const delta = "x".repeat(MAX_MODEL_TEXT_DELTA_BYTES * 2);
  const server = await startFakeResponsesServer((_request, response) => {
    sendCompletedResponse(response, delta, [delta]);
  });
  try {
    await withTestApiKey(async () => {
      const controller = new AbortController();
      const chunks: string[] = [];
      const operation = createRunner(server.baseUrl).run(runInput(controller.signal, (chunk) => {
        chunks.push(chunk);
        controller.abort(new Error("stop after first bounded delta"));
      }));
      await expectRunnerError(operation, "ABORTED");
      assert.equal(chunks.length, 1);
      assert.equal(TEXT_ENCODER.encode(chunks[0]!).byteLength, MAX_MODEL_TEXT_DELTA_BYTES);
      assert.equal(server.requests.length, 1);
    });
    assert.deepEqual(server.handlerErrors, []);
  } finally {
    await server.close();
  }
});

test("real CRS runner cancels the provider as soon as streamed text exceeds 256 KiB", { timeout: 5_000 }, async () => {
  const disconnected = deferred();
  const exact = "a".repeat(MAX_MODEL_OUTPUT_BYTES);
  const server = await startFakeResponsesServer((_request, response) => {
    response.once("close", () => disconnected.resolve());
    response.writeHead(200, {
      "content-type": "text/event-stream",
      "cache-control": "no-cache",
      "transfer-encoding": "chunked",
    });
    writeEvent(response, {
      type: "response.output_item.added",
      output_index: 0,
      item: messageItem("", "in_progress"),
    });
    writeEvent(response, {
      type: "response.output_text.delta",
      output_index: 0,
      content_index: 0,
      item_id: "msg_test",
      delta: exact,
      logprobs: [],
    });
    writeEvent(response, {
      type: "response.output_text.delta",
      output_index: 0,
      content_index: 0,
      item_id: "msg_test",
      delta: "b",
      logprobs: [],
    });
    // Leave the response open; the runner must actively cancel it.
  });
  try {
    await withTestApiKey(async () => {
      await expectRunnerError(
        createRunner(server.baseUrl).run(runInput(new AbortController().signal)),
        "OUTPUT_TOO_LARGE",
      );
      await disconnected.promise;
      assert.equal(server.requests.length, 1);
    });
    assert.deepEqual(server.handlerErrors, []);
  } finally {
    await server.close();
  }
});

test("real CRS runner refuses 307/308 redirects before reaching their target", async () => {
  let redirectStatus: 307 | 308 = 307;
  const server = await startFakeResponsesServer((request, response) => {
    if (request.url === "/v1/responses") {
      response.writeHead(redirectStatus, { location: `${server.baseUrl}/redirect-target` });
      response.end();
      return;
    }
    sendCompletedResponse(response, "redirect must not run", ["redirect must not run"]);
  });
  try {
    await withTestApiKey(async () => {
      const runner = createRunner(server.baseUrl);
      await expectRunnerError(runner.run(runInput(new AbortController().signal)), "PROVIDER_FAILED");
      redirectStatus = 308;
      await expectRunnerError(runner.run(runInput(new AbortController().signal)), "PROVIDER_FAILED");
      assert.deepEqual(server.requests.map((request) => request.url), [
        "/v1/responses",
        "/v1/responses",
      ]);
    });
    assert.deepEqual(server.handlerErrors, []);
  } finally {
    await server.close();
  }
});

test("real CRS runner bounds a chunked provider error body before JSON parsing", { timeout: 5_000 }, async () => {
  const server = await startFakeResponsesServer((_request, response) => {
    response.writeHead(503, {
      "content-type": "application/json",
      "transfer-encoding": "chunked",
    });
    response.write('{"error":{"message":"');
    response.write("x".repeat(MAX_CRS_ERROR_RESPONSE_BYTES + 1));
    // Intentionally never finish valid JSON. Only the pre-parse byte boundary
    // can make this request settle.
  });
  try {
    await withTestApiKey(async () => {
      await expectRunnerError(
        createRunner(server.baseUrl).run(runInput(new AbortController().signal)),
        "PROVIDER_FAILED",
      );
      assert.equal(server.requests.length, 1);
    });
    assert.deepEqual(server.handlerErrors, []);
  } finally {
    await server.close();
  }
});

test("real CRS runner bounds one unterminated SSE frame before SDK accumulation", { timeout: 5_000 }, async () => {
  const server = await startFakeResponsesServer((_request, response) => {
    response.writeHead(200, {
      "content-type": "text/event-stream",
      "cache-control": "no-cache",
      "transfer-encoding": "chunked",
    });
    response.write("data: ");
    response.write("x".repeat(MAX_CRS_SSE_EVENT_BYTES + 1));
    // Keep the frame and connection open: an after-parse check would hang.
  });
  try {
    await withTestApiKey(async () => {
      await expectRunnerError(
        createRunner(server.baseUrl).run(runInput(new AbortController().signal)),
        "PROVIDER_FAILED",
      );
      assert.equal(server.requests.length, 1);
    });
    assert.deepEqual(server.handlerErrors, []);
  } finally {
    await server.close();
  }
});

test("real CRS runner bounds cumulative reasoning events before pi retains them", { timeout: 15_000 }, async () => {
  const reasoningDelta = "r".repeat(64 * 1_024);
  const eventCount = Math.ceil(MAX_CRS_RESPONSE_BYTES / reasoningDelta.length) + 4;
  const server = await startFakeResponsesServer((_request, response) => {
    response.writeHead(200, {
      "content-type": "text/event-stream",
      "cache-control": "no-cache",
      "transfer-encoding": "chunked",
    });
    writeEvent(response, {
      type: "response.output_item.added",
      output_index: 0,
      item: {
        id: "reasoning_test",
        type: "reasoning",
        status: "in_progress",
        summary: [],
      },
    });
    for (let index = 0; index < eventCount; index += 1) {
      writeEvent(response, {
        type: "response.reasoning_summary_text.delta",
        output_index: 0,
        item_id: "reasoning_test",
        summary_index: 0,
        delta: reasoningDelta,
      });
    }
    // Keep the response open: success requires the cumulative decoded-body
    // boundary to fire while pi is still consuming reasoning deltas.
  });
  try {
    await withTestApiKey(async () => {
      await expectRunnerError(
        createRunner(server.baseUrl).run(runInput(new AbortController().signal)),
        "PROVIDER_FAILED",
      );
      assert.equal(server.requests.length, 1);
    });
    assert.deepEqual(server.handlerErrors, []);
  } finally {
    await server.close();
  }
});

test("real CRS runner bounds the number of tiny SSE events", { timeout: 10_000 }, async () => {
  const frame = 'data: {"type":"response.created","response":{"id":"tiny"}}\n\n';
  assert.ok(Buffer.byteLength(frame) * (MAX_CRS_SSE_EVENTS + 1) < MAX_CRS_RESPONSE_BYTES);
  const server = await startFakeResponsesServer((_request, response) => {
    response.writeHead(200, {
      "content-type": "text/event-stream",
      "cache-control": "no-cache",
      "transfer-encoding": "chunked",
    });
    for (let index = 0; index <= MAX_CRS_SSE_EVENTS; index += 1) response.write(frame);
    // The event-count boundary must settle the request before EOF.
  });
  try {
    await withTestApiKey(async () => {
      await expectRunnerError(
        createRunner(server.baseUrl).run(runInput(new AbortController().signal)),
        "PROVIDER_FAILED",
      );
      assert.equal(server.requests.length, 1);
    });
    assert.deepEqual(server.handlerErrors, []);
  } finally {
    await server.close();
  }
});

test("real CRS runner does not retry 4xx failures, including rate limits", async () => {
  let status = 401;
  const server = await startFakeResponsesServer((_request, response) => {
    response.writeHead(status, { "content-type": "application/json" });
    response.end(JSON.stringify({ error: { message: "request rejected", type: "invalid_request_error" } }));
  });
  try {
    await withTestApiKey(async () => {
      const runner = createRunner(server.baseUrl);
      await expectRunnerError(
        runner.run(runInput(new AbortController().signal)),
        "PROVIDER_FAILED",
      );
      assert.equal(server.requests.length, 1);
      status = 429;
      await expectRunnerError(
        runner.run(runInput(new AbortController().signal)),
        "PROVIDER_FAILED",
      );
      assert.equal(server.requests.length, 2);
    });
    assert.deepEqual(server.handlerErrors, []);
  } finally {
    await server.close();
  }
});

test("real CRS runner neither retries nor logs malformed SSE provider bodies", async () => {
  const providerSecrets = ["provider-secret-json", "provider-secret-thread"] as const;
  const server = await startFakeResponsesServer((_request, response) => {
    response.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache" });
    if (server.requests.length === 1) response.end(`data: ${providerSecrets[0]}\n\n`);
    else response.end(`event: thread.malicious\ndata: ${providerSecrets[1]}\n\n`);
  });
  const logged: unknown[][] = [];
  const originalConsoleError = console.error;
  console.error = (...args: unknown[]): void => { logged.push(args); };
  try {
    await withTestApiKey(async () => {
      const runner = createRunner(server.baseUrl);
      await expectRunnerError(
        runner.run(runInput(new AbortController().signal)),
        "PROVIDER_FAILED",
      );
      await expectRunnerError(
        runner.run(runInput(new AbortController().signal)),
        "PROVIDER_FAILED",
      );
      assert.equal(server.requests.length, 2);
      const serializedLogs = JSON.stringify(logged);
      for (const secret of providerSecrets) assert.doesNotMatch(serializedLogs, new RegExp(secret));
    });
    assert.deepEqual(server.handlerErrors, []);
  } finally {
    console.error = originalConsoleError;
    await server.close();
  }
});

test("real CRS runner performs one locally bounded retry", async () => {
  const server = await startFakeResponsesServer((_request, response) => {
    if (server.requests.length === 1) sendProviderFailure(response);
    else sendCompletedResponse(response, "recovered", ["recovered"]);
  });
  try {
    await withTestApiKey(async () => {
      const startedAt = Date.now();
      const result = await createRunner(server.baseUrl).run(runInput(new AbortController().signal));
      assert.equal(result.text, "recovered");
      assert.equal(server.requests.length, 2);
      assert.ok(Date.now() - startedAt < 2_000, "untrusted Retry-After must not control retry delay");
    });
    assert.deepEqual(server.handlerErrors, []);
  } finally {
    await server.close();
  }
});

test("real CRS runner maps a persistent relay failure after its single retry", async () => {
  const server = await startFakeResponsesServer((_request, response) => sendProviderFailure(response));
  try {
    await withTestApiKey(async () => {
      await expectRunnerError(
        createRunner(server.baseUrl).run(runInput(new AbortController().signal)),
        "PROVIDER_FAILED",
      );
      assert.equal(server.requests.length, 2);
    });
    assert.deepEqual(server.handlerErrors, []);
  } finally {
    await server.close();
  }
});

test("real CRS runner aborts an in-flight SSE response without retrying", { timeout: 5_000 }, async () => {
  const deltaSeen = deferred();
  const server = await startFakeResponsesServer((_request, response) => {
    response.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache" });
    writeEvent(response, {
      type: "response.output_item.added",
      output_index: 0,
      item: messageItem("", "in_progress"),
    });
    writeEvent(response, {
      type: "response.output_text.delta",
      output_index: 0,
      content_index: 0,
      item_id: "msg_test",
      delta: "partial",
      logprobs: [],
    });
  });
  try {
    await withTestApiKey(async () => {
      const controller = new AbortController();
      const operation = createRunner(server.baseUrl).run(runInput(controller.signal, () => deltaSeen.resolve()));
      await deltaSeen.promise;
      controller.abort(new Error("test disconnect"));
      await expectRunnerError(operation, "ABORTED");
      assert.equal(server.requests.length, 1);
    });
    assert.deepEqual(server.handlerErrors, []);
  } finally {
    await server.close();
  }
});

test("real CRS runner deadline covers a stalled SSE response", { timeout: 5_000 }, async () => {
  const responseStarted = deferred();
  const server = await startFakeResponsesServer((_request, response) => {
    response.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache" });
    writeEvent(response, {
      type: "response.output_item.added",
      output_index: 0,
      item: messageItem("", "in_progress"),
    });
    responseStarted.resolve();
  });
  const originalSetTimeout = globalThis.setTimeout;
  let fireRunnerDeadline: (() => void) | undefined;
  globalThis.setTimeout = ((
    callback: Parameters<typeof setTimeout>[0],
    delay?: number,
    ...args: unknown[]
  ) => {
    if (delay === MODEL_TIMEOUT_MS && fireRunnerDeadline === undefined) {
      fireRunnerDeadline = () => {
        Reflect.apply(callback, undefined, args);
      };
    }
    return Reflect.apply(originalSetTimeout, globalThis, [callback, delay, ...args]);
  }) as typeof setTimeout;
  try {
    await withTestApiKey(async () => {
      const operation = createRunner(server.baseUrl).run(runInput(new AbortController().signal));
      await responseStarted.promise;
      assert.ok(fireRunnerDeadline !== undefined);
      fireRunnerDeadline();
      await expectRunnerError(operation, "PROVIDER_FAILED");
      assert.equal(server.requests.length, 1);
    });
    assert.deepEqual(server.handlerErrors, []);
  } finally {
    globalThis.setTimeout = originalSetTimeout;
    await server.close();
  }
});
