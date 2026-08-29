import OpenAI from "openai";
import type {
  ResponseCreateParamsStreaming,
  ResponseStreamEvent,
} from "openai/resources/responses/responses.js";

import {
  clampThinkingLevel,
  createAssistantMessageEventStream,
  type Api,
  type AssistantMessage,
  type Context,
  type Model,
  type ProviderStreams,
  type SimpleStreamOptions,
  type StreamOptions,
} from "@earendil-works/pi-ai";
import {
  convertResponsesMessages,
  processResponsesStream,
} from "@earendil-works/pi-ai/api/openai-responses-shared";
import { clampOpenAIPromptCacheKey } from "@earendil-works/pi-ai/api/openai-prompt-cache";
import { buildBaseOptions } from "@earendil-works/pi-ai/api/simple-options";

/**
 * These are decoded-body limits. Counting after fetch decompression prevents a
 * small compressed response from expanding without bound inside the SDK.
 *
 * One event may need to carry a maximally sized 256 KiB assistant message whose
 * one-byte control characters expand to six-byte JSON escapes. The total also
 * allows the Responses protocol to repeat that text in delta, item-done, and
 * terminal response events.
 */
export const MAX_CRS_RESPONSE_BYTES = 8 * 1_024 * 1_024;
export const MAX_CRS_SSE_EVENT_BYTES = 2 * 1_024 * 1_024;
export const MAX_CRS_ERROR_RESPONSE_BYTES = 64 * 1_024;
export const MAX_CRS_SSE_EVENTS = 65_536;
export const CRS_RESPONSE_LIMIT_ERROR = "CRS_RESPONSE_LIMIT_EXCEEDED";
export const CRS_RETRYABLE_PROVIDER_ERROR = "CRS_RETRYABLE_PROVIDER_ERROR";

const OPENAI_RESPONSES_MIN_OUTPUT_TOKENS = 16;
const EMPTY_TOOL_CALL_PROVIDERS = new Set<string>();
const SSE_TEXT_DECODER = new TextDecoder();
const NOOP_OPENAI_LOGGER = Object.freeze({
  error(): void {},
  warn(): void {},
  info(): void {},
  debug(): void {},
});

type ResponsesOptions = StreamOptions & Readonly<{
  reasoningEffort?: "minimal" | "low" | "medium" | "high" | "xhigh";
}>;

class BoundedResponsesTransportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BoundedResponsesTransportError";
  }
}

type ResponseBoundaryState = { limitExceeded: boolean };

function responseLimitError(state: ResponseBoundaryState, message: string): Error {
  state.limitExceeded = true;
  return new BoundedResponsesTransportError(message);
}

function declaredContentLength(response: Response): bigint | null {
  const value = response.headers.get("content-length");
  if (value === null || !/^(0|[1-9][0-9]*)$/.test(value)) return null;
  return BigInt(value);
}

/**
 * Coalesces each bounded SSE frame before the OpenAI SDK sees it. Besides
 * matching the SDK's delimiters exactly, this prevents its concat-per-chunk
 * parser from becoming quadratic when a relay sends one-byte chunks.
 */
class SseFrameCoalescer {
  readonly #buffer = new Uint8Array(MAX_CRS_SSE_EVENT_BYTES + 4);
  readonly #state: ResponseBoundaryState;
  #events = 0;
  #length = 0;

  constructor(state: ResponseBoundaryState) {
    this.#state = state;
  }

  accept(
    chunk: Uint8Array,
    controller: TransformStreamDefaultController<Uint8Array>,
  ): void {
    for (const byte of chunk) {
      this.#buffer[this.#length] = byte;
      this.#length += 1;
      const delimiterBytes = this.#delimiterBytes();
      if (delimiterBytes !== 0) {
        if (this.#length - delimiterBytes > MAX_CRS_SSE_EVENT_BYTES) this.#fail();
        this.#rejectSdkConsoleLoggingNamespace();
        this.#events += 1;
        if (this.#events > MAX_CRS_SSE_EVENTS) this.#fail("event count");
        controller.enqueue(this.#buffer.slice(0, this.#length));
        this.#length = 0;
      } else if (this.#length > MAX_CRS_SSE_EVENT_BYTES + 3) {
        // At most three trailing bytes could still become the four-byte
        // delimiter. Beyond that point the event content itself is oversized.
        this.#fail();
      }
    }
  }

  finish(controller: TransformStreamDefaultController<Uint8Array>): void {
    if (this.#length === 0) return;
    if (this.#length > MAX_CRS_SSE_EVENT_BYTES) this.#fail();
    this.#rejectSdkConsoleLoggingNamespace();
    this.#events += 1;
    if (this.#events > MAX_CRS_SSE_EVENTS) this.#fail("event count");
    controller.enqueue(this.#buffer.slice(0, this.#length));
    this.#length = 0;
  }

  #fail(kind: "event bytes" | "event count" = "event bytes"): never {
    throw responseLimitError(
      this.#state,
      kind === "event count"
        ? `CRS response exceeded ${MAX_CRS_SSE_EVENTS} SSE events`
        : `CRS SSE event exceeded ${MAX_CRS_SSE_EVENT_BYTES} decoded bytes`,
    );
  }

  #rejectSdkConsoleLoggingNamespace(): void {
    // OpenAI's generic SSE parser has a legacy `thread.*` branch that writes
    // malformed provider data directly to console.error, bypassing logLevel.
    // Responses never uses that namespace, so reject it before the SDK sees it.
    const frame = SSE_TEXT_DECODER.decode(this.#buffer.subarray(0, this.#length));
    if (/(?:^|\r|\n)event: ?thread\./.test(frame)) {
      throw new BoundedResponsesTransportError("CRS response used an unsupported SSE event namespace");
    }
  }

  #delimiterBytes(): 0 | 2 | 4 {
    const length = this.#length;
    if (
      length >= 4 &&
      this.#buffer[length - 4] === 0x0d &&
      this.#buffer[length - 3] === 0x0a &&
      this.#buffer[length - 2] === 0x0d &&
      this.#buffer[length - 1] === 0x0a
    ) {
      return 4;
    }
    if (
      length >= 2 &&
      ((this.#buffer[length - 2] === 0x0a && this.#buffer[length - 1] === 0x0a) ||
        (this.#buffer[length - 2] === 0x0d && this.#buffer[length - 1] === 0x0d))
    ) {
      return 2;
    }
    return 0;
  }
}

function createBoundedFetch(state: ResponseBoundaryState): typeof globalThis.fetch {
  const fetchImpl = globalThis.fetch;
  if (typeof fetchImpl !== "function") {
    throw new TypeError("global fetch is unavailable for the CRS Responses provider");
  }

  return async (request, init): Promise<Response> => {
    const requestController = new AbortController();
    const upstreamSignal = init?.signal;
    const signal = upstreamSignal === null || upstreamSignal === undefined
      ? requestController.signal
      : AbortSignal.any([upstreamSignal, requestController.signal]);
    // Force redirect refusal after spreading the SDK options so no caller can
    // replace this transport boundary.
    const response = await Reflect.apply(fetchImpl, undefined, [
      request,
      { ...init, signal, redirect: "error" },
    ]) as Response;
    const maximumBytes = response.ok
      ? MAX_CRS_RESPONSE_BYTES
      : MAX_CRS_ERROR_RESPONSE_BYTES;
    const declared = declaredContentLength(response);
    if (declared !== null && declared > BigInt(maximumBytes)) {
      const error = responseLimitError(
        state,
        `CRS response declared more than ${maximumBytes} decoded bytes`,
      );
      requestController.abort(error);
      throw error;
    }
    if (response.body === null) return response;

    let responseBytes = 0;
    const eventCoalescer = response.ok ? new SseFrameCoalescer(state) : null;
    const boundedBody = response.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller): void {
        try {
          if (!(chunk instanceof Uint8Array)) {
            throw new BoundedResponsesTransportError("CRS response contained a non-byte body chunk");
          }
          if (chunk.byteLength > maximumBytes - responseBytes) {
            throw responseLimitError(
              state,
              `CRS response exceeded ${maximumBytes} decoded bytes`,
            );
          }
          responseBytes += chunk.byteLength;
          if (eventCoalescer === null) controller.enqueue(chunk);
          else eventCoalescer.accept(chunk, controller);
        } catch (error) {
          requestController.abort(error);
          controller.error(error);
        }
      },
      flush(controller): void {
        try {
          eventCoalescer?.finish(controller);
        } catch (error) {
          requestController.abort(error);
          controller.error(error);
        }
      },
    }));
    return new Response(boundedBody, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    });
  };
}

function responseHeaders(response: Response): Record<string, string> {
  return Object.fromEntries(response.headers.entries());
}

function retryableProviderFailure(error: unknown): boolean {
  // An ambiguous connection failure may have happened after the relay accepted
  // the POST. Without an idempotency protocol it is not safe to replay it.
  if (error instanceof OpenAI.APIConnectionError) return false;
  if (!(error instanceof OpenAI.APIError)) return false;
  const status = error.status;
  // A 4xx response is a terminal decision about this POST, including 408,
  // 409, and 429. Replaying it would weaken the no-blind-retry boundary.
  return typeof status === "number" && status >= 500 && status <= 599;
}

function isModelOnlyOutputItem(item: { readonly type: string }): boolean {
  return item.type === "message" || item.type === "reasoning";
}

async function* enforceModelOnlyResponseEvents(
  source: AsyncIterable<ResponseStreamEvent>,
): AsyncGenerator<ResponseStreamEvent> {
  for await (const event of source) {
    if (
      (event.type === "response.output_item.added" || event.type === "response.output_item.done") &&
      !isModelOnlyOutputItem(event.item)
    ) {
      throw new BoundedResponsesTransportError("CRS model-only response contained a tool output item");
    }
    if (
      (event.type === "response.completed" || event.type === "response.incomplete") &&
      event.response.output.some((item) => !isModelOnlyOutputItem(item))
    ) {
      throw new BoundedResponsesTransportError("CRS model-only terminal response contained a tool output item");
    }
    if (
      event.type === "response.function_call_arguments.delta" ||
      event.type === "response.function_call_arguments.done"
    ) {
      throw new BoundedResponsesTransportError("CRS model-only response contained tool arguments");
    }
    yield event;
  }
}

function streamResponses(
  model: Model<Api>,
  context: Context,
  options: ResponsesOptions = {},
) {
  const events = createAssistantMessageEventStream();
  void (async () => {
    const output: AssistantMessage = {
      role: "assistant",
      content: [],
      api: model.api,
      provider: model.provider,
      model: model.id,
      usage: {
        input: 0,
        output: 0,
        cacheRead: 0,
        cacheWrite: 0,
        totalTokens: 0,
        cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
      },
      stopReason: "stop",
      timestamp: Date.now(),
    };
    const boundaryState: ResponseBoundaryState = { limitExceeded: false };
    try {
      if (typeof options.apiKey !== "string" || options.apiKey.length === 0) {
        throw new TypeError("CRS API key is unavailable");
      }
      const defaultHeaders: Record<string, string> = { ...model.headers };
      if (options.sessionId !== undefined) {
        defaultHeaders.session_id = options.sessionId;
        defaultHeaders["x-client-request-id"] = options.sessionId;
      }
      if (options.headers !== undefined) {
        for (const [name, value] of Object.entries(options.headers)) {
          if (value === null) delete defaultHeaders[name];
          else defaultHeaders[name] = value;
        }
      }
      const client = new OpenAI({
        apiKey: options.apiKey,
        baseURL: model.baseUrl,
        defaultHeaders,
        fetch: createBoundedFetch(boundaryState),
        fetchOptions: { redirect: "error" },
        logger: NOOP_OPENAI_LOGGER,
        logLevel: "off",
        maxRetries: 0,
      });
      let payload: ResponseCreateParamsStreaming = {
        model: model.id,
        input: convertResponsesMessages(model, context, EMPTY_TOOL_CALL_PROVIDERS),
        stream: true,
        store: false,
        max_output_tokens: Math.max(
          options.maxTokens ?? model.maxTokens,
          OPENAI_RESPONSES_MIN_OUTPUT_TOKENS,
        ),
        prompt_cache_key: options.cacheRetention === "none"
          ? undefined
          : clampOpenAIPromptCacheKey(options.sessionId),
        ...(model.reasoning && options.reasoningEffort !== undefined
          ? {
            reasoning: { effort: options.reasoningEffort, summary: "auto" as const },
            include: ["reasoning.encrypted_content" as const],
          }
          : {}),
      };
      const replacement = await options.onPayload?.(payload, model);
      if (replacement !== undefined) payload = replacement as ResponseCreateParamsStreaming;
      const { data, response } = await client.responses.create(payload, {
        ...(options.signal === undefined ? {} : { signal: options.signal }),
        ...(options.timeoutMs === undefined ? {} : { timeout: options.timeoutMs }),
        maxRetries: 0,
      }).withResponse();
      await options.onResponse?.({
        status: response.status,
        headers: responseHeaders(response),
      }, model);
      events.push({ type: "start", partial: output });
      await processResponsesStream(enforceModelOnlyResponseEvents(data), output, events, model);
      if (options.signal?.aborted) throw options.signal.reason;
      if (output.stopReason === "aborted" || output.stopReason === "error") {
        throw new Error("CRS Responses stream did not complete successfully");
      }
      events.push({ type: "done", reason: output.stopReason, message: output });
      events.end();
    } catch (error) {
      output.stopReason = options.signal?.aborted ? "aborted" : "error";
      output.errorMessage = boundaryState.limitExceeded
        ? CRS_RESPONSE_LIMIT_ERROR
        : retryableProviderFailure(error)
        ? CRS_RETRYABLE_PROVIDER_ERROR
        : "bounded CRS Responses request failed";
      events.push({ type: "error", reason: output.stopReason, error: output });
      events.end();
    }
  })();
  return events;
}

/**
 * A narrow OpenAI-Responses ProviderStreams implementation for the CRS-backed
 * model-only preview. It deliberately exposes no generic fetch or body parser.
 */
export function createBoundedRegistryWebResponsesApi(): ProviderStreams {
  return Object.freeze({
    stream(model: Model<Api>, context: Context, options?: StreamOptions) {
      return streamResponses(model, context, options);
    },
    streamSimple(model: Model<Api>, context: Context, options?: SimpleStreamOptions) {
      const base = buildBaseOptions(model, context, options, options?.apiKey);
      const clamped = options?.reasoning === undefined
        ? undefined
        : clampThinkingLevel(model, options.reasoning);
      return streamResponses(model, context, {
        ...base,
        reasoningEffort: clamped === "off"
          ? undefined
          : clamped === "max"
          ? "high"
          : clamped,
      });
    },
  });
}
