import assert from "node:assert/strict";
import { chmodSync, mkdtempSync, rmSync, statSync } from "node:fs";
import * as http from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { pathToFileURL } from "node:url";
import test from "node:test";

import {
  startRegistryAdminPolicyV12DevPreview,
  type RegistryAdminPolicyV12DevPreview,
} from "./platform/registry-admin-policy-v12-dev-preview.ts";
import type {
  AgentConfigurationV1,
  SkillVersionId,
  ToolManifestVersionId,
} from "./platform/agent-config-v1.ts";
import type {
  RegistryPublishAgentConfigurationInputV12,
} from "./platform/registry-agent-configuration-v12-operations.ts";
import type {
  RegistryCreateSessionInputV12,
  RegistrySetInteractionActionGrantInputV12,
} from "./platform/registry-admin-policy-v12.ts";
import {
  RegistryWebMessageCapabilityError,
  type RegistryWebMessageCapability,
  type RegistryWebMessageJsonValue,
  type RegistryWebMessageSelector,
} from "./registry-web-message-adapter.ts";
import {
  RegistryWebModelRunnerError,
  type RegistryWebModelRunInput,
  type RegistryWebModelRunResult,
  type RegistryWebModelRunner,
} from "./registry-web-model-runner.ts";
import {
  startRegistryWebMessageService,
  type RegistryWebMessageService,
} from "./registry-web-message-service.ts";
import {
  startRegistryWebServer,
  type RegistryWebServer,
} from "./registry-web-server.ts";

const TOKEN_BYTES = new Uint8Array(Array.from({ length: 32 }, (_, index) => index + 1));
const FAKE_PROFILE_DIGEST = "a".repeat(64);

const SCENARIO_SETUP_MESSAGE_CAPABILITY: RegistryWebMessageCapability = Object.freeze({
  async prepareMessage() {
    throw new RegistryWebMessageCapabilityError("UNAVAILABLE");
  },
  async deliverMessage() {
    throw new RegistryWebMessageCapabilityError("UNAVAILABLE");
  },
  async listCommittedTranscript() {
    throw new RegistryWebMessageCapabilityError("UNAVAILABLE");
  },
  subscribeTurn(): AsyncIterable<RegistryWebMessageJsonValue> {
    throw new RegistryWebMessageCapabilityError("UNAVAILABLE");
  },
  async abortTurn() {
    throw new RegistryWebMessageCapabilityError("UNAVAILABLE");
  },
});

interface Deferred<Value = void> {
  readonly promise: Promise<Value>;
  readonly resolve: (value: Value) => void;
  readonly reject: (reason: unknown) => void;
}

interface ScenarioFixture {
  readonly preview: RegistryAdminPolicyV12DevPreview;
  readonly selector: RegistryWebMessageSelector;
  readonly toolVersionId: string;
  readonly skillVersionId: string;
  readonly agentRowVersion: string;
}

function readScenarioPublicationFacts(
  preview: RegistryAdminPolicyV12DevPreview,
  agentId: string,
): Readonly<{
  readonly toolVersionId: string;
  readonly skillVersionId: string;
  readonly agentRowVersion: string;
}> {
  const database = new DatabaseSync(preview.databasePath, {
    readOnly: true,
    allowExtension: false,
  });
  try {
    const asset = (kind: "TOOL_MANIFEST" | "SKILL"): string => {
      const row = database.prepare(
        `SELECT asset_version_id
           FROM main.platform_agent_asset_versions
          WHERE org_id = ? COLLATE BINARY
            AND agent_id = ? COLLATE BINARY
            AND asset_kind = ? COLLATE BINARY`,
      ).get(preview.request.orgId, agentId, kind) as
        { readonly asset_version_id?: unknown } | undefined;
      if (typeof row?.asset_version_id !== "string") {
        throw new TypeError(`${kind} fixture must exist`);
      }
      return row.asset_version_id;
    };
    const agent = database.prepare(
      `SELECT row_version
         FROM main.platform_agents
        WHERE org_id = ? COLLATE BINARY
          AND agent_id = ? COLLATE BINARY`,
    ).get(preview.request.orgId, agentId) as { readonly row_version?: unknown } | undefined;
    assert.ok(
      typeof agent?.row_version === "number" || typeof agent?.row_version === "bigint",
      "Agent fixture row version must exist",
    );
    return Object.freeze({
      toolVersionId: asset("TOOL_MANIFEST"),
      skillVersionId: asset("SKILL"),
      agentRowVersion: String(agent.row_version),
    });
  } finally {
    database.close();
  }
}

function deferred<Value = void>(): Deferred<Value> {
  let resolve!: (value: Value) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<Value>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

function fakeResult(text: string): RegistryWebModelRunResult {
  return Object.freeze({
    text,
    stopReason: "stop",
    provider: "crs",
    modelId: "fake-model",
    profileId: "fake-profile",
    profileDigest: FAKE_PROFILE_DIGEST,
    usage: Object.freeze({
      input: 2,
      output: 1,
      cacheRead: 0,
      cacheWrite: 0,
      totalTokens: 3,
    }),
  });
}

function fakeRunner(
  run: (input: RegistryWebModelRunInput) => Promise<RegistryWebModelRunResult>,
): RegistryWebModelRunner {
  return Object.freeze({
    profileId: "fake-profile",
    profileDigest: FAKE_PROFILE_DIGEST,
    run,
  });
}

function scenarioRequest(
  server: RegistryWebServer,
): Promise<Readonly<{ readonly status: number; readonly body: string }>> {
  const body = JSON.stringify({
    displayName: "Message Service Fixture Agent",
    sessionTitle: "Message Service Fixture Session",
  });
  return new Promise((resolve, reject) => {
    const request = http.request({
      hostname: server.bindIp,
      port: server.port,
      method: "POST",
      path: "/api/scenarios",
      headers: {
        Host: server.expectedHost,
        Authorization: `Bearer ${server.controlToken}`,
        Origin: server.origin,
        "Content-Type": "application/json",
        "Content-Length": String(Buffer.byteLength(body)),
      },
    }, (response) => {
      const chunks: Buffer[] = [];
      response.on("data", (chunk: Buffer) => chunks.push(chunk));
      response.on("end", () => resolve(Object.freeze({
        status: response.statusCode ?? 0,
        body: Buffer.concat(chunks).toString("utf8"),
      })));
    });
    request.on("error", reject);
    request.end(body);
  });
}

async function webJson(
  server: RegistryWebServer,
  path: string,
  options: Readonly<{ readonly method?: "GET" | "POST"; readonly body?: unknown }> = {},
): Promise<Readonly<{ readonly status: number; readonly data: unknown }>> {
  const method = options.method ?? "GET";
  const headers: Record<string, string> = {
    Accept: "application/json",
    Authorization: `Bearer ${server.controlToken}`,
  };
  let body: string | undefined;
  if (options.body !== undefined) {
    body = JSON.stringify(options.body);
    headers.Origin = server.origin;
    headers["Content-Type"] = "application/json";
  }
  const response = await fetch(`${server.origin}${path}`, {
    method,
    headers,
    body,
    redirect: "error",
  });
  return Object.freeze({
    status: response.status,
    data: await response.json() as unknown,
  });
}

interface SseEvent {
  readonly event: string;
  readonly data: unknown;
}

class TestSseReader {
  readonly #reader: ReadableStreamDefaultReader<Uint8Array>;
  readonly #decoder = new TextDecoder();
  #buffer = "";

  constructor(response: Response) {
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /^text\/event-stream/u);
    assert.notEqual(response.body, null);
    this.#reader = response.body!.getReader();
  }

  async next(): Promise<SseEvent> {
    for (;;) {
      const boundary = this.#buffer.indexOf("\n\n");
      if (boundary >= 0) {
        const frame = this.#buffer.slice(0, boundary);
        this.#buffer = this.#buffer.slice(boundary + 2);
        if (frame.startsWith(":")) continue;
        const lines = frame.split("\n");
        const eventLine = lines.find((line) => line.startsWith("event: "));
        const dataLine = lines.find((line) => line.startsWith("data: "));
        assert.notEqual(eventLine, undefined, frame);
        assert.notEqual(dataLine, undefined, frame);
        return Object.freeze({
          event: eventLine!.slice(7),
          data: JSON.parse(dataLine!.slice(6)) as unknown,
        });
      }
      const chunk = await this.#reader.read();
      assert.equal(chunk.done, false, "SSE stream closed before the expected event");
      this.#buffer += this.#decoder.decode(chunk.value, { stream: true }).replaceAll("\r\n", "\n");
    }
  }

  async close(): Promise<void> {
    await this.#reader.cancel();
  }
}

async function openSse(
  server: RegistryWebServer,
  selector: RegistryWebMessageSelector,
): Promise<TestSseReader> {
  const query = new URLSearchParams({
    conversationId: selector.conversationId,
    agentId: selector.agentId,
  });
  const response = await fetch(
    `${server.origin}/api/sessions/${selector.sessionId}/events?${query.toString()}`,
    {
      headers: {
        Accept: "text/event-stream",
        Authorization: `Bearer ${server.controlToken}`,
      },
      redirect: "error",
    },
  );
  return new TestSseReader(response);
}

function provisionalPayload(event: SseEvent): Record<string, unknown> | null {
  assert.equal(typeof event.data, "object");
  assert.notEqual(event.data, null);
  const envelope = event.data as { readonly authority?: unknown; readonly payload?: unknown };
  assert.equal(envelope.authority, "PROVISIONAL");
  if (envelope.payload === null) return null;
  assert.equal(typeof envelope.payload, "object");
  assert.notEqual(envelope.payload, null);
  return envelope.payload as Record<string, unknown>;
}

async function scenarioFixture(): Promise<ScenarioFixture> {
  const parent = mkdtempSync(join(tmpdir(), "registry-web-message-service-"));
  chmodSync(parent, 0o700);
  const preview = startRegistryAdminPolicyV12DevPreview({
    stateRoot: join(parent, "state"),
  });
  let server: RegistryWebServer | null = null;
  try {
    server = await startRegistryWebServer({
      runtime: preview.runtime,
      requestContext: preview.request,
      serviceContext: preview.service,
      previewRoleSubjectIssuer: preview.context.issuer,
      previewRoleSubjectId: preview.context.roleSubjectId,
      identityExpiresAtMs: preview.expiresAtMs,
      messageCapability: SCENARIO_SETUP_MESSAGE_CAPABILITY,
      bindIp: "127.0.0.1",
      port: 0,
      controlTokenBytes: new Uint8Array(TOKEN_BYTES),
    });
    const response = await scenarioRequest(server);
    assert.equal(response.status, 201, response.body);
    const envelope = JSON.parse(response.body) as {
      readonly ok: true;
      readonly data: {
        readonly agentId: string;
        readonly conversationId: string;
        readonly sessionId: string;
      };
    };
    const publication = readScenarioPublicationFacts(preview, envelope.data.agentId);
    return Object.freeze({
      preview,
      selector: Object.freeze({
        conversationId: envelope.data.conversationId,
        agentId: envelope.data.agentId,
        sessionId: envelope.data.sessionId,
      }),
      toolVersionId: publication.toolVersionId,
      skillVersionId: publication.skillVersionId,
      agentRowVersion: publication.agentRowVersion,
    });
  } catch (error) {
    await preview.shutdown();
    throw error;
  } finally {
    if (server !== null) await server.close();
  }
}

async function additionalSessionSelectors(
  fixture: ScenarioFixture,
  count: number,
): Promise<RegistryWebMessageSelector[]> {
  const selectors: RegistryWebMessageSelector[] = [fixture.selector];
  for (let index = 1; index < count; index += 1) {
    const input: RegistryCreateSessionInputV12 = Object.freeze({
      conversationId: fixture.selector.conversationId,
      agentId: fixture.selector.agentId,
      title: `Message capacity Session ${index}`,
    });
    const prepared = fixture.preview.runtime.registryWriter.prepareCreateSession(
      fixture.preview.request,
      fixture.preview.service,
      input,
    );
    const session = await fixture.preview.runtime.registryWriter.commitCreateSession(
      fixture.preview.request,
      fixture.preview.service,
      input,
      prepared.operationHandle,
    );
    selectors.push(Object.freeze({
      conversationId: fixture.selector.conversationId,
      agentId: fixture.selector.agentId,
      sessionId: session.sessionId,
    }));
  }
  return selectors;
}

async function waitForSettledTurns(
  service: RegistryWebMessageService,
  selectors: readonly RegistryWebMessageSelector[],
): Promise<void> {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const snapshots = await Promise.all(
      selectors.map((selector) => service.listCommittedTranscript(selector)),
    );
    if (snapshots.every((snapshot) => snapshot.activeTurn === null)) return;
    await new Promise<void>((resolve) => setImmediate(resolve));
  }
  assert.fail("provider Turns did not settle within the test bound");
}

function event(value: IteratorResult<RegistryWebMessageJsonValue>): Record<string, unknown> {
  assert.equal(value.done, false);
  assert.equal(typeof value.value, "object");
  assert.notEqual(value.value, null);
  assert.equal(Array.isArray(value.value), false);
  return { ...(value.value as Record<string, unknown>) };
}

const FAILURE_TRIGGER = "registry_web_test_fail_terminal_update";

function installTerminalFailureTrigger(
  databasePath: string,
  failureCode: "MODEL_FAILED" | "RUNTIME_SHUTDOWN",
): void {
  const database = new DatabaseSync(databasePath, { allowExtension: false });
  try {
    database.exec(
      `CREATE TRIGGER ${FAILURE_TRIGGER}
       BEFORE UPDATE OF status ON preview_v12_model_only_turns
       WHEN NEW.status = 'ABORTED' AND NEW.failure_code = '${failureCode}'
       BEGIN
         SELECT RAISE(ABORT, 'injected terminal update failure');
       END`,
    );
  } finally {
    database.close();
  }
}

function removeTerminalFailureTrigger(databasePath: string): void {
  const database = new DatabaseSync(databasePath, { allowExtension: false });
  try {
    database.exec(`DROP TRIGGER IF EXISTS ${FAILURE_TRIGGER}`);
  } finally {
    database.close();
  }
}

test("model-only service commits durable transcript after provisional streaming", async () => {
  const fixture = await scenarioFixture();
  const entered = deferred<RegistryWebModelRunInput>();
  const release = deferred();
  let service: RegistryWebMessageService | null = null;
  const streamAbort = new AbortController();
  try {
    service = startRegistryWebMessageService({
      runtime: fixture.preview.runtime,
      requestContext: fixture.preview.request,
      registryDatabasePath: fixture.preview.databasePath,
      modelRunner: fakeRunner(async (input) => {
        entered.resolve(input);
        await release.promise;
        input.onTextDelta("Hello ");
        input.onTextDelta("Boss");
        return fakeResult("Hello Boss");
      }),
    });
    assert.equal(statSync(service.sidecarDatabasePath).mode & 0o7777, 0o600);

    const iterator = service.subscribeTurn(
      fixture.selector,
      streamAbort.signal,
    )[Symbol.asyncIterator]();
    assert.deepEqual(event(await iterator.next()), { type: "ready" });

    const prepared = await service.prepareMessage({
      ...fixture.selector,
      text: "Say hello",
    });
    assert.ok(prepared.expiresAtMs > BigInt(Date.now()));
    const delivered = await service.deliverMessage({
      ...fixture.selector,
      deliveryHandle: prepared.deliveryHandle,
    });
    const captured = await entered.promise;
    assert.deepEqual(event(await iterator.next()), {
      type: "turn_started",
      turnId: delivered.turnId,
    });

    const running = await service.listCommittedTranscript(fixture.selector);
    assert.equal(running.messages.length, 1);
    assert.equal(running.messages[0]?.role, "user");
    assert.equal(running.messages[0]?.text, "Say hello");
    assert.equal(running.messages[0]?.durable, true);
    assert.equal(running.activeTurn?.turnId, delivered.turnId);
    assert.equal(running.activeTurn?.userMessageId, running.messages[0]?.id);

    assert.match(captured.systemPrompt, /no tools, skills, sandbox, workspace/i);
    assert.deepEqual(captured.history.map((message) => [message.role, message.text]), [
      ["user", "Say hello"],
    ]);
    release.resolve();

    assert.deepEqual(event(await iterator.next()), {
      type: "assistant_delta",
      turnId: delivered.turnId,
      messageId: `provisional:${delivered.turnId}`,
      delta: "Hello ",
    });
    assert.deepEqual(event(await iterator.next()), {
      type: "assistant_delta",
      turnId: delivered.turnId,
      messageId: `provisional:${delivered.turnId}`,
      delta: "Boss",
    });
    const committedEvent = event(await iterator.next());
    assert.equal(committedEvent.type, "turn_committed");
    assert.equal(committedEvent.turnId, delivered.turnId);

    const committed = await service.listCommittedTranscript(fixture.selector);
    assert.equal(committed.activeTurn, null);
    assert.deepEqual(committed.messages.map((message) => [message.role, message.text]), [
      ["user", "Say hello"],
      ["assistant", "Hello Boss"],
    ]);
    assert.equal(
      committedEvent.assistantMessageId,
      committed.messages[1]?.id,
      "terminal event must name the re-read durable assistant row",
    );
    await assert.rejects(
      service.abortTurn({ ...fixture.selector, turnId: delivered.turnId }),
      (error: unknown) =>
        error instanceof RegistryWebMessageCapabilityError &&
        error.code === "CONFLICT",
    );
    await assert.rejects(
      service.deliverMessage({
        ...fixture.selector,
        deliveryHandle: prepared.deliveryHandle,
      }),
      (error: unknown) =>
        error instanceof RegistryWebMessageCapabilityError &&
        error.code === "HANDLE_REPLAY",
    );
    await iterator.return?.();
  } finally {
    streamAbort.abort();
    if (service !== null) await service.close();
    await fixture.preview.shutdown();
  }
});

test("a committed Turn waits for Transcript reread and reconciles without a false failure", async () => {
  const fixture = await scenarioFixture();
  const streamAbort = new AbortController();
  let service: RegistryWebMessageService | null = null;
  let failNextTranscriptRead = false;
  let runnerCalls = 0;
  const originalPrepare = DatabaseSync.prototype.prepare;
  DatabaseSync.prototype.prepare = function prepare(sql: string) {
    if (
      failNextTranscriptRead &&
      sql.includes("ORDER BY entry.sequence ASC")
    ) {
      failNextTranscriptRead = false;
      throw new Error("injected one-shot authoritative Transcript read failure");
    }
    return originalPrepare.call(this, sql);
  };
  try {
    service = startRegistryWebMessageService({
      runtime: fixture.preview.runtime,
      requestContext: fixture.preview.request,
      registryDatabasePath: fixture.preview.databasePath,
      modelRunner: fakeRunner(async () => {
        runnerCalls += 1;
        if (runnerCalls === 1) failNextTranscriptRead = true;
        return fakeResult(`durable answer ${runnerCalls}`);
      }),
    });
    const iterator = service.subscribeTurn(
      fixture.selector,
      streamAbort.signal,
    )[Symbol.asyncIterator]();
    assert.deepEqual(event(await iterator.next()), { type: "ready" });

    const firstPrepared = await service.prepareMessage({
      ...fixture.selector,
      text: "commit before the first Transcript reread",
    });
    const first = await service.deliverMessage({
      ...fixture.selector,
      deliveryHandle: firstPrepared.deliveryHandle,
    });
    assert.deepEqual(event(await iterator.next()), {
      type: "turn_started",
      turnId: first.turnId,
    });
    await new Promise<void>((resolve) => setImmediate(resolve));
    await new Promise<void>((resolve) => setImmediate(resolve));
    assert.equal(failNextTranscriptRead, false);

    const retained = await service.prepareMessage({
      ...fixture.selector,
      text: "the retained slot must reject delivery",
    });
    await assert.rejects(
      service.deliverMessage({
        ...fixture.selector,
        deliveryHandle: retained.deliveryHandle,
      }),
      (error: unknown) =>
        error instanceof RegistryWebMessageCapabilityError && error.code === "BUSY",
    );

    const pendingTerminal = iterator.next();
    const beforeReconcile = await Promise.race([
      pendingTerminal.then(() => "event" as const),
      new Promise<"pending">((resolve) => setTimeout(() => resolve("pending"), 20)),
    ]);
    assert.equal(beforeReconcile, "pending", "no terminal may precede the Transcript reread");

    const committed = await service.listCommittedTranscript(fixture.selector);
    const committedAssistant = committed.messages.find((message) =>
      message.turnId === first.turnId && message.role === "assistant"
    );
    assert.ok(committedAssistant);
    assert.equal(committed.activeTurn, null);
    assert.deepEqual(event(await pendingTerminal), {
      type: "turn_committed",
      turnId: first.turnId,
      assistantMessageId: committedAssistant.id,
    });

    const second = await service.deliverMessage({
      ...fixture.selector,
      deliveryHandle: retained.deliveryHandle,
    });
    assert.deepEqual(event(await iterator.next()), {
      type: "turn_started",
      turnId: second.turnId,
    });
    assert.equal(event(await iterator.next()).type, "turn_committed");
    assert.equal((await service.listCommittedTranscript(fixture.selector)).activeTurn, null);
    await iterator.return?.();
  } finally {
    DatabaseSync.prototype.prepare = originalPrepare;
    streamAbort.abort();
    if (service !== null) await service.close();
    await fixture.preview.shutdown();
  }
});

test("operator abort durably fences a running fake model and clears activeTurn", async () => {
  const fixture = await scenarioFixture();
  const entered = deferred();
  let service: RegistryWebMessageService | null = null;
  const streamAbort = new AbortController();
  try {
    service = startRegistryWebMessageService({
      runtime: fixture.preview.runtime,
      requestContext: fixture.preview.request,
      registryDatabasePath: fixture.preview.databasePath,
      modelRunner: fakeRunner(async (input) => {
        entered.resolve();
        return await new Promise<RegistryWebModelRunResult>((_resolve, reject) => {
          const aborted = () => reject(new RegistryWebModelRunnerError(
            "ABORTED",
            "fake model observed cancellation",
          ));
          if (input.signal.aborted) aborted();
          else input.signal.addEventListener("abort", aborted, { once: true });
        });
      }),
    });
    const iterator = service.subscribeTurn(
      fixture.selector,
      streamAbort.signal,
    )[Symbol.asyncIterator]();
    assert.deepEqual(event(await iterator.next()), { type: "ready" });
    const prepared = await service.prepareMessage({
      ...fixture.selector,
      text: "Wait until cancelled",
    });
    const delivered = await service.deliverMessage({
      ...fixture.selector,
      deliveryHandle: prepared.deliveryHandle,
    });
    await entered.promise;
    assert.equal(event(await iterator.next()).type, "turn_started");

    const result = await service.abortTurn({
      ...fixture.selector,
      turnId: delivered.turnId,
    });
    assert.deepEqual({ ...result }, { turnId: delivered.turnId });
    assert.deepEqual(event(await iterator.next()), {
      type: "turn_aborted",
      turnId: delivered.turnId,
    });
    const transcript = await service.listCommittedTranscript(fixture.selector);
    assert.equal(transcript.activeTurn, null);
    assert.deepEqual(transcript.messages.map((message) => [message.role, message.text]), [
      ["user", "Wait until cancelled"],
    ]);
    await iterator.return?.();
  } finally {
    streamAbort.abort();
    if (service !== null) await service.close();
    await fixture.preview.shutdown();
  }
});

test("aborted provider work retains its Session/global slot until the provider settles", async () => {
  const fixture = await scenarioFixture();
  const entered = deferred();
  const release = deferred<RegistryWebModelRunResult>();
  let service: RegistryWebMessageService | null = null;
  try {
    service = startRegistryWebMessageService({
      runtime: fixture.preview.runtime,
      requestContext: fixture.preview.request,
      registryDatabasePath: fixture.preview.databasePath,
      modelRunner: fakeRunner(async () => {
        entered.resolve();
        return await release.promise;
      }),
    });
    const firstPrepared = await service.prepareMessage({
      ...fixture.selector,
      text: "first provider call",
    });
    const first = await service.deliverMessage({
      ...fixture.selector,
      deliveryHandle: firstPrepared.deliveryHandle,
    });
    await entered.promise;
    await service.abortTurn({ ...fixture.selector, turnId: first.turnId });

    const secondPrepared = await service.prepareMessage({
      ...fixture.selector,
      text: "must wait for provider settlement",
    });
    await assert.rejects(
      service.deliverMessage({
        ...fixture.selector,
        deliveryHandle: secondPrepared.deliveryHandle,
      }),
      (error: unknown) =>
        error instanceof RegistryWebMessageCapabilityError && error.code === "BUSY",
    );
    release.resolve(fakeResult("late output must not commit"));
  } finally {
    if (service !== null) await service.close();
    await fixture.preview.shutdown();
  }
});

test("provider failure publishes one failed event and retains only the admitted user", async () => {
  const fixture = await scenarioFixture();
  const streamAbort = new AbortController();
  let service: RegistryWebMessageService | null = null;
  try {
    service = startRegistryWebMessageService({
      runtime: fixture.preview.runtime,
      requestContext: fixture.preview.request,
      registryDatabasePath: fixture.preview.databasePath,
      modelRunner: fakeRunner(async () => {
        throw new RegistryWebModelRunnerError("PROVIDER_FAILED", "fixture failure");
      }),
    });
    const iterator = service.subscribeTurn(
      fixture.selector,
      streamAbort.signal,
    )[Symbol.asyncIterator]();
    assert.equal(event(await iterator.next()).type, "ready");
    const prepared = await service.prepareMessage({
      ...fixture.selector,
      text: "provider failure",
    });
    const delivered = await service.deliverMessage({
      ...fixture.selector,
      deliveryHandle: prepared.deliveryHandle,
    });
    assert.deepEqual(event(await iterator.next()), {
      type: "turn_started",
      turnId: delivered.turnId,
    });
    assert.deepEqual(event(await iterator.next()), {
      type: "turn_failed",
      turnId: delivered.turnId,
      code: "MODEL_FAILED",
    });
    const transcript = await service.listCommittedTranscript(fixture.selector);
    assert.equal(transcript.activeTurn, null);
    assert.deepEqual(transcript.messages.map((message) => [message.role, message.text]), [
      ["user", "provider failure"],
    ]);
    await iterator.return?.();
  } finally {
    streamAbort.abort();
    if (service !== null) await service.close();
    await fixture.preview.shutdown();
  }
});

test("an unconfirmed durable failure stays active until an explicit abort succeeds", async () => {
  const fixture = await scenarioFixture();
  const firstEntered = deferred();
  const releaseFirst = deferred<RegistryWebModelRunResult>();
  const streamAbort = new AbortController();
  let service: RegistryWebMessageService | null = null;
  let triggerInstalled = false;
  let calls = 0;
  try {
    service = startRegistryWebMessageService({
      runtime: fixture.preview.runtime,
      requestContext: fixture.preview.request,
      registryDatabasePath: fixture.preview.databasePath,
      modelRunner: fakeRunner(async () => {
        calls += 1;
        if (calls === 1) {
          firstEntered.resolve();
          return await releaseFirst.promise;
        }
        return fakeResult("recovered after explicit abort");
      }),
    });
    const iterator = service.subscribeTurn(
      fixture.selector,
      streamAbort.signal,
    )[Symbol.asyncIterator]();
    assert.equal(event(await iterator.next()).type, "ready");
    const prepared = await service.prepareMessage({
      ...fixture.selector,
      text: "retain unknown durable state",
    });
    const delivered = await service.deliverMessage({
      ...fixture.selector,
      deliveryHandle: prepared.deliveryHandle,
    });
    await firstEntered.promise;
    assert.deepEqual(event(await iterator.next()), {
      type: "turn_started",
      turnId: delivered.turnId,
    });

    installTerminalFailureTrigger(service.sidecarDatabasePath, "MODEL_FAILED");
    triggerInstalled = true;
    releaseFirst.reject(new RegistryWebModelRunnerError(
      "PROVIDER_FAILED",
      "injected provider failure",
    ));
    await new Promise<void>((resolve) => setImmediate(resolve));
    await new Promise<void>((resolve) => setImmediate(resolve));

    const uncertain = await service.listCommittedTranscript(fixture.selector);
    assert.equal(uncertain.activeTurn?.turnId, delivered.turnId);
    assert.deepEqual(uncertain.messages.map((message) => [message.role, message.text]), [
      ["user", "retain unknown durable state"],
    ]);
    const pendingTerminal = iterator.next();
    const beforeRecovery = await Promise.race([
      pendingTerminal.then(() => "event" as const),
      new Promise<"pending">((resolve) => setTimeout(() => resolve("pending"), 20)),
    ]);
    assert.equal(beforeRecovery, "pending", "unknown durability must not emit a terminal event");

    removeTerminalFailureTrigger(service.sidecarDatabasePath);
    triggerInstalled = false;
    await service.abortTurn({ ...fixture.selector, turnId: delivered.turnId });
    assert.deepEqual(event(await pendingTerminal), {
      type: "turn_aborted",
      turnId: delivered.turnId,
    });
    assert.equal((await service.listCommittedTranscript(fixture.selector)).activeTurn, null);

    const recoveredPrepared = await service.prepareMessage({
      ...fixture.selector,
      text: "slot is reusable after recovery",
    });
    const recovered = await service.deliverMessage({
      ...fixture.selector,
      deliveryHandle: recoveredPrepared.deliveryHandle,
    });
    assert.deepEqual(event(await iterator.next()), {
      type: "turn_started",
      turnId: recovered.turnId,
    });
    assert.equal(event(await iterator.next()).type, "turn_committed");
    assert.equal((await service.listCommittedTranscript(fixture.selector)).activeTurn, null);
    await iterator.return?.();
  } finally {
    if (triggerInstalled && service !== null) {
      removeTerminalFailureTrigger(service.sidecarDatabasePath);
    }
    streamAbort.abort();
    if (service !== null) await service.close();
    await fixture.preview.shutdown();
  }
});

test("prepared handles and SSE subscribers have fixed per-Session caps", async () => {
  const fixture = await scenarioFixture();
  let service: RegistryWebMessageService | null = null;
  const controllers = [new AbortController(), new AbortController()];
  try {
    service = startRegistryWebMessageService({
      runtime: fixture.preview.runtime,
      requestContext: fixture.preview.request,
      registryDatabasePath: fixture.preview.databasePath,
      modelRunner: fakeRunner(async () => fakeResult("unused")),
    });
    for (let index = 0; index < 8; index += 1) {
      await service.prepareMessage({ ...fixture.selector, text: `prepared-${index}` });
    }
    await assert.rejects(
      service.prepareMessage({ ...fixture.selector, text: "prepared-over-cap" }),
      (error: unknown) =>
        error instanceof RegistryWebMessageCapabilityError && error.code === "BUSY",
    );

    const first = service.subscribeTurn(fixture.selector, controllers[0]!.signal);
    const second = service.subscribeTurn(fixture.selector, controllers[1]!.signal);
    assert.throws(
      () => service!.subscribeTurn(fixture.selector, new AbortController().signal),
      (error: unknown) =>
        error instanceof RegistryWebMessageCapabilityError && error.code === "BUSY",
    );
    await first[Symbol.asyncIterator]().return?.();
    await second[Symbol.asyncIterator]().return?.();
  } finally {
    for (const controller of controllers) controller.abort();
    if (service !== null) await service.close();
    await fixture.preview.shutdown();
  }
});

test("prepared bindings and SSE subscribers enforce their global caps", async () => {
  const fixture = await scenarioFixture();
  let service: RegistryWebMessageService | null = null;
  const controllers: AbortController[] = [];
  try {
    const selectors = await additionalSessionSelectors(fixture, 9);
    service = startRegistryWebMessageService({
      runtime: fixture.preview.runtime,
      requestContext: fixture.preview.request,
      registryDatabasePath: fixture.preview.databasePath,
      modelRunner: fakeRunner(async () => fakeResult("unused")),
    });
    for (const selector of selectors.slice(0, 8)) {
      for (let index = 0; index < 8; index += 1) {
        await service.prepareMessage({ ...selector, text: `global-binding-${index}` });
      }
    }
    await assert.rejects(
      service.prepareMessage({ ...selectors[8]!, text: "global-binding-over-cap" }),
      (error: unknown) =>
        error instanceof RegistryWebMessageCapabilityError && error.code === "BUSY",
    );

    for (const selector of selectors.slice(0, 8)) {
      for (let index = 0; index < 2; index += 1) {
        const controller = new AbortController();
        controllers.push(controller);
        service.subscribeTurn(selector, controller.signal);
      }
    }
    assert.throws(
      () => service!.subscribeTurn(selectors[8]!, new AbortController().signal),
      (error: unknown) =>
        error instanceof RegistryWebMessageCapabilityError && error.code === "BUSY",
    );
  } finally {
    for (const controller of controllers) controller.abort();
    if (service !== null) await service.close();
    await fixture.preview.shutdown();
  }
});

test("the fifth provider task is rejected globally until one of four tasks settles", async () => {
  const fixture = await scenarioFixture();
  const fourEntered = deferred();
  const release = deferred<RegistryWebModelRunResult>();
  let entered = 0;
  let service: RegistryWebMessageService | null = null;
  try {
    const selectors = await additionalSessionSelectors(fixture, 5);
    service = startRegistryWebMessageService({
      runtime: fixture.preview.runtime,
      requestContext: fixture.preview.request,
      registryDatabasePath: fixture.preview.databasePath,
      modelRunner: fakeRunner(async () => {
        entered += 1;
        if (entered === 4) fourEntered.resolve();
        return await release.promise;
      }),
    });
    for (const [index, selector] of selectors.slice(0, 4).entries()) {
      const prepared = await service.prepareMessage({ ...selector, text: `provider-${index}` });
      await service.deliverMessage({ ...selector, deliveryHandle: prepared.deliveryHandle });
    }
    await fourEntered.promise;
    const fifthPrepared = await service.prepareMessage({
      ...selectors[4]!,
      text: "provider-over-global-cap",
    });
    await assert.rejects(
      service.deliverMessage({
        ...selectors[4]!,
        deliveryHandle: fifthPrepared.deliveryHandle,
      }),
      (error: unknown) =>
        error instanceof RegistryWebMessageCapabilityError && error.code === "BUSY",
    );

    release.resolve(fakeResult("provider settled"));
    await waitForSettledTurns(service, selectors.slice(0, 4));
    const fifth = await service.deliverMessage({
      ...selectors[4]!,
      deliveryHandle: fifthPrepared.deliveryHandle,
    });
    assert.match(fifth.turnId, /^pmt_/u);
    await waitForSettledTurns(service, [selectors[4]!]);
  } finally {
    if (service !== null) await service.close();
    await fixture.preview.shutdown();
  }
});

test("slow SSE consumers are closed at both event-count and byte backlog caps", async () => {
  const fixture = await scenarioFixture();
  const countEmitted = deferred();
  const bytesEmitted = deferred();
  const controllers = [new AbortController(), new AbortController()];
  let service: RegistryWebMessageService | null = null;
  try {
    const selectors = await additionalSessionSelectors(fixture, 2);
    service = startRegistryWebMessageService({
      runtime: fixture.preview.runtime,
      requestContext: fixture.preview.request,
      registryDatabasePath: fixture.preview.databasePath,
      modelRunner: fakeRunner(async (input) => {
        const prompt = input.history.at(-1)?.text;
        if (prompt === "overflow-events") {
          for (let index = 0; index < 1_025; index += 1) input.onTextDelta("x");
          countEmitted.resolve();
        } else {
          for (let index = 0; index < 8; index += 1) {
            input.onTextDelta("x".repeat(64 * 1_024));
          }
          bytesEmitted.resolve();
        }
        return fakeResult("bounded result");
      }),
    });
    const countIterator = service.subscribeTurn(
      selectors[0]!,
      controllers[0]!.signal,
    )[Symbol.asyncIterator]();
    const bytesIterator = service.subscribeTurn(
      selectors[1]!,
      controllers[1]!.signal,
    )[Symbol.asyncIterator]();

    for (const [selector, text] of [
      [selectors[0]!, "overflow-events"],
      [selectors[1]!, "overflow-bytes"],
    ] as const) {
      const prepared = await service.prepareMessage({ ...selector, text });
      await service.deliverMessage({ ...selector, deliveryHandle: prepared.deliveryHandle });
    }
    await Promise.all([countEmitted.promise, bytesEmitted.promise]);
    assert.equal((await countIterator.next()).done, true);
    assert.equal((await bytesIterator.next()).done, true);
  } finally {
    for (const controller of controllers) controller.abort();
    if (service !== null) await service.close();
    await fixture.preview.shutdown();
  }
});

test("grant revocation after prepare denies delivery before user durability or model work", async () => {
  const fixture = await scenarioFixture();
  let modelCalls = 0;
  let service: RegistryWebMessageService | null = null;
  try {
    service = startRegistryWebMessageService({
      runtime: fixture.preview.runtime,
      requestContext: fixture.preview.request,
      registryDatabasePath: fixture.preview.databasePath,
      modelRunner: fakeRunner(async () => {
        modelCalls += 1;
        return fakeResult("must not run");
      }),
    });
    const preparedMessage = await service.prepareMessage({
      ...fixture.selector,
      text: "revoke before delivery",
    });
    const revoke: RegistrySetInteractionActionGrantInputV12 = Object.freeze({
      conversationId: fixture.selector.conversationId,
      agentId: fixture.selector.agentId,
      targetAction: "SESSION_MESSAGE",
      subjectKind: "ROLE",
      subjectIssuer: fixture.preview.context.issuer,
      subjectId: fixture.preview.context.roleSubjectId,
      desiredStatus: "REVOKED",
      expectedRevision: "1",
    });
    const preparedRevoke = fixture.preview.runtime.registryWriter.prepareSetInteractionActionGrant(
      fixture.preview.request,
      fixture.preview.service,
      revoke,
    );
    fixture.preview.runtime.registryWriter.commitSetInteractionActionGrant(
      fixture.preview.request,
      fixture.preview.service,
      revoke,
      preparedRevoke.operationHandle,
    );

    await assert.rejects(
      service.deliverMessage({
        ...fixture.selector,
        deliveryHandle: preparedMessage.deliveryHandle,
      }),
      (error: unknown) =>
        error instanceof RegistryWebMessageCapabilityError && error.code === "FORBIDDEN",
    );
    assert.equal(modelCalls, 0);
    await assert.rejects(
      service.listCommittedTranscript(fixture.selector),
      (error: unknown) =>
        error instanceof RegistryWebMessageCapabilityError && error.code === "FORBIDDEN",
    );
    const sidecar = new DatabaseSync(service.sidecarDatabasePath, {
      readOnly: true,
      allowExtension: false,
    });
    try {
      const row = sidecar.prepare(
        "SELECT count(*) AS count FROM preview_v12_model_only_transcript_entries",
      ).get() as { readonly count: number };
      assert.equal(row.count, 0);
    } finally {
      sidecar.close();
    }
  } finally {
    if (service !== null) await service.close();
    await fixture.preview.shutdown();
  }
});

test("service rejects a Session frozen to a non-zero Tool/Skill configuration", async () => {
  const fixture = await scenarioFixture();
  let service: RegistryWebMessageService | null = null;
  try {
    const configuration: AgentConfigurationV1 = Object.freeze({
      prompt: "This configuration is intentionally ineligible for model-only messaging.",
      tools: Object.freeze({
        builtins: Object.freeze([]),
        manifests: Object.freeze([fixture.toolVersionId as ToolManifestVersionId]),
      }),
      skills: Object.freeze([fixture.skillVersionId as SkillVersionId]),
      policy: Object.freeze({
        tenantNetworkEgress: "none",
        credentialProjection: "none",
        privilegedExternalEffects: "none",
        agentInvocation: "none",
      }),
    });
    const publication: RegistryPublishAgentConfigurationInputV12 = Object.freeze({
      agentId: fixture.selector.agentId,
      expectedAgentRowVersion: fixture.agentRowVersion,
      configuration,
    });
    const preparedPublication =
      fixture.preview.runtime.configurationWriter.preparePublishAgentConfigurationV2(
        fixture.preview.request,
        fixture.preview.service,
        publication,
      );
    fixture.preview.runtime.configurationWriter.commitPublishAgentConfigurationV2(
      fixture.preview.request,
      fixture.preview.service,
      publication,
      preparedPublication.operationHandle,
    );

    const sessionInput: RegistryCreateSessionInputV12 = Object.freeze({
      conversationId: fixture.selector.conversationId,
      agentId: fixture.selector.agentId,
      title: "Ineligible Tool Skill Session",
    });
    const preparedSession = fixture.preview.runtime.registryWriter.prepareCreateSession(
      fixture.preview.request,
      fixture.preview.service,
      sessionInput,
    );
    const session = await fixture.preview.runtime.registryWriter.commitCreateSession(
      fixture.preview.request,
      fixture.preview.service,
      sessionInput,
      preparedSession.operationHandle,
    );
    const selector = Object.freeze({
      conversationId: fixture.selector.conversationId,
      agentId: fixture.selector.agentId,
      sessionId: session.sessionId,
    });
    service = startRegistryWebMessageService({
      runtime: fixture.preview.runtime,
      requestContext: fixture.preview.request,
      registryDatabasePath: fixture.preview.databasePath,
      modelRunner: fakeRunner(async () => fakeResult("must not run")),
    });
    await assert.rejects(
      service.prepareMessage({ ...selector, text: "reject this Session" }),
      (error: unknown) =>
        error instanceof RegistryWebMessageCapabilityError && error.code === "UNAVAILABLE",
    );
  } finally {
    if (service !== null) await service.close();
    await fixture.preview.shutdown();
  }
});

test("service shutdown durably classifies an active Turn as RUNTIME_SHUTDOWN", async () => {
  const fixture = await scenarioFixture();
  const entered = deferred();
  let service: RegistryWebMessageService | null = null;
  try {
    service = startRegistryWebMessageService({
      runtime: fixture.preview.runtime,
      requestContext: fixture.preview.request,
      registryDatabasePath: fixture.preview.databasePath,
      modelRunner: fakeRunner(async () => {
        entered.resolve();
        return await new Promise<RegistryWebModelRunResult>(() => {});
      }),
    });
    const prepared = await service.prepareMessage({
      ...fixture.selector,
      text: "Remain active until shutdown",
    });
    const delivered = await service.deliverMessage({
      ...fixture.selector,
      deliveryHandle: prepared.deliveryHandle,
    });
    await entered.promise;
    const sidecarDatabasePath = service.sidecarDatabasePath;
    const closeStartedAt = performance.now();
    await service.close();
    assert.ok(performance.now() - closeStartedAt < 3_000, "close must bound an uncooperative provider");
    service = null;

    const existingOnly = pathToFileURL(sidecarDatabasePath);
    existingOnly.searchParams.set("mode", "ro");
    const database = new DatabaseSync(existingOnly, {
      readOnly: true,
      allowExtension: false,
    });
    try {
      const row = database.prepare(
        `SELECT status, failure_code
           FROM preview_v12_model_only_turns
          WHERE turn_id = ?`,
      ).get(delivered.turnId) as { readonly status: string; readonly failure_code: string };
      assert.equal(row.status, "ABORTED");
      assert.equal(row.failure_code, "RUNTIME_SHUTDOWN");
    } finally {
      database.close();
    }
  } finally {
    if (service !== null) await service.close();
    await fixture.preview.shutdown();
  }
});

test("service close retries a failed durable shutdown fence", async () => {
  const fixture = await scenarioFixture();
  const entered = deferred<AbortSignal>();
  const providerAborted = deferred();
  let service: RegistryWebMessageService | null = null;
  let triggerInstalled = false;
  try {
    service = startRegistryWebMessageService({
      runtime: fixture.preview.runtime,
      requestContext: fixture.preview.request,
      registryDatabasePath: fixture.preview.databasePath,
      modelRunner: fakeRunner(async (input) => {
        entered.resolve(input.signal);
        return await new Promise<RegistryWebModelRunResult>((_resolve, reject) => {
          const onAbort = (): void => {
            providerAborted.resolve();
            reject(new RegistryWebModelRunnerError("ABORTED", "shutdown retry aborted provider"));
          };
          if (input.signal.aborted) onAbort();
          else input.signal.addEventListener("abort", onAbort, { once: true });
        });
      }),
    });
    const prepared = await service.prepareMessage({
      ...fixture.selector,
      text: "retry durable shutdown fence",
    });
    const delivered = await service.deliverMessage({
      ...fixture.selector,
      deliveryHandle: prepared.deliveryHandle,
    });
    const providerSignal = await entered.promise;
    const sidecarDatabasePath = service.sidecarDatabasePath;
    installTerminalFailureTrigger(sidecarDatabasePath, "RUNTIME_SHUTDOWN");
    triggerInstalled = true;

    await assert.rejects(service.close());
    assert.equal(providerSignal.aborted, false, "provider cancellation must follow the durable fence");
    await assert.rejects(
      service.prepareMessage({ ...fixture.selector, text: "admission stays closed" }),
      (error: unknown) =>
        error instanceof RegistryWebMessageCapabilityError && error.code === "UNAVAILABLE",
    );

    removeTerminalFailureTrigger(sidecarDatabasePath);
    triggerInstalled = false;
    await service.close();
    await providerAborted.promise;
    service = null;

    const existingOnly = pathToFileURL(sidecarDatabasePath);
    existingOnly.searchParams.set("mode", "ro");
    const database = new DatabaseSync(existingOnly, {
      readOnly: true,
      allowExtension: false,
    });
    try {
      const row = database.prepare(
        `SELECT status, failure_code
           FROM preview_v12_model_only_turns
          WHERE turn_id = ?`,
      ).get(delivered.turnId) as { readonly status: string; readonly failure_code: string };
      assert.equal(row.status, "ABORTED");
      assert.equal(row.failure_code, "RUNTIME_SHUTDOWN");
    } finally {
      database.close();
    }
  } finally {
    if (triggerInstalled && service !== null) {
      removeTerminalFailureTrigger(service.sidecarDatabasePath);
    }
    if (service !== null) await service.close();
    await fixture.preview.shutdown();
  }
});

test("real preview + service + HTTP supports commit, reconnect, and abort", async () => {
  const parent = mkdtempSync(join(tmpdir(), "registry-web-message-http-e2e-"));
  chmodSync(parent, 0o700);
  const preview = startRegistryAdminPolicyV12DevPreview({ stateRoot: join(parent, "state") });
  let calls = 0;
  const secondEntered = deferred();
  const service = startRegistryWebMessageService({
    runtime: preview.runtime,
    requestContext: preview.request,
    registryDatabasePath: preview.databasePath,
    modelRunner: fakeRunner(async (input) => {
      calls += 1;
      if (calls === 1) {
        input.onTextDelta("HTTP provisional");
        return fakeResult("HTTP committed");
      }
      secondEntered.resolve();
      return await new Promise<RegistryWebModelRunResult>((_resolve, reject) => {
        const aborted = () => reject(new RegistryWebModelRunnerError(
          "ABORTED",
          "HTTP fixture observed cancellation",
        ));
        if (input.signal.aborted) aborted();
        else input.signal.addEventListener("abort", aborted, { once: true });
      });
    }),
  });
  let server: RegistryWebServer | null = null;
  let stream: TestSseReader | null = null;
  try {
    server = await startRegistryWebServer({
      runtime: preview.runtime,
      requestContext: preview.request,
      serviceContext: preview.service,
      previewRoleSubjectIssuer: preview.context.issuer,
      previewRoleSubjectId: preview.context.roleSubjectId,
      identityExpiresAtMs: preview.expiresAtMs,
      messageCapability: service,
      bindIp: "127.0.0.1",
      port: 0,
      controlTokenBytes: new Uint8Array(TOKEN_BYTES),
    });
    const scenario = await scenarioRequest(server);
    assert.equal(scenario.status, 201, scenario.body);
    const scenarioEnvelope = JSON.parse(scenario.body) as {
      readonly ok: true;
      readonly data: {
        readonly agentId: string;
        readonly conversationId: string;
        readonly sessionId: string;
      };
    };
    const selector = Object.freeze({
      conversationId: scenarioEnvelope.data.conversationId,
      agentId: scenarioEnvelope.data.agentId,
      sessionId: scenarioEnvelope.data.sessionId,
    });

    stream = await openSse(server, selector);
    const ready = await stream.next();
    assert.equal(ready.event, "ready");
    assert.equal(provisionalPayload(ready), null);

    const prepared = await webJson(
      server,
      `/api/sessions/${selector.sessionId}/message-intents`,
      {
        method: "POST",
        body: {
          conversationId: selector.conversationId,
          agentId: selector.agentId,
          text: "HTTP success path",
        },
      },
    );
    assert.equal(prepared.status, 201, JSON.stringify(prepared.data));
    const preparedEnvelope = prepared.data as {
      readonly ok: true;
      readonly data: { readonly deliveryHandle: string };
    };
    const delivered = await webJson(
      server,
      `/api/sessions/${selector.sessionId}/messages`,
      {
        method: "POST",
        body: {
          conversationId: selector.conversationId,
          agentId: selector.agentId,
          deliveryHandle: preparedEnvelope.data.deliveryHandle,
        },
      },
    );
    assert.equal(delivered.status, 202, JSON.stringify(delivered.data));
    const deliveredEnvelope = delivered.data as {
      readonly ok: true;
      readonly data: { readonly turnId: string };
    };
    const started = await stream.next();
    assert.equal(started.event, "turn_started");
    assert.equal(provisionalPayload(started)?.turnId, deliveredEnvelope.data.turnId);
    const delta = await stream.next();
    assert.equal(delta.event, "assistant_delta");
    assert.equal(provisionalPayload(delta)?.delta, "HTTP provisional");
    const committedEvent = await stream.next();
    assert.equal(committedEvent.event, "turn_committed");
    assert.equal(provisionalPayload(committedEvent)?.turnId, deliveredEnvelope.data.turnId);

    const selectorQuery = new URLSearchParams({
      conversationId: selector.conversationId,
      agentId: selector.agentId,
    });
    const transcriptPath = `/api/sessions/${selector.sessionId}/transcript?${selectorQuery.toString()}`;
    const transcript = await webJson(server, transcriptPath);
    assert.equal(transcript.status, 200, JSON.stringify(transcript.data));
    const transcriptEnvelope = transcript.data as {
      readonly ok: true;
      readonly data: {
        readonly messages: readonly { readonly role: string; readonly text: string }[];
        readonly activeTurn: unknown;
      };
    };
    assert.deepEqual(
      transcriptEnvelope.data.messages.map((message) => [message.role, message.text]),
      [["user", "HTTP success path"], ["assistant", "HTTP committed"]],
    );
    assert.equal(transcriptEnvelope.data.activeTurn, null);

    await stream.close();
    stream = await openSse(server, selector);
    assert.equal((await stream.next()).event, "ready");
    const afterReconnect = await webJson(server, transcriptPath);
    assert.deepEqual(afterReconnect.data, transcript.data);

    const secondPrepared = await webJson(
      server,
      `/api/sessions/${selector.sessionId}/message-intents`,
      {
        method: "POST",
        body: {
          conversationId: selector.conversationId,
          agentId: selector.agentId,
          text: "HTTP abort path",
        },
      },
    );
    const secondHandle = (secondPrepared.data as {
      readonly data: { readonly deliveryHandle: string };
    }).data.deliveryHandle;
    const secondDelivered = await webJson(
      server,
      `/api/sessions/${selector.sessionId}/messages`,
      {
        method: "POST",
        body: {
          conversationId: selector.conversationId,
          agentId: selector.agentId,
          deliveryHandle: secondHandle,
        },
      },
    );
    assert.equal(secondDelivered.status, 202, JSON.stringify(secondDelivered.data));
    const secondTurnId = (secondDelivered.data as {
      readonly data: { readonly turnId: string };
    }).data.turnId;
    await secondEntered.promise;
    assert.equal((await stream.next()).event, "turn_started");
    const aborted = await webJson(
      server,
      `/api/sessions/${selector.sessionId}/abort`,
      {
        method: "POST",
        body: {
          conversationId: selector.conversationId,
          agentId: selector.agentId,
          turnId: secondTurnId,
        },
      },
    );
    assert.equal(aborted.status, 202, JSON.stringify(aborted.data));
    assert.deepEqual(aborted.data, {
      ok: true,
      data: { turnId: secondTurnId, cancellation: "REQUESTED" },
    });
    const abortedEvent = await stream.next();
    assert.equal(abortedEvent.event, "turn_aborted");
    assert.equal(provisionalPayload(abortedEvent)?.turnId, secondTurnId);
    const finalTranscript = await webJson(server, transcriptPath);
    const finalData = (finalTranscript.data as {
      readonly data: {
        readonly messages: readonly { readonly role: string; readonly text: string }[];
        readonly activeTurn: unknown;
      };
    }).data;
    assert.deepEqual(finalData.messages.map((message) => [message.role, message.text]), [
      ["user", "HTTP success path"],
      ["assistant", "HTTP committed"],
      ["user", "HTTP abort path"],
    ]);
    assert.equal(finalData.activeTurn, null);
  } finally {
    if (stream !== null) await stream.close();
    if (server !== null) await server.close();
    await service.close();
    await preview.shutdown();
    rmSync(parent, { recursive: true, force: true });
  }
});
