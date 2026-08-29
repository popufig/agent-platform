import {
  API_PATHS,
  ContractError,
  type AbortResult,
  type AgentOption,
  type DeliveredMessage,
  type ConversationalScenarioScope,
  type MessageSelector,
  type PageResult,
  type PreparedMessage,
  type SessionOption,
  type TranscriptSnapshot,
  type TurnEvent,
  parseAbortResult,
  parseAgentPage,
  parseDeliveredMessage,
  parseConversationalScenarioScope,
  parsePreparedMessage,
  parseSessionPage,
  parseTranscriptSnapshot,
  parseTurnEvent,
} from "./contracts.ts";
import { StrictSseParser } from "./sse.ts";
import { REGISTRY_WEB_MAX_JSON_RESPONSE_BYTES } from "../../registry-web-wire-limits.ts";

const JSON_TIMEOUT_MS = 20_000;
const JSON_TEXT_DECODER = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });

export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: number | null,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type JsonParser<Result> = (value: unknown) => Result;

function sameOriginUrl(path: string): URL {
  const target = new URL(path, window.location.origin);
  if (target.origin !== window.location.origin) {
    throw new ApiError("INVALID_REQUEST", "Cross-origin API target rejected", null);
  }
  return target;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function exactKeySet(value: Record<string, unknown>, keys: readonly string[]): boolean {
  const actual = Object.keys(value);
  return actual.length === keys.length && keys.every((key) => Object.hasOwn(value, key));
}

function decodeEnvelope(value: unknown, status: number): unknown {
  if (!isRecord(value) || typeof value.ok !== "boolean") {
    throw new ApiError("INVALID_RESPONSE", "Response envelope is invalid", status);
  }
  if (value.ok) {
    if (!exactKeySet(value, ["ok", "data"])) {
      throw new ApiError("INVALID_RESPONSE", "Success envelope has an unexpected shape", status);
    }
    if (status < 200 || status >= 300) {
      throw new ApiError("INVALID_RESPONSE", "HTTP status and success envelope disagree", status);
    }
    return value.data;
  }

  if (!exactKeySet(value, ["ok", "error"]) || !isRecord(value.error)) {
    throw new ApiError("HTTP_ERROR", `HTTP ${status}`, status);
  }
  const error = value.error;
  if (
    !exactKeySet(error, ["code", "message"]) ||
    typeof error.code !== "string" ||
    typeof error.message !== "string"
  ) {
    throw new ApiError("HTTP_ERROR", `HTTP ${status}`, status);
  }
  throw new ApiError(error.code, error.message, status);
}

export async function readRegistryJsonResponse(response: Response): Promise<unknown> {
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.toLowerCase() !== "application/json; charset=utf-8") {
    throw new ApiError("INVALID_RESPONSE", "Response is not application/json", response.status);
  }
  const declaredLengthText = response.headers.get("content-length");
  let declaredLength: bigint | null = null;
  if (declaredLengthText !== null) {
    if (!/^(0|[1-9][0-9]*)$/.test(declaredLengthText)) {
      throw new ApiError("INVALID_RESPONSE", "JSON response length is not canonical", response.status);
    }
    declaredLength = BigInt(declaredLengthText);
    if (declaredLength > BigInt(REGISTRY_WEB_MAX_JSON_RESPONSE_BYTES)) {
      throw new ApiError("INVALID_RESPONSE", "JSON response exceeded its wire bound", response.status);
    }
  }
  if (response.body === null) {
    throw new ApiError("INVALID_RESPONSE", "JSON response has no readable body", response.status);
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let byteLength = 0;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      if (chunk.value.byteLength > REGISTRY_WEB_MAX_JSON_RESPONSE_BYTES - byteLength) {
        try {
          await reader.cancel();
        } catch {
          // The deterministic bound failure remains authoritative.
        }
        throw new ApiError("INVALID_RESPONSE", "JSON response exceeded its wire bound", response.status);
      }
      byteLength += chunk.value.byteLength;
      chunks.push(chunk.value);
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError("INVALID_RESPONSE", "JSON response could not be read", response.status);
  } finally {
    reader.releaseLock();
  }
  if (declaredLength !== null && declaredLength !== BigInt(byteLength)) {
    throw new ApiError("INVALID_RESPONSE", "JSON response length did not match its body", response.status);
  }

  const bytes = new Uint8Array(byteLength);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  let text: string;
  try {
    text = JSON_TEXT_DECODER.decode(bytes);
  } catch {
    throw new ApiError("INVALID_RESPONSE", "Response body is not canonical UTF-8", response.status);
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new ApiError("INVALID_RESPONSE", "Response body is not valid JSON", response.status);
  }
}

function encodeSelectorQuery(selector: MessageSelector): string {
  return new URLSearchParams({
    conversationId: selector.conversationId,
    agentId: selector.agentId,
  }).toString();
}

function linkedAbortController(external?: AbortSignal): {
  readonly controller: AbortController;
  readonly unlink: () => void;
} {
  const controller = new AbortController();
  const abort = () => controller.abort(external?.reason);
  if (external?.aborted) abort();
  else external?.addEventListener("abort", abort, { once: true });
  return {
    controller,
    unlink: () => external?.removeEventListener("abort", abort),
  };
}

export class RegistryMessageClient {
  constructor(readonly token: string) {}

  async listAgents(cursor: string | null = null): Promise<PageResult<AgentOption>> {
    const query = new URLSearchParams({ pageSize: "100" });
    if (cursor !== null) query.set("cursor", cursor);
    return this.#json(
      `${API_PATHS.agents}?${query.toString()}`,
      { method: "GET" },
      parseAgentPage,
    );
  }

  async listSessions(
    conversationId: string,
    agentId: string,
    cursor: string | null = null,
  ): Promise<PageResult<SessionOption>> {
    const query = new URLSearchParams({
      conversationId,
      agentId,
      pageSize: "100",
    });
    if (cursor !== null) query.set("cursor", cursor);
    return this.#json(
      `${API_PATHS.sessions}?${query.toString()}`,
      { method: "GET" },
      parseSessionPage,
    );
  }

  async createConversationalScenario(
    displayName: string,
    sessionTitle: string,
  ): Promise<ConversationalScenarioScope> {
    return this.#json(
      "/api/scenarios",
      {
        method: "POST",
        body: JSON.stringify({ displayName, sessionTitle }),
      },
      parseConversationalScenarioScope,
    );
  }

  async prepareMessage(selector: MessageSelector, text: string): Promise<PreparedMessage> {
    return this.#json(
      API_PATHS.messageIntent(selector.sessionId),
      {
        method: "POST",
        body: JSON.stringify({
          conversationId: selector.conversationId,
          agentId: selector.agentId,
          text,
        }),
      },
      parsePreparedMessage,
    );
  }

  async deliverMessage(
    selector: MessageSelector,
    deliveryHandle: string,
  ): Promise<DeliveredMessage> {
    return this.#json(
      API_PATHS.messages(selector.sessionId),
      {
        method: "POST",
        body: JSON.stringify({
          conversationId: selector.conversationId,
          agentId: selector.agentId,
          deliveryHandle,
        }),
      },
      parseDeliveredMessage,
    );
  }

  async transcript(selector: MessageSelector): Promise<TranscriptSnapshot> {
    const path = `${API_PATHS.transcript(selector.sessionId)}?${encodeSelectorQuery(selector)}`;
    return this.#json(
      path,
      { method: "GET" },
      (value) => parseTranscriptSnapshot(value, selector),
    );
  }

  async abortTurn(selector: MessageSelector, turnId: string): Promise<AbortResult> {
    return this.#json(
      API_PATHS.abort(selector.sessionId),
      {
        method: "POST",
        body: JSON.stringify({
          conversationId: selector.conversationId,
          agentId: selector.agentId,
          turnId,
        }),
      },
      parseAbortResult,
    );
  }

  async consumeEvents(
    selector: MessageSelector,
    onEvent: (event: TurnEvent) => Promise<void> | void,
    signal: AbortSignal,
  ): Promise<never> {
    const path = `${API_PATHS.events(selector.sessionId)}?${encodeSelectorQuery(selector)}`;
    let response: Response;
    try {
      response = await window.fetch(sameOriginUrl(path), {
        method: "GET",
        headers: {
          Accept: "text/event-stream",
          Authorization: `Bearer ${this.token}`,
        },
        cache: "no-store",
        credentials: "same-origin",
        redirect: "error",
        signal,
      });
    } catch (error) {
      if (signal.aborted) throw error;
      throw new ApiError("NETWORK_ERROR", "Unable to open the event stream", null);
    }

    if (!response.ok) {
      const payload = await readRegistryJsonResponse(response);
      decodeEnvelope(payload, response.status);
      throw new ApiError("INVALID_RESPONSE", "Error response decoded as success", response.status);
    }
    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.toLowerCase() !== "text/event-stream; charset=utf-8") {
      throw new ApiError("INVALID_RESPONSE", "Event response is not text/event-stream", response.status);
    }
    if (response.body === null) {
      throw new ApiError("INVALID_RESPONSE", "Event response has no readable body", response.status);
    }

    const reader = response.body.getReader();
    const parser = new StrictSseParser();
    let ready = false;
    try {
      while (!signal.aborted) {
        const chunk = await reader.read();
        if (chunk.done) {
          for (const raw of parser.finish()) {
            const event = this.#turnEvent(raw.event, raw.data);
            ready = this.#validateReady(ready, event);
            await onEvent(event);
          }
          break;
        }
        for (const raw of parser.push(chunk.value)) {
          const event = this.#turnEvent(raw.event, raw.data);
          ready = this.#validateReady(ready, event);
          await onEvent(event);
        }
      }
    } catch (error) {
      if (signal.aborted) throw signal.reason ?? error;
      if (error instanceof ApiError || error instanceof ContractError) throw error;
      throw new ApiError("NETWORK_ERROR", "Event stream failed", null);
    } finally {
      try {
        await reader.cancel();
      } catch {
        // The primary stream outcome is authoritative for this call.
      }
    }

    if (signal.aborted) throw signal.reason ?? new DOMException("Aborted", "AbortError");
    throw new ApiError(
      ready ? "STREAM_CLOSED" : "INVALID_RESPONSE",
      ready ? "Event stream closed and must be resynchronized" : "Event stream closed before ready",
      null,
    );
  }

  #turnEvent(eventName: string, data: string): TurnEvent {
    let payload: unknown = null;
    if (data !== "") {
      try {
        payload = JSON.parse(data) as unknown;
      } catch {
        throw new ContractError(`${eventName} SSE data is not valid JSON`);
      }
    }
    return parseTurnEvent(eventName, payload);
  }

  #validateReady(alreadyReady: boolean, event: TurnEvent): boolean {
    if (!alreadyReady && event.type !== "ready") {
      throw new ContractError("first SSE event must be ready");
    }
    if (alreadyReady && event.type === "ready") {
      throw new ContractError("SSE stream emitted ready more than once");
    }
    return true;
  }

  async #json<Result>(
    path: string,
    init: RequestInit,
    parser: JsonParser<Result>,
  ): Promise<Result> {
    const linked = linkedAbortController(init.signal ?? undefined);
    const timeout = window.setTimeout(() => linked.controller.abort(), JSON_TIMEOUT_MS);
    const headers = new Headers({
      Accept: "application/json",
      Authorization: `Bearer ${this.token}`,
    });
    if (init.body !== undefined) headers.set("Content-Type", "application/json");

    try {
      const response = await window.fetch(sameOriginUrl(path), {
        ...init,
        headers,
        cache: "no-store",
        credentials: "same-origin",
        redirect: "error",
        signal: linked.controller.signal,
      });
      const payload = await readRegistryJsonResponse(response);
      const data = decodeEnvelope(payload, response.status);
      try {
        return parser(data);
      } catch (error) {
        if (error instanceof ContractError) {
          throw new ApiError(error.code, error.message, response.status);
        }
        throw error;
      }
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (linked.controller.signal.aborted) {
        throw new ApiError("TIMEOUT", "Request timed out or was aborted", null);
      }
      throw new ApiError("NETWORK_ERROR", "API request failed", null);
    } finally {
      window.clearTimeout(timeout);
      linked.unlink();
    }
  }
}
