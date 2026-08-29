import assert from "node:assert/strict";
import * as http from "node:http";
import * as net from "node:net";
import test from "node:test";

import {
  createRegistryWebMessageHttpAdapter,
  registryWebMessageEventStreamHeaders,
  registryWebMessageProvisionalEvent,
  RegistryWebMessageCapabilityError,
  type RegistryWebAbortResult,
  type RegistryWebAbortTurnInput,
  type RegistryWebCommittedTranscript,
  type RegistryWebDeliveredMessage,
  type RegistryWebDeliverMessageInput,
  type RegistryWebMessageJsonValue,
  type RegistryWebMessageCapability,
  type RegistryWebMessageOperation,
  type RegistryWebPrepareMessageInput,
  type RegistryWebPreparedMessage,
  type RegistryWebTranscriptInput,
  type RegistryWebTurnStreamInput,
} from "./registry-web-message-adapter.ts";

const AGENT_ID = `agt_${"A".repeat(22)}`;
const CONVERSATION_ID = `cnv_${"C".repeat(22)}`;
const SESSION_ID = `ses_${"S".repeat(22)}`;
const TURN_ID = `pmt_${"R".repeat(22)}`;
const PREVIEW_TURN_ID = `pmt_${"T".repeat(22)}`;
const USER_MESSAGE_ID = `pmm_${"U".repeat(22)}`;
const ASSISTANT_MESSAGE_ID = `pmm_${"M".repeat(22)}`;
const DELIVERY_HANDLE = "delivery-private-opaque-value";
const TOKEN = "t".repeat(43);
const AUTHORIZATION = `Bearer ${TOKEN}`;
const NOW_MS = 1_900_000_000_000;
const IDENTITY_EXPIRES_AT_MS = BigInt(NOW_MS + 900_000);

type CapabilityOverrides = Partial<{
  prepareMessage(input: RegistryWebPrepareMessageInput): Promise<RegistryWebPreparedMessage>;
  deliverMessage(input: RegistryWebDeliverMessageInput): Promise<RegistryWebDeliveredMessage>;
  listCommittedTranscript(
    input: RegistryWebTranscriptInput,
  ): Promise<RegistryWebCommittedTranscript>;
  subscribeTurn(
    input: RegistryWebTurnStreamInput,
    signal: AbortSignal,
  ): AsyncIterable<RegistryWebMessageJsonValue>;
  abortTurn(input: RegistryWebAbortTurnInput): Promise<RegistryWebAbortResult>;
}>;

interface CapabilityCall {
  readonly name: keyof RegistryWebMessageCapability;
  readonly input: unknown;
}

interface CapabilityHarness {
  readonly capability: RegistryWebMessageCapability;
  readonly calls: CapabilityCall[];
}

interface ResponseResult {
  readonly status: number;
  readonly headers: http.IncomingHttpHeaders;
  readonly body: string;
  readonly json: unknown;
}

interface RequestOptions {
  readonly method?: string;
  readonly body?: string | Buffer;
  readonly headers?: Readonly<Record<string, string | null>>;
  readonly omitContentLength?: boolean;
}

interface ServerHarness {
  readonly origin: string;
  readonly host: string;
  readonly clock: { now: number };
  readonly streamInputs: RegistryWebTurnStreamInput[];
  request(path: string, options?: RequestOptions): Promise<ResponseResult>;
  rawRequest(request: string): Promise<string>;
  close(): Promise<void>;
}

function capabilityHarness(
  clock: { now: number },
  overrides: CapabilityOverrides = {},
): CapabilityHarness {
  const calls: CapabilityCall[] = [];
  const capability: RegistryWebMessageCapability = {
    async prepareMessage(input) {
      calls.push({ name: "prepareMessage", input });
      if (overrides.prepareMessage !== undefined) return overrides.prepareMessage(input);
      return Object.freeze({
        deliveryHandle: DELIVERY_HANDLE,
        expiresAtMs: BigInt(clock.now) + 60_000n,
      });
    },
    async deliverMessage(input) {
      calls.push({ name: "deliverMessage", input });
      if (overrides.deliverMessage !== undefined) return overrides.deliverMessage(input);
      return Object.freeze({ turnId: TURN_ID });
    },
    async listCommittedTranscript(input) {
      calls.push({ name: "listCommittedTranscript", input });
      if (overrides.listCommittedTranscript !== undefined) {
        return overrides.listCommittedTranscript(input);
      }
      return Object.freeze({
        sessionId: input.sessionId,
        agentId: input.agentId,
        conversationId: input.conversationId,
        messages: Object.freeze([
          Object.freeze({
            id: USER_MESSAGE_ID,
            turnId: PREVIEW_TURN_ID,
            role: "user" as const,
            text: "hello",
            createdAtMs: String(NOW_MS),
            durable: true as const,
          }),
          Object.freeze({
            id: ASSISTANT_MESSAGE_ID,
            turnId: PREVIEW_TURN_ID,
            role: "assistant" as const,
            text: "world",
            createdAtMs: String(NOW_MS + 1),
            durable: true as const,
          }),
        ]),
        activeTurn: null,
      });
    },
    subscribeTurn(input, signal) {
      calls.push({ name: "subscribeTurn", input });
      if (overrides.subscribeTurn !== undefined) return overrides.subscribeTurn(input, signal);
      return (async function* (): AsyncIterable<RegistryWebMessageJsonValue> {
        yield Object.freeze({ kind: "delta", text: "wor" });
      })();
    },
    async abortTurn(input) {
      calls.push({ name: "abortTurn", input });
      if (overrides.abortTurn !== undefined) return overrides.abortTurn(input);
      return Object.freeze({ turnId: input.turnId });
    },
  };
  return { capability, calls };
}

function operationForPath(pathname: string): Readonly<{
  readonly operation: RegistryWebMessageOperation | "EVENTS";
  readonly sessionId: string;
}> | null {
  const match = /^\/sessions\/([^/]+)\/(prepare|deliver|transcript|events|abort)$/.exec(pathname);
  if (match === null) return null;
  const operation = (() => {
    switch (match[2]) {
      case "prepare": return "PREPARE";
      case "deliver": return "DELIVER";
      case "transcript": return "LIST_TRANSCRIPT";
      case "events": return "EVENTS";
      case "abort": return "ABORT";
      default: throw new Error("unreachable route");
    }
  })();
  return Object.freeze({ operation, sessionId: match[1]! });
}

function listen(server: http.Server): Promise<void> {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen({ host: "127.0.0.1", port: 0, exclusive: true }, () => {
      server.off("error", reject);
      resolve();
    });
  });
}

async function startServer(
  capability: RegistryWebMessageCapability,
  clock = { now: NOW_MS },
): Promise<ServerHarness> {
  let adapter: ReturnType<typeof createRegistryWebMessageHttpAdapter> | null = null;
  let origin = "";
  const streamInputs: RegistryWebTurnStreamInput[] = [];
  const server = http.createServer((request, response) => {
    const pathname = new URL(request.url ?? "/", origin).pathname;
    const route = operationForPath(pathname);
    if (adapter === null || route === null) {
      response.writeHead(404, { "Content-Length": "0" });
      response.end();
      return;
    }
    if (route.operation === "EVENTS") {
      const input = adapter.authorizeEventStreamRequest(route.sessionId, request, response);
      if (input === null) return;
      streamInputs.push(input);
      response.writeHead(200, registryWebMessageEventStreamHeaders());
      response.end(`event: ready\ndata: ${JSON.stringify(
        registryWebMessageProvisionalEvent({ kind: "ready" }),
      )}\n\n`);
      return;
    }
    void adapter.dispatch(route.operation, route.sessionId, request, response);
  });
  server.on("clientError", (_error, socket) => {
    socket.end("HTTP/1.1 400 Bad Request\r\nConnection: close\r\nContent-Length: 0\r\n\r\n");
  });
  await listen(server);
  const address = server.address();
  assert.notEqual(address, null);
  assert.equal(typeof address, "object");
  if (address === null || typeof address === "string") throw new Error("missing address");
  const host = `127.0.0.1:${address.port}`;
  origin = `http://${host}`;
  adapter = createRegistryWebMessageHttpAdapter({
    capability,
    expectedHost: host,
    expectedOrigin: origin,
    expectedAuthorization: AUTHORIZATION,
    identityExpiresAtMs: IDENTITY_EXPIRES_AT_MS,
    clock: () => clock.now,
  });

  const request = (
    path: string,
    options: RequestOptions = {},
  ): Promise<ResponseResult> => new Promise((resolve, reject) => {
    const method = options.method ?? "GET";
    const body = options.body === undefined
      ? Buffer.alloc(0)
      : Buffer.isBuffer(options.body)
      ? options.body
      : Buffer.from(options.body, "utf8");
    const headers: Record<string, string> = {
      Host: host,
      Authorization: AUTHORIZATION,
    };
    if (method === "POST") {
      headers.Origin = origin;
      headers["Content-Type"] = "application/json";
      if (options.omitContentLength !== true) headers["Content-Length"] = String(body.byteLength);
    }
    for (const [name, value] of Object.entries(options.headers ?? {})) {
      const existing = Object.keys(headers).find((key) => key.toLowerCase() === name.toLowerCase());
      if (existing !== undefined) delete headers[existing];
      if (value !== null) headers[name] = value;
    }
    const outgoing = http.request({
      host: "127.0.0.1",
      port: address.port,
      path,
      method,
      headers,
      agent: false,
    }, (incoming) => {
      const chunks: Buffer[] = [];
      incoming.on("data", (chunk: Buffer) => chunks.push(chunk));
      incoming.on("end", () => {
        const responseBody = Buffer.concat(chunks).toString("utf8");
        let json: unknown = null;
        if (responseBody.length > 0) {
          try {
            json = JSON.parse(responseBody) as unknown;
          } catch {
            json = null;
          }
        }
        resolve({
          status: incoming.statusCode ?? 0,
          headers: incoming.headers,
          body: responseBody,
          json,
        });
      });
    });
    outgoing.once("error", reject);
    if (body.byteLength > 0) outgoing.write(body);
    outgoing.end();
  });

  const rawRequest = (wireRequest: string): Promise<string> => new Promise((resolve, reject) => {
    const socket = net.createConnection({ host: "127.0.0.1", port: address.port });
    const chunks: Buffer[] = [];
    socket.setTimeout(5_000, () => socket.destroy(new Error("raw request timed out")));
    socket.once("connect", () => socket.end(wireRequest));
    socket.on("data", (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    socket.once("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    socket.once("error", reject);
  });

  return {
    origin,
    host,
    clock,
    streamInputs,
    request,
    rawRequest,
    close: () => new Promise<void>((resolve, reject) => {
      server.close((error) => error === undefined ? resolve() : reject(error));
    }),
  };
}

function prepareBody(text = "hello"): string {
  return JSON.stringify({
    conversationId: CONVERSATION_ID,
    agentId: AGENT_ID,
    text,
  });
}

function selectorQuery(extra: Readonly<Record<string, string>> = {}): string {
  return new URLSearchParams({
    conversationId: CONVERSATION_ID,
    agentId: AGENT_ID,
    ...extra,
  }).toString();
}

function route(action: "prepare" | "deliver" | "transcript" | "events" | "abort"): string {
  return `/sessions/${SESSION_ID}/${action}`;
}

function deliverBody(): string {
  return JSON.stringify({
    conversationId: CONVERSATION_ID,
    agentId: AGENT_ID,
    deliveryHandle: DELIVERY_HANDLE,
  });
}

function abortBody(): string {
  return JSON.stringify({
    conversationId: CONVERSATION_ID,
    agentId: AGENT_ID,
    turnId: TURN_ID,
  });
}

test("valid prepare/deliver use exact frozen inputs and a handle-only delivery", async (t) => {
  const clock = { now: NOW_MS };
  const capability = capabilityHarness(clock);
  const server = await startServer(capability.capability, clock);
  t.after(() => server.close());

  const boundaryText = "é".repeat(4_096);
  const prepared = await server.request(route("prepare"), {
    method: "POST",
    body: prepareBody(boundaryText),
  });
  assert.equal(prepared.status, 201);
  assert.deepEqual(prepared.json, {
    ok: true,
    data: {
      deliveryHandle: DELIVERY_HANDLE,
      expiresAtMs: String(NOW_MS + 60_000),
    },
  });
  assert.equal(prepared.headers["cache-control"], "no-store, max-age=0");
  assert.equal(prepared.headers["x-content-type-options"], "nosniff");
  assert.equal(prepared.body.includes(TOKEN), false);

  const preparedInput = capability.calls[0]?.input as RegistryWebPrepareMessageInput;
  assert.equal(Object.getPrototypeOf(preparedInput), null);
  assert.equal(Object.isFrozen(preparedInput), true);
  assert.deepEqual({ ...preparedInput }, {
    conversationId: CONVERSATION_ID,
    agentId: AGENT_ID,
    sessionId: SESSION_ID,
    text: boundaryText,
  });

  const delivered = await server.request(route("deliver"), {
    method: "POST",
    body: JSON.stringify({
      conversationId: CONVERSATION_ID,
      agentId: AGENT_ID,
      deliveryHandle: DELIVERY_HANDLE,
    }),
  });
  assert.equal(delivered.status, 202);
  assert.deepEqual(delivered.json, {
    ok: true,
    data: { turnId: TURN_ID, accepted: true },
  });
  const deliveredInput = capability.calls[1]?.input as RegistryWebDeliverMessageInput;
  assert.equal(Object.getPrototypeOf(deliveredInput), null);
  assert.equal(Object.isFrozen(deliveredInput), true);
  assert.deepEqual({ ...deliveredInput }, {
    conversationId: CONVERSATION_ID,
    agentId: AGENT_ID,
    sessionId: SESSION_ID,
    deliveryHandle: DELIVERY_HANDLE,
  });
});

test("prepare accepts a full-TTL handle minted after capability latency", async (t) => {
  const clock = { now: NOW_MS };
  const capability = capabilityHarness(clock, {
    async prepareMessage() {
      clock.now += 7;
      return Object.freeze({
        deliveryHandle: DELIVERY_HANDLE,
        expiresAtMs: BigInt(clock.now) + 60_000n,
      });
    },
  });
  const server = await startServer(capability.capability, clock);
  t.after(() => server.close());

  const prepared = await server.request(route("prepare"), {
    method: "POST",
    body: prepareBody(),
  });
  assert.equal(prepared.status, 201, prepared.body);
  assert.deepEqual(prepared.json, {
    ok: true,
    data: {
      deliveryHandle: DELIVERY_HANDLE,
      expiresAtMs: String(NOW_MS + 60_007),
    },
  });
});

test("full Transcript is committed and the fetch-SSE guard returns an exact selector", async (t) => {
  const clock = { now: NOW_MS };
  const capability = capabilityHarness(clock);
  const server = await startServer(capability.capability, clock);
  t.after(() => server.close());

  const transcript = await server.request(`${route("transcript")}?${selectorQuery()}`);
  assert.equal(transcript.status, 200);
  assert.deepEqual(transcript.json, {
    ok: true,
    data: {
      sessionId: SESSION_ID,
      agentId: AGENT_ID,
      conversationId: CONVERSATION_ID,
      messages: [
        {
          id: USER_MESSAGE_ID,
          turnId: PREVIEW_TURN_ID,
          role: "user",
          text: "hello",
          createdAtMs: String(NOW_MS),
          durable: true,
        },
        {
          id: ASSISTANT_MESSAGE_ID,
          turnId: PREVIEW_TURN_ID,
          role: "assistant",
          text: "world",
          createdAtMs: String(NOW_MS + 1),
          durable: true,
        },
      ],
      activeTurn: null,
    },
  });

  const events = await server.request(`${route("events")}?${selectorQuery()}`);
  assert.equal(events.status, 200);
  assert.equal(events.headers["content-type"], "text/event-stream; charset=utf-8");
  assert.equal(events.headers["cache-control"], "no-store, no-transform, max-age=0");
  assert.match(events.body, /"authority":"PROVISIONAL"/);
  assert.deepEqual({ ...server.streamInputs[0]! }, {
    conversationId: CONVERSATION_ID,
    agentId: AGENT_ID,
    sessionId: SESSION_ID,
  });
  assert.deepEqual(
    capability.calls.map((call) => call.name),
    ["listCommittedTranscript"],
  );
});

test("Transcript admits a 256 KiB assistant message and rejects larger text", async (t) => {
  const clock = { now: NOW_MS };
  const assistantText = "a".repeat(256 * 1_024);
  const capability = capabilityHarness(clock, {
    async listCommittedTranscript(input) {
      return Object.freeze({
        sessionId: input.sessionId,
        agentId: input.agentId,
        conversationId: input.conversationId,
        messages: Object.freeze([Object.freeze({
          id: ASSISTANT_MESSAGE_ID,
          turnId: PREVIEW_TURN_ID,
          role: "assistant" as const,
          text: assistantText,
          createdAtMs: String(NOW_MS),
          durable: true as const,
        })]),
        activeTurn: null,
      });
    },
  });
  const server = await startServer(capability.capability, clock);
  t.after(() => server.close());

  const response = await server.request(`${route("transcript")}?${selectorQuery()}`);
  assert.equal(response.status, 200, response.body);
  assert.equal(
    (response.json as { data: { messages: readonly { text: string }[] } })
      .data.messages[0]?.text.length,
    assistantText.length,
  );

  const oversized = capabilityHarness(clock, {
    async listCommittedTranscript(input) {
      return Object.freeze({
        sessionId: input.sessionId,
        agentId: input.agentId,
        conversationId: input.conversationId,
        messages: Object.freeze([Object.freeze({
          id: ASSISTANT_MESSAGE_ID,
          turnId: PREVIEW_TURN_ID,
          role: "assistant" as const,
          text: `${assistantText}a`,
          createdAtMs: String(NOW_MS),
          durable: true as const,
        })]),
        activeTurn: null,
      });
    },
  });
  const oversizedServer = await startServer(oversized.capability, clock);
  t.after(() => oversizedServer.close());
  const oversizedResponse = await oversizedServer.request(
    `${route("transcript")}?${selectorQuery()}`,
  );
  assert.equal(oversizedResponse.status, 500);
});

test("Transcript capability result is recursively exact and selector-bound", async () => {
  const clock = { now: NOW_MS };
  const valid = (): RegistryWebCommittedTranscript => ({
    sessionId: SESSION_ID,
    agentId: AGENT_ID,
    conversationId: CONVERSATION_ID,
    messages: [{
      id: USER_MESSAGE_ID,
      turnId: PREVIEW_TURN_ID,
      role: "user",
      text: "hello",
      createdAtMs: String(NOW_MS),
      durable: true,
    }],
    activeTurn: {
      turnId: PREVIEW_TURN_ID,
      userMessageId: USER_MESSAGE_ID,
      state: "RUNNING",
    },
  });
  const invalidResults: readonly (readonly [string, unknown])[] = [
    ["selector drift", { ...valid(), sessionId: `ses_${"X".repeat(22)}` }],
    ["root extra field", { ...valid(), legacy: true }],
    ["message extra field", {
      ...valid(),
      messages: [{ ...valid().messages[0]!, legacy: true }],
    }],
    ["non-preview message id", {
      ...valid(),
      messages: [{ ...valid().messages[0]!, id: "message-user" }],
    }],
    ["non-preview Turn id", {
      ...valid(),
      messages: [{ ...valid().messages[0]!, turnId: "turn-one" }],
    }],
    ["active Turn extra field", {
      ...valid(),
      activeTurn: { ...valid().activeTurn!, legacy: true },
    }],
    ["oversized user text", {
      ...valid(),
      messages: [{ ...valid().messages[0]!, text: "u".repeat(8_193) }],
    }],
    ["oversized aggregate Transcript text", {
      ...valid(),
      messages: Array.from({ length: 5 }, (_unused, index) => ({
        ...valid().messages[0]!,
        id: `pmm_${String(index).padStart(22, "A")}`,
        role: "assistant" as const,
        text: "a".repeat(256 * 1_024),
      })),
      activeTurn: null,
    }],
    ["invalid message role", {
      ...valid(),
      messages: [{ ...valid().messages[0]!, role: "tool" }],
    }],
    ["non-durable message", {
      ...valid(),
      messages: [{ ...valid().messages[0]!, durable: false }],
    }],
    ["non-canonical timestamp", {
      ...valid(),
      messages: [{ ...valid().messages[0]!, createdAtMs: "01" }],
    }],
    ["invalid active Turn state", {
      ...valid(),
      activeTurn: { ...valid().activeTurn!, state: "COMMITTED" },
    }],
    ["duplicate message ids", {
      ...valid(),
      messages: [valid().messages[0]!, {
        ...valid().messages[0]!,
        role: "assistant",
      }],
    }],
  ];

  for (const [label, result] of invalidResults) {
    const capability = capabilityHarness(clock, {
      async listCommittedTranscript() {
        return result as RegistryWebCommittedTranscript;
      },
    });
    const server = await startServer(capability.capability, clock);
    try {
      const response = await server.request(`${route("transcript")}?${selectorQuery()}`);
      assert.equal(response.status, 500, label);
      assert.equal(
        (response.json as { error?: { code?: string } }).error?.code,
        "INTERNAL_ERROR",
        label,
      );
    } finally {
      await server.close();
    }
  }
});

test("abort is selector-exact and reports only an abort request", async (t) => {
  const clock = { now: NOW_MS };
  const capability = capabilityHarness(clock);
  const server = await startServer(capability.capability, clock);
  t.after(() => server.close());

  const response = await server.request(route("abort"), {
    method: "POST",
    body: JSON.stringify({
      conversationId: CONVERSATION_ID,
      agentId: AGENT_ID,
      turnId: TURN_ID,
    }),
  });
  assert.equal(response.status, 202);
  assert.deepEqual(response.json, {
    ok: true,
    data: { turnId: TURN_ID, cancellation: "REQUESTED" },
  });
  assert.deepEqual({ ...(capability.calls[0]?.input as RegistryWebAbortTurnInput) }, {
    conversationId: CONVERSATION_ID,
    agentId: AGENT_ID,
    sessionId: SESSION_ID,
    turnId: TURN_ID,
  });
});

test("transport authorization, Origin, framing, token-query, and expiry failures make zero calls", async (t) => {
  const clock = { now: NOW_MS };
  const capability = capabilityHarness(clock);
  const server = await startServer(capability.capability, clock);
  t.after(() => server.close());

  const cases: readonly [string, Promise<ResponseResult>, number][] = [
    ["host", server.request(`${route("transcript")}?${selectorQuery()}`, {
      headers: { Host: "127.0.0.1:1" },
    }), 421],
    ["authorization", server.request(`${route("transcript")}?${selectorQuery()}`, {
      headers: { Authorization: null },
    }), 401],
    ["token query", server.request(`${route("transcript")}?${selectorQuery()}&token=${TOKEN}`), 400],
    ["origin", server.request(route("prepare"), {
      method: "POST",
      body: prepareBody(),
      headers: { Origin: "http://127.0.0.1:1" },
    }), 403],
    ["content type", server.request(route("prepare"), {
      method: "POST",
      body: prepareBody(),
      headers: { "Content-Type": "application/json; charset=utf-8" },
    }), 415],
    ["chunked body", server.request(route("prepare"), {
      method: "POST",
      body: prepareBody(),
      omitContentLength: true,
    }), 400],
    ["GET framing", server.request(`${route("transcript")}?${selectorQuery()}`, {
      headers: { "Content-Length": "0" },
    }), 400],
    ["method", server.request(route("prepare")), 405],
  ];
  for (const [label, pending, expectedStatus] of cases) {
    const response = await pending;
    assert.equal(response.status, expectedStatus, label);
  }
  assert.equal(capability.calls.length, 0);

  clock.now = Number(IDENTITY_EXPIRES_AT_MS);
  const expired = await server.request(
    `${route("events")}?${selectorQuery()}`,
  );
  assert.equal(expired.status, 401);
  assert.equal(capability.calls.length, 0);
});

test("duplicate security headers fail closed before capability invocation", async (t) => {
  const clock = { now: NOW_MS };
  const capability = capabilityHarness(clock);
  const server = await startServer(capability.capability, clock);
  t.after(() => server.close());
  const body = prepareBody();

  const duplicateAuthorization = await server.rawRequest([
    `POST ${route("prepare")} HTTP/1.1`,
    `Host: ${server.host}`,
    `Authorization: ${AUTHORIZATION}`,
    `Authorization: ${AUTHORIZATION}`,
    `Origin: ${server.origin}`,
    "Content-Type: application/json",
    `Content-Length: ${Buffer.byteLength(body)}`,
    "Connection: close",
    "",
    body,
  ].join("\r\n"));
  assert.match(duplicateAuthorization, /^HTTP\/1\.1 401 /);
  assert.equal(duplicateAuthorization.includes(TOKEN), false);

  const duplicateHost = await server.rawRequest([
    `GET ${route("transcript")}?${selectorQuery()} HTTP/1.1`,
    `Host: ${server.host}`,
    `Host: ${server.host}`,
    `Authorization: ${AUTHORIZATION}`,
    "Connection: close",
    "",
    "",
  ].join("\r\n"));
  assert.match(duplicateHost, /^HTTP\/1\.1 (?:400|421) /);
  assert.equal(capability.calls.length, 0);
});

test("strict JSON, UTF-8, selector, message-size, and query failures make zero calls", async (t) => {
  const clock = { now: NOW_MS };
  const capability = capabilityHarness(clock);
  const server = await startServer(capability.capability, clock);
  t.after(() => server.close());

  const prefix = `{"conversationId":"${CONVERSATION_ID}","agentId":"${AGENT_ID}",`;
  const invalidRequests: readonly [string, Promise<ResponseResult>, number][] = [
    ["duplicate member", server.request(route("prepare"), {
      method: "POST",
      body: `${prefix}"text":"first","text":"second"}`,
    }), 400],
    ["unknown member", server.request(route("prepare"), {
      method: "POST",
      body: `${prefix}"text":"hello","actorId":"attacker"}`,
    }), 400],
    ["wrong selector", server.request(route("prepare"), {
      method: "POST",
      body: JSON.stringify({
        conversationId: CONVERSATION_ID,
        agentId: `agt_${"A".repeat(21)}`,
        text: "hello",
      }),
    }), 400],
    ["oversize message", server.request(route("prepare"), {
      method: "POST",
      body: prepareBody("a".repeat(8_193)),
    }), 400],
    ["NUL", server.request(route("prepare"), {
      method: "POST",
      body: prepareBody("a\0b"),
    }), 400],
    ["unpaired surrogate", server.request(route("prepare"), {
      method: "POST",
      body: prepareBody("\ud800"),
    }), 400],
    ["fatal UTF-8", server.request(route("prepare"), {
      method: "POST",
      body: Buffer.concat([Buffer.from(`${prefix}"text":"`), Buffer.from([0xff]), Buffer.from('"}')]),
    }), 400],
    ["body cap", server.request(route("prepare"), {
      method: "POST",
      body: Buffer.alloc(65_537, 0x20),
    }), 413],
    ["nesting cap", server.request(route("prepare"), {
      method: "POST",
      body: `[${"[".repeat(33)}0${"]".repeat(33)}]`,
    }), 400],
    ["duplicate query", server.request(
      `${route("transcript")}?${selectorQuery()}&agentId=${AGENT_ID}`,
    ), 400],
    ["encoded query key", server.request(
      `${route("transcript")}?conversationId=${CONVERSATION_ID}&%61gentId=${AGENT_ID}`,
    ), 400],
    ["invalid route selector", server.request(
      `/sessions/ses_short/transcript?${selectorQuery()}`,
    ), 400],
  ];
  for (const [label, pending, expectedStatus] of invalidRequests) {
    const response = await pending;
    assert.equal(response.status, expectedStatus, label);
  }
  assert.equal(capability.calls.length, 0);
});

test("BUSY and one-use replay are 409 and never invoke a second authority method", async (t) => {
  const clock = { now: NOW_MS };
  let delivered = false;
  const capability = capabilityHarness(clock, {
    async deliverMessage() {
      if (delivered) throw new RegistryWebMessageCapabilityError("HANDLE_REPLAY");
      delivered = true;
      return Object.freeze({ turnId: TURN_ID });
    },
  });
  const server = await startServer(capability.capability, clock);
  t.after(() => server.close());
  const body = deliverBody();

  assert.equal((await server.request(route("deliver"), { method: "POST", body })).status, 202);
  const replay = await server.request(route("deliver"), { method: "POST", body });
  assert.equal(replay.status, 409);
  assert.equal((replay.json as { error?: { code?: string } }).error?.code, "HANDLE_REPLAY");
  assert.deepEqual(capability.calls.map((call) => call.name), ["deliverMessage", "deliverMessage"]);

  const busyCapability = capabilityHarness(clock, {
    async deliverMessage() {
      throw new RegistryWebMessageCapabilityError("BUSY");
    },
  });
  const busyServer = await startServer(busyCapability.capability, clock);
  t.after(() => busyServer.close());
  const busy = await busyServer.request(route("deliver"), { method: "POST", body });
  assert.equal(busy.status, 409);
  assert.equal((busy.json as { error?: { code?: string } }).error?.code, "BUSY");
  assert.match(busy.body, /busy or message preview capacity is exhausted/);
  assert.deepEqual(busyCapability.calls.map((call) => call.name), ["deliverMessage"]);
});

test("unknown mutation outcomes warn against blind retry without leaking capability errors", async (t) => {
  const clock = { now: NOW_MS };
  const capability = capabilityHarness(clock, {
    async deliverMessage() {
      throw new Error("secret path /private/control-plane.sqlite");
    },
  });
  const server = await startServer(capability.capability, clock);
  t.after(() => server.close());

  const response = await server.request(route("deliver"), {
    method: "POST",
    body: deliverBody(),
  });
  assert.equal(response.status, 503);
  assert.equal((response.json as { error?: { code?: string } }).error?.code, "OUTCOME_UNKNOWN");
  assert.match(response.body, /refresh authoritative state/i);
  assert.equal(response.body.includes("/private/control-plane.sqlite"), false);

  const classified = capabilityHarness(clock, {
    async abortTurn() {
      throw new RegistryWebMessageCapabilityError("COMMIT_OUTCOME_UNKNOWN");
    },
  });
  const classifiedServer = await startServer(classified.capability, clock);
  t.after(() => classifiedServer.close());
  const abort = await classifiedServer.request(route("abort"), {
    method: "POST",
    body: abortBody(),
  });
  assert.equal(abort.status, 503);
  assert.equal(
    (abort.json as { error?: { code?: string } }).error?.code,
    "COMMIT_OUTCOME_UNKNOWN",
  );
});

test("malformed or secret-bearing read results fail as generic 500", async (t) => {
  const clock = { now: NOW_MS };
  const capability = capabilityHarness(clock, {
    async listCommittedTranscript() {
      throw new Error("secret bearer and /private/transcript.db");
    },
  });
  const server = await startServer(capability.capability, clock);
  t.after(() => server.close());

  const response = await server.request(`${route("transcript")}?${selectorQuery()}`);
  assert.equal(response.status, 500);
  assert.equal((response.json as { error?: { code?: string } }).error?.code, "INTERNAL_ERROR");
  assert.equal(response.body.includes("/private/transcript.db"), false);

  const malformed = capabilityHarness(clock, {
    async listCommittedTranscript() {
      return new Date() as unknown as RegistryWebCommittedTranscript;
    },
  });
  const malformedServer = await startServer(malformed.capability, clock);
  t.after(() => malformedServer.close());
  const malformedResponse = await malformedServer.request(
    `${route("transcript")}?${selectorQuery()}`,
  );
  assert.equal(malformedResponse.status, 500);
});

test("prepare rejects capability handles outside the sixty-second response window", async (t) => {
  const clock = { now: NOW_MS };
  const capability = capabilityHarness(clock, {
    async prepareMessage() {
      return Object.freeze({
        deliveryHandle: DELIVERY_HANDLE,
        expiresAtMs: BigInt(NOW_MS) + 60_001n,
      });
    },
  });
  const server = await startServer(capability.capability, clock);
  t.after(() => server.close());

  const response = await server.request(route("prepare"), {
    method: "POST",
    body: prepareBody(),
  });
  assert.equal(response.status, 503);
  assert.equal((response.json as { error?: { code?: string } }).error?.code, "OUTCOME_UNKNOWN");
  assert.equal(capability.calls.length, 1);
});
