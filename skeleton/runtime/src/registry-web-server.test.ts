import assert from "node:assert/strict";
import { chmodSync, mkdtempSync, rmSync } from "node:fs";
import * as http from "node:http";
import * as net from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import {
  startRegistryAdminPolicyV12DevPreview,
  type RegistryAdminPolicyV12DevPreview,
} from "./platform/registry-admin-policy-v12-dev-preview.ts";
import type {
  RegistryAdminPolicyV12ProductionRuntime,
} from "./platform/registry-admin-policy-v12-production-runtime.ts";
import {
  RegistryWriterErrorV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistryAuthenticatedServiceContextV12,
} from "./platform/registry-admin-policy-v12.ts";
import {
  parseRegistryWebBindIp,
  startRegistryWebServer,
  type RegistryWebServer,
} from "./registry-web-server.ts";
import type {
  RegistryWebAbortTurnInput,
  RegistryWebDeliverMessageInput,
  RegistryWebMessageCapability,
  RegistryWebMessageJsonValue,
  RegistryWebPrepareMessageInput,
  RegistryWebTranscriptInput,
  RegistryWebTurnStreamInput,
} from "./registry-web-message-adapter.ts";

const AGENT_ID = `agt_${"A".repeat(22)}`;
const CONVERSATION_ID = `cnv_${"C".repeat(22)}`;
const SESSION_ID = `ses_${"S".repeat(22)}`;
const TOOL_ID = `tmv_${"T".repeat(22)}`;
const SKILL_ID = `skv_${"K".repeat(22)}`;
const APPLICATION_ID = "registry-web-test";
const INSTALLATION_ID = `ins_${"I".repeat(22)}`;
const AUTH_SESSION_ID = `was_${"W".repeat(22)}`;
const ACTOR_ID = `act_${"R".repeat(22)}`;
const IDENTITY_EXPIRES_AT_MS = 2_000_000_000_000n;
const NOW_MS = 1_900_000_000_000;
const TOKEN_BYTES = new Uint8Array(32).fill(0x5a);

interface RuntimeHarness {
  readonly runtime: RegistryAdminPolicyV12ProductionRuntime;
  readonly calls: string[];
  readonly observed: unknown[];
  readonly shutdownCalls: { count: number };
}

interface ResponseResult {
  readonly status: number;
  readonly headers: http.IncomingHttpHeaders;
  readonly body: string;
  readonly json: unknown;
}

function prepared(label: string): Readonly<Record<string, string>> {
  return Object.freeze({ operationHandle: `handle-${label}`, expiresAtMs: "2000000000000" });
}

function runtimeHarness(options: {
  readonly throwOnCreate?: boolean;
  readonly throwOnCreateUnauthenticated?: boolean;
  readonly throwOnSkillCommit?: boolean;
} = {}): RuntimeHarness {
  const calls: string[] = [];
  const observed: unknown[] = [];
  const shutdownCalls = { count: 0 };
  const record = (name: string, args: readonly unknown[]): void => {
    calls.push(name);
    observed.push(args);
  };
  const policyResult = Object.freeze({ kind: "CHANGED", operationId: "op-policy", revision: "1" });
  const agent = Object.freeze({
    kind: "CREATED",
    operationId: "op-agent",
    orgId: "org-test",
    agentId: AGENT_ID,
    currentConfigVersion: null,
    nextConfigVersion: "1",
    rowVersion: "1",
  });
  const conversation = Object.freeze({
    kind: "CREATED",
    operationId: "op-conversation",
    orgId: "org-test",
    applicationId: APPLICATION_ID,
    installationId: INSTALLATION_ID,
    conversationId: CONVERSATION_ID,
    revision: "1",
    status: "ACTIVE",
  });
  const tool = Object.freeze({
    kind: "PUBLISHED",
    operationId: "op-tool",
    orgId: "org-test",
    agentId: AGENT_ID,
    assetVersionId: TOOL_ID,
    assetKind: "TOOL_MANIFEST",
    assetDigest: "a".repeat(64),
    causal: true,
  });
  const skill = Object.freeze({
    kind: "PUBLISHED",
    operationId: "op-skill",
    orgId: "org-test",
    agentId: AGENT_ID,
    assetVersionId: SKILL_ID,
    assetKind: "SKILL",
    assetDigest: "b".repeat(64),
    causal: true,
  });
  const configuration = Object.freeze({
    kind: "PUBLISHED",
    operationId: "op-config",
    orgId: "org-test",
    agentId: AGENT_ID,
    configVersion: "1",
    configurationDigest: "c".repeat(64),
    resolvedBundleDigest: "d".repeat(64),
    agentRowVersion: "2",
  });
  const session = Object.freeze({
    kind: "CREATED",
    operationId: "op-session",
    orgId: "org-test",
    agentId: AGENT_ID,
    sessionId: SESSION_ID,
    applicationId: APPLICATION_ID,
    installationId: INSTALLATION_ID,
    conversationId: CONVERSATION_ID,
    configVersion: "1",
    configurationDigest: "c".repeat(64),
    resolvedBundleDigest: "d".repeat(64),
  });
  const sessionProjection = Object.freeze({
    sessionId: SESSION_ID,
    agentId: AGENT_ID,
    title: "Preview session",
    status: "ACTIVE",
    createdConfigVersion: "1",
    createdConfigurationDigest: "c".repeat(64),
    createdResolvedBundleDigest: "d".repeat(64),
    createdAtMs: "1900000000000",
  });

  const runtime = {
    registryWriter: {
      prepareCreateAgent(...args: unknown[]) {
        record("prepareCreateAgent", args);
        if (options.throwOnCreateUnauthenticated === true) {
          throw new RegistryWriterErrorV12("UNAUTHENTICATED", "synthetic expired request");
        }
        if (options.throwOnCreate === true) {
          throw new Error("secret filesystem path /private/control-plane.sqlite");
        }
        return prepared("agent");
      },
      commitCreateAgent(...args: unknown[]) {
        record("commitCreateAgent", args);
        return agent;
      },
      prepareSetOrgAdminActionGrant(...args: unknown[]) {
        record("prepareSetOrgAdminActionGrant", args);
        return prepared("org-grant");
      },
      commitSetOrgAdminActionGrant(...args: unknown[]) {
        record("commitSetOrgAdminActionGrant", args);
        return policyResult;
      },
      prepareSetAgentAdminActionGrant(...args: unknown[]) {
        const action = (args[2] as { readonly targetAction?: string } | undefined)?.targetAction;
        record(`prepareSetAgentAdminActionGrant:${action}`, args);
        return prepared(`agent-grant-${action}`);
      },
      commitSetAgentAdminActionGrant(...args: unknown[]) {
        const action = (args[2] as { readonly targetAction?: string } | undefined)?.targetAction;
        record(`commitSetAgentAdminActionGrant:${action}`, args);
        return policyResult;
      },
      prepareCreateWebConversation(...args: unknown[]) {
        record("prepareCreateWebConversation", args);
        return prepared("conversation");
      },
      commitCreateWebConversation(...args: unknown[]) {
        record("commitCreateWebConversation", args);
        return conversation;
      },
      prepareSetWebConversationStatus(...args: unknown[]) {
        record("prepareSetWebConversationStatus", args);
        return prepared("conversation-status");
      },
      commitSetWebConversationStatus(...args: unknown[]) {
        record("commitSetWebConversationStatus", args);
        return policyResult;
      },
      prepareSetConversationAgentMembership(...args: unknown[]) {
        record("prepareSetConversationAgentMembership", args);
        return prepared("membership");
      },
      commitSetConversationAgentMembership(...args: unknown[]) {
        record("commitSetConversationAgentMembership", args);
        return policyResult;
      },
      prepareSetInteractionActionGrant(...args: unknown[]) {
        const action = (args[2] as { readonly targetAction?: string } | undefined)?.targetAction;
        record(`prepareSetInteractionActionGrant:${action}`, args);
        return prepared(`interaction-${action}`);
      },
      commitSetInteractionActionGrant(...args: unknown[]) {
        const action = (args[2] as { readonly targetAction?: string } | undefined)?.targetAction;
        record(`commitSetInteractionActionGrant:${action}`, args);
        return policyResult;
      },
      prepareCreateSession(...args: unknown[]) {
        record("prepareCreateSession", args);
        return prepared("session");
      },
      async commitCreateSession(...args: unknown[]) {
        record("commitCreateSession", args);
        return session;
      },
    },
    registryReader: {
      listAdminAgentsPage(...args: unknown[]) {
        record("listAdminAgentsPage", args);
        return Object.freeze({
          items: Object.freeze([Object.freeze({
            agentId: AGENT_ID,
            displayName: "Preview Agent",
            status: "ACTIVE",
            currentConfigVersion: "1",
            nextConfigVersion: "2",
            rowVersion: "2",
          })]),
          nextCursor: "next-agent-cursor",
          pageSize: 7,
          consistency: "LIVE",
        });
      },
      readAdminAgentBootstrap(...args: unknown[]) {
        record("readAdminAgentBootstrap", args);
        throw new Error("unused reader method");
      },
      listSelectableAgentsPage(...args: unknown[]) {
        record("listSelectableAgentsPage", args);
        throw new Error("unused reader method");
      },
      listSessionsPage(...args: unknown[]) {
        record("listSessionsPage", args);
        return Object.freeze({
          items: Object.freeze([sessionProjection]),
          nextCursor: null,
          pageSize: 5,
          consistency: "LIVE",
        });
      },
      openSession(...args: unknown[]) {
        record("openSession", args);
        return Object.freeze({
          ...sessionProjection,
          applicationId: APPLICATION_ID,
          installationId: INSTALLATION_ID,
          conversationId: CONVERSATION_ID,
        });
      },
    },
    assetWriter: {
      preparePublishToolManifestV2(...args: unknown[]) {
        record("preparePublishToolManifestV2", args);
        return prepared("tool");
      },
      commitPublishToolManifestV2(...args: unknown[]) {
        record("commitPublishToolManifestV2", args);
        return tool;
      },
      preparePublishSkillVersionV2(...args: unknown[]) {
        record("preparePublishSkillVersionV2", args);
        return prepared("skill");
      },
      commitPublishSkillVersionV2(...args: unknown[]) {
        record("commitPublishSkillVersionV2", args);
        if (options.throwOnSkillCommit === true) {
          throw new Error("synthetic skill commit failure");
        }
        return skill;
      },
    },
    configurationWriter: {
      preparePublishAgentConfigurationV2(...args: unknown[]) {
        record("preparePublishAgentConfigurationV2", args);
        return prepared("config");
      },
      commitPublishAgentConfigurationV2(...args: unknown[]) {
        record("commitPublishAgentConfigurationV2", args);
        return configuration;
      },
    },
    async shutdown() {
      shutdownCalls.count += 1;
    },
  } as unknown as RegistryAdminPolicyV12ProductionRuntime;

  return { runtime, calls, observed, shutdownCalls };
}

function requestContext(): RegistryAuthenticatedRequestContextV12 {
  return Object.freeze({
    orgId: "org-test",
    applicationId: APPLICATION_ID,
    installationId: INSTALLATION_ID,
    authSessionId: AUTH_SESSION_ID,
    actorId: ACTOR_ID,
    providerIssuer: "https://preview.identity.invalid",
    expiresAtMs: IDENTITY_EXPIRES_AT_MS,
  });
}

function serviceContext(): RegistryAuthenticatedServiceContextV12 {
  return Object.freeze({ servicePrincipalId: "svc_registry_web_test" });
}

function fakeMessageCapability(): RegistryWebMessageCapability {
  const turnId = `pmt_${"T".repeat(22)}`;
  return Object.freeze({
    async prepareMessage(_input: RegistryWebPrepareMessageInput) {
      return Object.freeze({
        deliveryHandle: "opaque-delivery-handle",
        expiresAtMs: BigInt(NOW_MS + 60_000),
      });
    },
    async deliverMessage(_input: RegistryWebDeliverMessageInput) {
      return Object.freeze({ turnId });
    },
    async listCommittedTranscript(input: RegistryWebTranscriptInput) {
      return Object.freeze({
        sessionId: input.sessionId,
        agentId: input.agentId,
        conversationId: input.conversationId,
        messages: Object.freeze([]),
        activeTurn: null,
      });
    },
    subscribeTurn(
      _input: RegistryWebTurnStreamInput,
      signal: AbortSignal,
    ): AsyncIterable<RegistryWebMessageJsonValue> {
      return (async function* (): AsyncIterable<RegistryWebMessageJsonValue> {
        if (!signal.aborted) yield Object.freeze({ type: "ready" });
      })();
    },
    async abortTurn(input: RegistryWebAbortTurnInput) {
      return Object.freeze({ turnId: input.turnId });
    },
  });
}

async function start(
  harness: RuntimeHarness,
  options: {
    readonly clock?: () => number;
    readonly closeTimeoutMs?: number;
    readonly bindIp?: string;
    readonly messageCapability?: RegistryWebMessageCapability;
  } = {},
): Promise<RegistryWebServer> {
  return startRegistryWebServer({
    runtime: harness.runtime,
    requestContext: requestContext(),
    serviceContext: serviceContext(),
    previewRoleSubjectIssuer: "https://preview.identity.invalid",
    previewRoleSubjectId: "role-registry-preview",
    identityExpiresAtMs: IDENTITY_EXPIRES_AT_MS,
    messageCapability: options.messageCapability ?? fakeMessageCapability(),
    bindIp: options.bindIp ?? "127.0.0.1",
    port: 0,
    controlTokenBytes: new Uint8Array(TOKEN_BYTES),
    clock: options.clock ?? (() => NOW_MS),
    closeTimeoutMs: options.closeTimeoutMs,
  });
}

function httpRequest(
  server: RegistryWebServer,
  options: Readonly<{
    readonly method?: string;
    readonly path?: string;
    readonly headers?: Readonly<Record<string, string>>;
    readonly body?: string | Uint8Array;
    readonly setHost?: boolean;
    readonly connectHost?: string;
  }> = {},
): Promise<ResponseResult> {
  return new Promise((resolve, reject) => {
    const request = http.request({
      host: options.connectHost ?? server.bindIp,
      port: server.port,
      method: options.method ?? "GET",
      path: options.path ?? "/",
      setHost: options.setHost ?? false,
      agent: false,
      headers: options.headers,
    }, (response) => {
      const chunks: Buffer[] = [];
      response.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
      response.on("end", () => {
        const body = Buffer.concat(chunks).toString("utf8");
        let json: unknown = null;
        try {
          json = JSON.parse(body);
        } catch {
          // Static assets are intentionally not JSON.
        }
        resolve({
          status: response.statusCode ?? 0,
          headers: response.headers,
          body,
          json,
        });
      });
    });
    request.once("error", reject);
    if (options.body !== undefined) request.write(options.body);
    request.end();
  });
}

function authorizedHeaders(server: RegistryWebServer): Record<string, string> {
  return {
    Host: server.expectedHost,
    Authorization: `Bearer ${server.controlToken}`,
  };
}

function mutationHeaders(server: RegistryWebServer): Record<string, string> {
  return {
    ...authorizedHeaders(server),
    Origin: server.origin,
    "Content-Type": "application/json",
  };
}

function rawRequest(server: RegistryWebServer, requestText: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host: server.bindIp, port: server.port });
    const chunks: Buffer[] = [];
    socket.setTimeout(2_000, () => socket.destroy(new Error("raw request timed out")));
    socket.once("connect", () => socket.write(requestText));
    socket.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
    socket.once("end", () => resolve(Buffer.concat(chunks).toString("latin1")));
    socket.once("error", reject);
  });
}

test("WEB_BIND_IP accepts only canonical loopback or admitted CGNAT IPv4 literals", () => {
  assert.equal(parseRegistryWebBindIp(undefined), "127.0.0.1");
  for (const value of [
    "127.0.0.1",
    "127.255.255.255",
    "100.64.0.0",
    "100.100.101.102",
    "100.127.255.255",
  ]) {
    assert.equal(parseRegistryWebBindIp(value), value);
  }
  for (const value of [
    "",
    " ",
    " 127.0.0.1",
    "127.0.0.1 ",
    "127.00.0.1",
    "127.0.0.1:8787",
    "localhost",
    "0.0.0.0",
    "::",
    "10.0.0.1",
    "192.168.1.2",
    "100.63.255.255",
    "100.128.0.0",
    "300.1.1.1",
  ]) {
    assert.throws(() => parseRegistryWebBindIp(value), /WEB_BIND_IP/);
  }
});

test("server binds exactly 127.0.0.2 and gates every route on one byte-exact Host", async () => {
  const harness = runtimeHarness();
  let exactBindSupported = true;
  let server: RegistryWebServer;
  try {
    server = await start(harness, { bindIp: "127.0.0.2" });
  } catch (error) {
    const operatingSystemError = error as NodeJS.ErrnoException & { readonly address?: string };
    assert.equal(operatingSystemError.code, "EADDRNOTAVAIL");
    assert.equal(operatingSystemError.address, "127.0.0.2");
    exactBindSupported = false;
    server = await start(harness);
  }
  try {
    const expectedBindIp = exactBindSupported ? "127.0.0.2" : "127.0.0.1";
    assert.equal(server.bindIp, expectedBindIp);
    assert.equal(server.origin, `http://${expectedBindIp}:${server.port}`);
    assert.equal(server.expectedHost, `${expectedBindIp}:${server.port}`);

    const page = await httpRequest(server, {
      headers: { Host: server.expectedHost },
    });
    assert.equal(page.status, 200);
    assert.match(page.body, /Agent Platform · 对话测试台/);
    assert.match(page.headers["cache-control"] ?? "", /no-store/);
    assert.match(String(page.headers["content-security-policy"] ?? ""), /default-src 'none'/);
    assert.equal(page.headers["x-content-type-options"], "nosniff");
    assert.equal(page.headers["access-control-allow-origin"], undefined);

    const wrongHost = await httpRequest(server, {
      headers: {
        Host: `${exactBindSupported ? "127.0.0.1" : "127.0.0.2"}:${server.port}`,
      },
    });
    assert.equal(wrongHost.status, 421);
    assert.equal((wrongHost.json as { error: { code: string } }).error.code, "HOST_REJECTED");

    const missingHost = await rawRequest(
      server,
      "GET / HTTP/1.0\r\nConnection: close\r\n\r\n",
    );
    assert.match(missingHost, /^HTTP\/1\.1 421 /);

    const duplicateHost = await rawRequest(
      server,
      `GET / HTTP/1.1\r\nHost: ${server.expectedHost}\r\nHost: ${server.expectedHost}\r\nConnection: close\r\n\r\n`,
    );
    assert.match(duplicateHost, /^HTTP\/1\.1 (?:400|421) /);

    if (exactBindSupported) {
      await assert.rejects(
        httpRequest(server, {
          connectHost: "127.0.0.1",
          headers: { Host: server.expectedHost },
        }),
      );
    }
  } finally {
    await server.close();
    await server.close();
  }
  assert.equal(harness.shutdownCalls.count, 0);
});

test("API requires the boot bearer; mutations additionally require exact Origin and JSON", async () => {
  const harness = runtimeHarness();
  let now = NOW_MS;
  const server = await start(harness, { clock: () => now });
  try {
    const noToken = await httpRequest(server, {
      path: "/api/status",
      headers: { Host: server.expectedHost },
    });
    assert.equal(noToken.status, 401);

    const wrongToken = await httpRequest(server, {
      path: "/api/status",
      headers: {
        Host: server.expectedHost,
        Authorization: "Bearer wrong",
      },
    });
    assert.equal(wrongToken.status, 401);

    const status = await httpRequest(server, {
      path: "/api/status",
      headers: authorizedHeaders(server),
    });
    assert.equal(status.status, 200);
    assert.equal((status.json as { ok: boolean }).ok, true);
    assert.deepEqual(
      Object.keys((status.json as { data: object }).data),
      ["mode", "backend", "bindOrigin", "identityExpiresAtMs", "capabilities", "limitations"],
    );
    assert.deepEqual(
      (status.json as { data: { capabilities: readonly string[] } }).data.capabilities,
      [
        "AGENT_LIST",
        "AGENT_CREATE",
        "SCENARIO_CREATE",
        "SESSION_LIST",
        "SESSION_OPEN",
        "SESSION_MESSAGE",
        "TRANSCRIPT_READ",
        "TURN_ABORT",
        "TURN_EVENT_STREAM",
      ],
    );
    assert.equal(status.headers["access-control-allow-origin"], undefined);

    const missingOrigin = await httpRequest(server, {
      method: "POST",
      path: "/api/agents",
      headers: {
        ...authorizedHeaders(server),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ displayName: "One" }),
    });
    assert.equal(missingOrigin.status, 403);

    const wrongOrigin = await httpRequest(server, {
      method: "POST",
      path: "/api/agents",
      headers: {
        ...authorizedHeaders(server),
        Origin: "http://127.0.0.1:1",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ displayName: "One" }),
    });
    assert.equal(wrongOrigin.status, 403);

    const wrongType = await httpRequest(server, {
      method: "POST",
      path: "/api/agents",
      headers: {
        ...authorizedHeaders(server),
        Origin: server.origin,
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({ displayName: "One" }),
    });
    assert.equal(wrongType.status, 415);

    const created = await httpRequest(server, {
      method: "POST",
      path: "/api/agents",
      headers: mutationHeaders(server),
      body: JSON.stringify({ displayName: "One" }),
    });
    assert.equal(created.status, 201);
    assert.equal(
      (created.json as { data: { agent: { agentId: string } } }).data.agent.agentId,
      AGENT_ID,
    );
    assert.deepEqual(harness.calls, ["prepareCreateAgent", "commitCreateAgent"]);

    const method = await httpRequest(server, {
      method: "PUT",
      path: "/api/agents",
      headers: authorizedHeaders(server),
    });
    assert.equal(method.status, 405);
    assert.equal(method.headers.allow, "GET, POST");

    now = Number(IDENTITY_EXPIRES_AT_MS);
    const expired = await httpRequest(server, {
      path: "/api/status",
      headers: authorizedHeaders(server),
    });
    assert.equal(expired.status, 401);
    assert.equal((expired.json as { error: { code: string } }).error.code, "IDENTITY_EXPIRED");
  } finally {
    await server.close();
  }
});

test("message routes map exact selectors and stream provisional session-wide SSE", async () => {
  const harness = runtimeHarness();
  const calls: Array<Readonly<{ readonly name: string; readonly input: unknown }>> = [];
  const turnId = `pmt_${"T".repeat(22)}`;
  const userMessageId = `pmm_${"U".repeat(22)}`;
  const assistantMessageId = `pmm_${"M".repeat(22)}`;
  const capability: RegistryWebMessageCapability = Object.freeze({
    async prepareMessage(input: RegistryWebPrepareMessageInput) {
      calls.push({ name: "prepare", input });
      return Object.freeze({
        deliveryHandle: "opaque-delivery-handle",
        expiresAtMs: BigInt(NOW_MS + 60_000),
      });
    },
    async deliverMessage(input: RegistryWebDeliverMessageInput) {
      calls.push({ name: "deliver", input });
      return Object.freeze({ turnId });
    },
    async listCommittedTranscript(input: RegistryWebTranscriptInput) {
      calls.push({ name: "transcript", input });
      return Object.freeze({
        sessionId: input.sessionId,
        agentId: input.agentId,
        conversationId: input.conversationId,
        messages: Object.freeze([
          Object.freeze({
            id: userMessageId,
            turnId,
            role: "user" as const,
            text: "hello",
            createdAtMs: String(NOW_MS),
            durable: true as const,
          }),
        ]),
        activeTurn: Object.freeze({
          turnId,
          userMessageId,
          state: "RUNNING" as const,
        }),
      });
    },
    subscribeTurn(input: RegistryWebTurnStreamInput, signal: AbortSignal) {
      calls.push({ name: "events", input });
      return (async function* (): AsyncIterable<RegistryWebMessageJsonValue> {
        if (signal.aborted) return;
        yield Object.freeze({ type: "ready" });
        yield Object.freeze({ type: "turn_started", turnId });
        yield Object.freeze({
          type: "assistant_delta",
          turnId,
          messageId: `provisional:${turnId}`,
          delta: "hi",
        });
        yield Object.freeze({ type: "turn_committed", turnId, assistantMessageId });
      })();
    },
    async abortTurn(input: RegistryWebAbortTurnInput) {
      calls.push({ name: "abort", input });
      return Object.freeze({ turnId: input.turnId });
    },
  });
  const server = await start(harness, { messageCapability: capability });
  const selectorQuery = new URLSearchParams({
    conversationId: CONVERSATION_ID,
    agentId: AGENT_ID,
  }).toString();
  const strictMutation = (body: string): Readonly<Record<string, string>> => ({
    ...mutationHeaders(server),
    "Content-Length": String(Buffer.byteLength(body)),
  });
  try {
    const prepareBody = JSON.stringify({
      conversationId: CONVERSATION_ID,
      agentId: AGENT_ID,
      text: "hello",
    });
    const preparedResponse = await httpRequest(server, {
      method: "POST",
      path: `/api/sessions/${SESSION_ID}/message-intents`,
      headers: strictMutation(prepareBody),
      body: prepareBody,
    });
    assert.equal(preparedResponse.status, 201, preparedResponse.body);

    const deliveryBody = JSON.stringify({
      conversationId: CONVERSATION_ID,
      agentId: AGENT_ID,
      deliveryHandle: "opaque-delivery-handle",
    });
    const deliveredResponse = await httpRequest(server, {
      method: "POST",
      path: `/api/sessions/${SESSION_ID}/messages`,
      headers: strictMutation(deliveryBody),
      body: deliveryBody,
    });
    assert.equal(deliveredResponse.status, 202, deliveredResponse.body);
    assert.equal((deliveredResponse.json as { data: { turnId: string } }).data.turnId, turnId);

    const transcriptResponse = await httpRequest(server, {
      path: `/api/sessions/${SESSION_ID}/transcript?${selectorQuery}`,
      headers: authorizedHeaders(server),
    });
    assert.equal(transcriptResponse.status, 200, transcriptResponse.body);
    assert.deepEqual(
      Object.keys((transcriptResponse.json as { data: object }).data),
      ["sessionId", "agentId", "conversationId", "messages", "activeTurn"],
    );

    const eventsResponse = await httpRequest(server, {
      path: `/api/sessions/${SESSION_ID}/events?${selectorQuery}`,
      headers: { ...authorizedHeaders(server), Accept: "text/event-stream" },
    });
    assert.equal(eventsResponse.status, 200, eventsResponse.body);
    assert.equal(eventsResponse.headers["content-type"], "text/event-stream; charset=utf-8");
    assert.match(eventsResponse.body, /event: ready\ndata: {"authority":"PROVISIONAL","payload":null}/);
    assert.match(eventsResponse.body, /event: assistant_delta/);
    assert.equal(eventsResponse.body.includes("COMMITTED"), false);

    const abortBody = JSON.stringify({
      conversationId: CONVERSATION_ID,
      agentId: AGENT_ID,
      turnId,
    });
    const abortResponse = await httpRequest(server, {
      method: "POST",
      path: `/api/sessions/${SESSION_ID}/abort`,
      headers: strictMutation(abortBody),
      body: abortBody,
    });
    assert.equal(abortResponse.status, 202, abortResponse.body);
    assert.deepEqual(abortResponse.json, {
      ok: true,
      data: { turnId, cancellation: "REQUESTED" },
    });

    assert.deepEqual(calls.map((call) => call.name), [
      "prepare",
      "deliver",
      "transcript",
      "events",
      "abort",
    ]);
    for (const call of calls) {
      assert.deepEqual(
        {
          conversationId: (call.input as { conversationId: string }).conversationId,
          agentId: (call.input as { agentId: string }).agentId,
          sessionId: (call.input as { sessionId: string }).sessionId,
        },
        { conversationId: CONVERSATION_ID, agentId: AGENT_ID, sessionId: SESSION_ID },
      );
    }
  } finally {
    await server.close();
  }
});

test("body limit, strict JSON shape, method routing, and no-CORS responses fail closed", async () => {
  const harness = runtimeHarness();
  const server = await start(harness);
  try {
    const tooLarge = await httpRequest(server, {
      method: "POST",
      path: "/api/agents",
      headers: {
        ...mutationHeaders(server),
        "Content-Length": "16385",
      },
      body: "{}",
    });
    assert.equal(tooLarge.status, 413);

    const invalidJson = await httpRequest(server, {
      method: "POST",
      path: "/api/agents",
      headers: mutationHeaders(server),
      body: "{",
    });
    assert.equal(invalidJson.status, 400);

    const invalidUtf8 = await httpRequest(server, {
      method: "POST",
      path: "/api/agents",
      headers: mutationHeaders(server),
      body: Buffer.concat([
        Buffer.from('{"displayName":"', "utf8"),
        Buffer.from([0xc3, 0x28]),
        Buffer.from('"}', "utf8"),
      ]),
    });
    assert.equal(invalidUtf8.status, 400);
    assert.equal(
      (invalidUtf8.json as { error: { code: string } }).error.code,
      "INVALID_JSON",
    );

    const danglingHighSurrogate = await httpRequest(server, {
      method: "POST",
      path: "/api/agents",
      headers: mutationHeaders(server),
      body: JSON.stringify({ displayName: "\ud800" }),
    });
    assert.equal(danglingHighSurrogate.status, 400);

    const extraField = await httpRequest(server, {
      method: "POST",
      path: "/api/agents",
      headers: mutationHeaders(server),
      body: JSON.stringify({ displayName: "Agent", legacyId: "forbidden" }),
    });
    assert.equal(extraField.status, 400);

    const queryOnMutation = await httpRequest(server, {
      method: "POST",
      path: "/api/agents?legacy=1",
      headers: mutationHeaders(server),
      body: JSON.stringify({ displayName: "Agent" }),
    });
    assert.equal(queryOnMutation.status, 400);

    const optionsResponse = await httpRequest(server, {
      method: "OPTIONS",
      path: "/api/status",
      headers: {
        ...authorizedHeaders(server),
        Origin: server.origin,
      },
    });
    assert.equal(optionsResponse.status, 405);
    assert.equal(optionsResponse.headers["access-control-allow-origin"], undefined);
    assert.equal(optionsResponse.headers["access-control-allow-methods"], undefined);

    const alias = await httpRequest(server, {
      path: "/api/../api/status",
      headers: authorizedHeaders(server),
    });
    assert.equal(alias.status, 400);
  } finally {
    await server.close();
  }
  assert.deepEqual(harness.calls, []);
});

test("reader routes forward exact v12 selectors and retain page wrappers", async () => {
  const harness = runtimeHarness();
  const server = await start(harness);
  try {
    const agents = await httpRequest(server, {
      path: "/api/agents?pageSize=7",
      headers: authorizedHeaders(server),
    });
    assert.equal(agents.status, 200);
    assert.deepEqual(
      Object.keys((agents.json as { data: object }).data),
      ["items", "nextCursor", "pageSize", "consistency"],
    );

    const sessions = await httpRequest(server, {
      path: `/api/sessions?conversationId=${CONVERSATION_ID}&agentId=${AGENT_ID}&pageSize=5`,
      headers: authorizedHeaders(server),
    });
    assert.equal(sessions.status, 200);
    assert.equal((sessions.json as { data: { items: unknown[] } }).data.items.length, 1);

    const opened = await httpRequest(server, {
      path: `/api/sessions/${SESSION_ID}?conversationId=${CONVERSATION_ID}&agentId=${AGENT_ID}`,
      headers: authorizedHeaders(server),
    });
    assert.equal(opened.status, 200);
    assert.equal(
      (opened.json as { data: { session: { sessionId: string } } }).data.session.sessionId,
      SESSION_ID,
    );

    assert.deepEqual(harness.calls, [
      "listAdminAgentsPage",
      "listSessionsPage",
      "openSession",
    ]);
    const listInput = (harness.observed[1] as readonly unknown[])[1] as Record<string, unknown>;
    assert.deepEqual(Object.keys(listInput), [
      "conversationId",
      "agentId",
      "pageSize",
      "cursor",
    ]);
    assert.equal(listInput.conversationId, CONVERSATION_ID);
    assert.equal(listInput.agentId, AGENT_ID);
  } finally {
    await server.close();
  }
});

test("scenario executes the complete prepare-commit v12 chain in dependency order", async () => {
  const harness = runtimeHarness();
  const server = await start(harness);
  try {
    const response = await httpRequest(server, {
      method: "POST",
      path: "/api/scenarios",
      headers: mutationHeaders(server),
      body: JSON.stringify({
        displayName: "Complete Preview Agent",
        sessionTitle: "Complete Preview Session",
      }),
    });
    assert.equal(response.status, 201, response.body);
    const data = (response.json as { data: Record<string, unknown> }).data;
    assert.deepEqual(data, {
      agentId: AGENT_ID,
      conversationId: CONVERSATION_ID,
      sessionId: SESSION_ID,
    });

    assert.deepEqual(harness.calls, [
      "prepareCreateAgent",
      "commitCreateAgent",
      "prepareSetAgentAdminActionGrant:ASSET_PUBLISH",
      "commitSetAgentAdminActionGrant:ASSET_PUBLISH",
      "prepareSetAgentAdminActionGrant:CONFIG_PUBLISH",
      "commitSetAgentAdminActionGrant:CONFIG_PUBLISH",
      "prepareSetAgentAdminActionGrant:INTERACTION_POLICY_MANAGE",
      "commitSetAgentAdminActionGrant:INTERACTION_POLICY_MANAGE",
      "preparePublishToolManifestV2",
      "commitPublishToolManifestV2",
      "preparePublishSkillVersionV2",
      "commitPublishSkillVersionV2",
      "preparePublishAgentConfigurationV2",
      "commitPublishAgentConfigurationV2",
      "preparePublishAgentConfigurationV2",
      "commitPublishAgentConfigurationV2",
      "prepareCreateWebConversation",
      "commitCreateWebConversation",
      "prepareSetConversationAgentMembership",
      "commitSetConversationAgentMembership",
      "prepareSetInteractionActionGrant:AGENT_SELECT",
      "commitSetInteractionActionGrant:AGENT_SELECT",
      "prepareSetInteractionActionGrant:SESSION_CREATE",
      "commitSetInteractionActionGrant:SESSION_CREATE",
      "prepareSetInteractionActionGrant:SESSION_LIST",
      "commitSetInteractionActionGrant:SESSION_LIST",
      "prepareSetInteractionActionGrant:SESSION_OPEN",
      "commitSetInteractionActionGrant:SESSION_OPEN",
      "prepareSetInteractionActionGrant:SESSION_MESSAGE",
      "commitSetInteractionActionGrant:SESSION_MESSAGE",
      "prepareCreateSession",
      "commitCreateSession",
    ]);

    const firstGrantArgs = harness.observed[2] as readonly unknown[];
    const firstGrant = firstGrantArgs[2] as Record<string, unknown>;
    assert.equal(firstGrant.subjectKind, "ROLE");
    assert.equal(firstGrant.subjectIssuer, "https://preview.identity.invalid");
    assert.equal(firstGrant.subjectId, "role-registry-preview");
    const modelOnlyConfigurationArgs = harness.observed[14] as readonly unknown[];
    const modelOnlyConfigurationInput = modelOnlyConfigurationArgs[2] as {
      expectedAgentRowVersion: string;
      configuration: {
        tools: { builtins: unknown[]; manifests: unknown[] };
        skills: unknown[];
      };
    };
    assert.equal(modelOnlyConfigurationInput.expectedAgentRowVersion, "2");
    assert.deepEqual(modelOnlyConfigurationInput.configuration.tools.builtins, []);
    assert.deepEqual(modelOnlyConfigurationInput.configuration.tools.manifests, []);
    assert.deepEqual(modelOnlyConfigurationInput.configuration.skills, []);
    const sessionArgs = harness.observed.at(-1) as readonly unknown[];
    const sessionInput = sessionArgs[2] as Record<string, unknown>;
    assert.equal(sessionInput.title, "Complete Preview Session");
  } finally {
    await server.close();
  }
  assert.equal(harness.shutdownCalls.count, 0);
});

test("scenario failure reports confirmed durable progress and forbids blind retry", async () => {
  const harness = runtimeHarness({ throwOnSkillCommit: true });
  const server = await start(harness);
  try {
    const response = await httpRequest(server, {
      method: "POST",
      path: "/api/scenarios",
      headers: mutationHeaders(server),
      body: JSON.stringify({
        displayName: "Partially Created Agent",
        sessionTitle: "Session That Was Not Created",
      }),
    });
    assert.equal(response.status, 500);
    const error = (response.json as {
      error: { code: string; message: string };
    }).error;
    assert.equal(error.code, "SCENARIO_PARTIAL_FAILURE");
    assert.match(error.message, /5 confirmed durable commits/);
    assert.match(error.message, /do not blindly retry/);
    assert.equal(harness.calls.includes("prepareCreateSession"), false);
  } finally {
    await server.close();
  }
});

test("scenario preserves an authority failure before any durable commit", async () => {
  const harness = runtimeHarness({ throwOnCreateUnauthenticated: true });
  const server = await start(harness);
  try {
    const response = await httpRequest(server, {
      method: "POST",
      path: "/api/scenarios",
      headers: mutationHeaders(server),
      body: JSON.stringify({
        displayName: "Rejected Agent",
        sessionTitle: null,
      }),
    });
    assert.equal(response.status, 401);
    assert.equal(
      (response.json as { error: { code: string } }).error.code,
      "UNAUTHENTICATED",
    );
  } finally {
    await server.close();
  }
});

test("unknown runtime failures do not disclose messages or stacks", async () => {
  const harness = runtimeHarness({ throwOnCreate: true });
  const server = await start(harness);
  try {
    const response = await httpRequest(server, {
      method: "POST",
      path: "/api/agents",
      headers: mutationHeaders(server),
      body: JSON.stringify({ displayName: "Will fail" }),
    });
    assert.equal(response.status, 500);
    assert.equal((response.json as { error: { code: string } }).error.code, "INTERNAL_ERROR");
    assert.equal((response.json as { error: { message: string } }).error.message, "Request failed");
    assert.doesNotMatch(response.body, /private|sqlite|at registry/i);
  } finally {
    await server.close();
  }
});

test("real DEV PREVIEW runtime completes scenario, Session list, and Session open over HTTP", async () => {
  const parent = mkdtempSync(join(tmpdir(), "registry-web-real-e2e-"));
  chmodSync(parent, 0o700);
  const stateRoot = join(parent, "state");
  let preview: RegistryAdminPolicyV12DevPreview | null = null;
  let server: RegistryWebServer | null = null;
  try {
    preview = startRegistryAdminPolicyV12DevPreview({ stateRoot });
    server = await startRegistryWebServer({
      runtime: preview.runtime,
      requestContext: preview.request,
      serviceContext: preview.service,
      previewRoleSubjectIssuer: preview.context.issuer,
      previewRoleSubjectId: preview.context.roleSubjectId,
      identityExpiresAtMs: preview.expiresAtMs,
      messageCapability: fakeMessageCapability(),
      bindIp: "127.0.0.1",
      port: 0,
      controlTokenBytes: new Uint8Array(TOKEN_BYTES),
    });

    const created = await httpRequest(server, {
      method: "POST",
      path: "/api/scenarios",
      headers: mutationHeaders(server),
      body: JSON.stringify({
        displayName: "Real HTTP Preview Agent",
        sessionTitle: "Real HTTP Preview Session",
      }),
    });
    assert.equal(created.status, 201, created.body);
    const scenario = (created.json as {
      readonly ok: boolean;
      readonly data: {
        readonly agentId: string;
        readonly conversationId: string;
        readonly sessionId: string;
      };
    });
    assert.equal(scenario.ok, true);
    const { agentId, conversationId, sessionId } = scenario.data;

    const sessions = await httpRequest(server, {
      path: `/api/sessions?conversationId=${conversationId}&agentId=${agentId}`,
      headers: authorizedHeaders(server),
    });
    assert.equal(sessions.status, 200, sessions.body);
    assert.deepEqual(
      (sessions.json as { readonly data: { readonly items: readonly { readonly sessionId: string }[] } })
        .data.items.map((item) => item.sessionId),
      [sessionId],
    );

    const opened = await httpRequest(server, {
      path: `/api/sessions/${sessionId}?conversationId=${conversationId}&agentId=${agentId}`,
      headers: authorizedHeaders(server),
    });
    assert.equal(opened.status, 200, opened.body);
    const openedSession = (opened.json as {
      readonly data: { readonly session: {
        readonly sessionId: string;
        readonly title: string | null;
        readonly conversationId: string;
      } };
    }).data.session;
    assert.equal(openedSession.sessionId, sessionId);
    assert.equal(openedSession.title, "Real HTTP Preview Session");
    assert.equal(openedSession.conversationId, conversationId);
  } finally {
    if (server !== null) await server.close().catch(() => undefined);
    if (preview !== null) await preview.shutdown().catch(() => undefined);
    rmSync(parent, { recursive: true, force: true });
  }
});

test("close is bounded for incomplete clients and never closes the injected runtime", async () => {
  const harness = runtimeHarness();
  const server = await start(harness, { closeTimeoutMs: 25 });
  const socket = net.createConnection({ host: server.bindIp, port: server.port });
  await new Promise<void>((resolve, reject) => {
    socket.once("connect", () => {
      socket.write("GET / HTTP/1.1\r\n");
      resolve();
    });
    socket.once("error", reject);
  });
  const socketClosed = new Promise<void>((resolve) => socket.once("close", () => resolve()));
  const startedAt = Date.now();
  await server.close();
  await Promise.race([
    socketClosed,
    new Promise<never>((_resolve, reject) =>
      setTimeout(() => reject(new Error("incomplete client was not closed")), 500)
    ),
  ]);
  assert.ok(Date.now() - startedAt < 1_000);
  assert.equal(socket.destroyed, true);
  assert.equal(harness.shutdownCalls.count, 0);
});

test("startup rejects a missing message capability instead of exposing an admin-only mode", async () => {
  const harness = runtimeHarness();
  await assert.rejects(
    startRegistryWebServer({
      runtime: harness.runtime,
      requestContext: requestContext(),
      serviceContext: serviceContext(),
      previewRoleSubjectIssuer: "https://preview.identity.invalid",
      previewRoleSubjectId: "role-registry-preview",
      identityExpiresAtMs: IDENTITY_EXPIRES_AT_MS,
      messageCapability: undefined as unknown as RegistryWebMessageCapability,
      bindIp: "127.0.0.1",
      port: 0,
      controlTokenBytes: new Uint8Array(TOKEN_BYTES),
      clock: () => NOW_MS,
    }),
    /message capability is required/,
  );
  assert.equal(harness.shutdownCalls.count, 0);
});

test("a throwing startup logger closes the already-bound listener", async () => {
  const harness = runtimeHarness();
  let announcedOrigin: string | null = null;
  await assert.rejects(
    startRegistryWebServer({
      runtime: harness.runtime,
      requestContext: requestContext(),
      serviceContext: serviceContext(),
      previewRoleSubjectIssuer: "https://preview.identity.invalid",
      previewRoleSubjectId: "role-registry-preview",
      identityExpiresAtMs: IDENTITY_EXPIRES_AT_MS,
      messageCapability: fakeMessageCapability(),
      bindIp: "127.0.0.1",
      port: 0,
      controlTokenBytes: new Uint8Array(TOKEN_BYTES),
      clock: () => NOW_MS,
      log(line) {
        announcedOrigin = line.match(/http:\/\/[^ ]+$/)?.[0] ?? null;
        throw new Error("logger failed after bind");
      },
    }),
    /logger failed after bind/,
  );
  assert.notEqual(announcedOrigin, null);
  const address = new URL(announcedOrigin!);
  await assert.rejects(
    new Promise<void>((resolve, reject) => {
      const socket = net.createConnection({
        host: address.hostname,
        port: Number(address.port),
      });
      socket.setTimeout(1_000, () => socket.destroy(new Error("connect timed out")));
      socket.once("connect", () => {
        socket.destroy();
        resolve();
      });
      socket.once("error", reject);
    }),
  );
  assert.equal(harness.shutdownCalls.count, 0);
});
