import {
  createModels,
  createProvider,
  envApiKeyAuth,
  type AssistantMessage,
  type Context,
  type Message,
  type Model,
} from "@earendil-works/pi-ai";

import type { DeploymentModelProfile } from "./deployment-model-profile.ts";
import {
  createBoundedRegistryWebResponsesApi,
  CRS_RESPONSE_LIMIT_ERROR,
  CRS_RETRYABLE_PROVIDER_ERROR,
} from "./registry-web-bounded-responses-provider.ts";

const MAX_MODEL_OUTPUT_BYTES = 256 * 1_024;
const MAX_MODEL_TEXT_DELTA_BYTES = 64 * 1_024;
const MODEL_TIMEOUT_MS = 5 * 60 * 1_000;
const MAX_MODEL_RETRIES = 1;
const MODEL_RETRY_DELAY_MS = 250;
const TEXT_ENCODER = new TextEncoder();

export type RegistryWebModelHistoryMessage = Readonly<{
  readonly role: "user" | "assistant";
  readonly text: string;
  readonly createdAtMs: number;
}>;

export type RegistryWebModelRunInput = Readonly<{
  readonly sessionId: string;
  readonly systemPrompt: string;
  readonly history: readonly RegistryWebModelHistoryMessage[];
  readonly signal: AbortSignal;
  readonly onTextDelta: (delta: string) => void;
}>;

export type RegistryWebModelRunResult = Readonly<{
  readonly text: string;
  readonly stopReason: "stop" | "length";
  readonly provider: "crs";
  readonly modelId: string;
  readonly profileId: string;
  readonly profileDigest: string;
  readonly usage: Readonly<{
    readonly input: number;
    readonly output: number;
    readonly cacheRead: number;
    readonly cacheWrite: number;
    readonly totalTokens: number;
  }>;
}>;

export interface RegistryWebModelRunner {
  readonly profileId: string;
  readonly profileDigest: string;
  run(input: RegistryWebModelRunInput): Promise<RegistryWebModelRunResult>;
}

export class RegistryWebModelRunnerError extends Error {
  constructor(
    readonly code: "ABORTED" | "OUTPUT_TOO_LARGE" | "PROVIDER_FAILED",
    message: string,
    options: ErrorOptions = {},
  ) {
    super(message, options);
    this.name = "RegistryWebModelRunnerError";
  }
}

class NonRetryableRegistryWebModelRunnerError extends RegistryWebModelRunnerError {}

type AnalyzedTextDelta = Readonly<{
  readonly chunks: readonly string[];
  readonly utf8Bytes: number;
}>;

function invalidProviderTextDelta(): NonRetryableRegistryWebModelRunnerError {
  return new NonRetryableRegistryWebModelRunnerError(
    "PROVIDER_FAILED",
    "model provider emitted a non-Unicode-scalar text delta",
  );
}

function nulProviderTextDelta(): NonRetryableRegistryWebModelRunnerError {
  return new NonRetryableRegistryWebModelRunnerError(
    "PROVIDER_FAILED",
    "model provider emitted a NUL text delta",
  );
}

/** Validates the complete delta before exposing any part of it to the caller. */
function analyzeProviderTextDelta(value: unknown): AnalyzedTextDelta {
  if (typeof value !== "string") throw invalidProviderTextDelta();
  if (value.length === 0) return Object.freeze({ chunks: Object.freeze([value]), utf8Bytes: 0 });

  const chunks: string[] = [];
  let chunkStart = 0;
  let chunkBytes = 0;
  let utf8Bytes = 0;
  let index = 0;
  while (index < value.length) {
    const first = value.charCodeAt(index);
    if (first === 0) throw nulProviderTextDelta();
    let codeUnits = 1;
    let scalarBytes: number;
    if (first >= 0xd800 && first <= 0xdbff) {
      const second = value.charCodeAt(index + 1);
      if (!(second >= 0xdc00 && second <= 0xdfff)) throw invalidProviderTextDelta();
      codeUnits = 2;
      scalarBytes = 4;
    } else if (first >= 0xdc00 && first <= 0xdfff) {
      throw invalidProviderTextDelta();
    } else if (first <= 0x7f) {
      scalarBytes = 1;
    } else if (first <= 0x7ff) {
      scalarBytes = 2;
    } else {
      scalarBytes = 3;
    }

    if (chunkBytes + scalarBytes > MAX_MODEL_TEXT_DELTA_BYTES) {
      chunks.push(value.slice(chunkStart, index));
      chunkStart = index;
      chunkBytes = 0;
    }
    chunkBytes += scalarBytes;
    utf8Bytes += scalarBytes;
    index += codeUnits;
  }
  chunks.push(value.slice(chunkStart));
  return Object.freeze({ chunks: Object.freeze(chunks), utf8Bytes });
}

function historyMessage(
  value: RegistryWebModelHistoryMessage,
  profile: DeploymentModelProfile,
): Message {
  if (value.role === "user") {
    return Object.freeze({
      role: "user" as const,
      content: value.text,
      timestamp: value.createdAtMs,
    });
  }
  return {
    role: "assistant" as const,
    content: [{ type: "text" as const, text: value.text }],
    api: profile.api,
    provider: profile.provider,
    model: profile.modelId,
    usage: Object.freeze({
      input: 0,
      output: 0,
      cacheRead: 0,
      cacheWrite: 0,
      totalTokens: 0,
      cost: Object.freeze({
        input: 0,
        output: 0,
        cacheRead: 0,
        cacheWrite: 0,
        total: 0,
      }),
    }),
    stopReason: "stop" as const,
    timestamp: value.createdAtMs,
  };
}

function finalText(message: AssistantMessage): string {
  return message.content
    .filter((part): part is { readonly type: "text"; readonly text: string } => part.type === "text")
    .map((part) => part.text)
    .join("");
}

function waitForRetry(signal: AbortSignal): Promise<void> {
  if (signal.aborted) return Promise.reject(signal.reason);
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, MODEL_RETRY_DELAY_MS);
    const onAbort = (): void => {
      clearTimeout(timeout);
      reject(signal.reason);
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

/**
 * Current-v12 developer-preview model-only runner.
 *
 * It owns no Tool, ExecutionEnv, sandbox, Workspace, or historical Fleet
 * authority. The caller must durably admit a bounded Turn before invoking it
 * and must treat every callback as provisional until its own commit succeeds.
 */
export function createRegistryWebModelRunner(
  profile: DeploymentModelProfile,
): RegistryWebModelRunner {
  const model: Model<"openai-responses"> = {
    id: profile.modelId,
    name: `${profile.modelId} (via CRS relay)`,
    api: profile.api,
    provider: profile.provider,
    baseUrl: profile.baseUrl,
    reasoning: profile.reasoning,
    input: [...profile.input],
    cost: Object.freeze({ input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }),
    contextWindow: profile.contextWindow,
    maxTokens: profile.maxTokens,
  };
  const models = createModels();
  models.setProvider(createProvider({
    id: profile.provider,
    name: "CRS relay",
    baseUrl: profile.baseUrl,
    auth: { apiKey: envApiKeyAuth("CRS API key", ["CRS_API_KEY"]) },
    models: [model],
    api: createBoundedRegistryWebResponsesApi(),
  }));

  return Object.freeze({
    profileId: profile.profileId,
    profileDigest: profile.profileDigest,
    async run(input: RegistryWebModelRunInput): Promise<RegistryWebModelRunResult> {
      const context: Context = {
        systemPrompt: input.systemPrompt,
        messages: input.history.map((message) => historyMessage(message, profile)),
        tools: [],
      };
      const boundedController = new AbortController();
      let timedOut = false;
      const abortFromCaller = (): void => boundedController.abort(input.signal.reason);
      if (input.signal.aborted) abortFromCaller();
      else input.signal.addEventListener("abort", abortFromCaller, { once: true });
      const deadline = setTimeout(() => {
        timedOut = true;
        boundedController.abort(new Error("model request timed out"));
      }, MODEL_TIMEOUT_MS);
      deadline.unref?.();

      let emittedBytes = 0;
      let emittedProvisionalOutput = false;
      let completed: AssistantMessage | null = null;
      try {
        for (let attempt = 0; attempt <= MAX_MODEL_RETRIES; attempt += 1) {
          const attemptController = new AbortController();
          let attemptCompleted: AssistantMessage | null = null;
          const abortAttempt = (): void => attemptController.abort(boundedController.signal.reason);
          if (boundedController.signal.aborted) abortAttempt();
          else boundedController.signal.addEventListener("abort", abortAttempt, { once: true });
          try {
            const stream = models.streamSimple(model, context, {
              reasoning: profile.effort,
              signal: attemptController.signal,
              sessionId: input.sessionId,
              timeoutMs: MODEL_TIMEOUT_MS,
              // Retry here instead of inside the provider SDK. Its Retry-After
              // sleep is not abortable or bounded, so an untrusted relay could
              // otherwise pin a request beyond the runner deadline.
              maxRetries: 0,
            });
            for await (const event of stream) {
              if (event.type === "text_delta") {
                const delta = analyzeProviderTextDelta(event.delta);
                emittedProvisionalOutput = true;
                const nextEmittedBytes = emittedBytes + delta.utf8Bytes;
                if (nextEmittedBytes > MAX_MODEL_OUTPUT_BYTES) {
                  throw new RegistryWebModelRunnerError(
                    "OUTPUT_TOO_LARGE",
                    `model output exceeded ${MAX_MODEL_OUTPUT_BYTES} UTF-8 bytes`,
                  );
                }
                emittedBytes = nextEmittedBytes;
                for (const chunk of delta.chunks) {
                  input.onTextDelta(chunk);
                  if (input.signal.aborted) {
                    throw new RegistryWebModelRunnerError("ABORTED", "model request was aborted");
                  }
                }
              } else if (event.type === "done") {
                attemptCompleted = event.message;
              } else if (event.type === "error") {
                if (event.reason === "aborted" || input.signal.aborted) {
                  throw new RegistryWebModelRunnerError("ABORTED", "model request was aborted");
                }
                if (event.error.errorMessage === CRS_RESPONSE_LIMIT_ERROR) {
                  throw new NonRetryableRegistryWebModelRunnerError(
                    "PROVIDER_FAILED",
                    "model provider response exceeded its transport boundary",
                  );
                }
                if (event.error.errorMessage !== CRS_RETRYABLE_PROVIDER_ERROR) {
                  throw new NonRetryableRegistryWebModelRunnerError(
                    "PROVIDER_FAILED",
                    "model provider returned a non-retryable failure",
                  );
                }
                throw new RegistryWebModelRunnerError("PROVIDER_FAILED", "model provider rejected the request");
              }
            }
            if (attemptCompleted === null) {
              throw new RegistryWebModelRunnerError(
                "PROVIDER_FAILED",
                "model stream ended without a final response",
              );
            }
            completed = attemptCompleted;
            break;
          } catch (cause) {
            if (!attemptController.signal.aborted) attemptController.abort(cause);
            if (cause instanceof NonRetryableRegistryWebModelRunnerError) throw cause;
            if (cause instanceof RegistryWebModelRunnerError && cause.code === "OUTPUT_TOO_LARGE") {
              throw cause;
            }
            if (input.signal.aborted) {
              throw new RegistryWebModelRunnerError("ABORTED", "model request was aborted", { cause });
            }
            if (timedOut || boundedController.signal.aborted) {
              throw new RegistryWebModelRunnerError("PROVIDER_FAILED", "model request timed out", { cause });
            }
            if (attempt < MAX_MODEL_RETRIES && !emittedProvisionalOutput) {
              await waitForRetry(boundedController.signal);
              continue;
            }
            if (cause instanceof RegistryWebModelRunnerError) throw cause;
            throw new RegistryWebModelRunnerError("PROVIDER_FAILED", "model request failed", { cause });
          } finally {
            boundedController.signal.removeEventListener("abort", abortAttempt);
            if (!attemptController.signal.aborted) {
              attemptController.abort(new Error("model attempt completed"));
            }
          }
        }
      } catch (cause) {
        if (cause instanceof RegistryWebModelRunnerError) throw cause;
        if (input.signal.aborted) {
          throw new RegistryWebModelRunnerError("ABORTED", "model request was aborted", { cause });
        }
        if (timedOut || boundedController.signal.aborted) {
          throw new RegistryWebModelRunnerError("PROVIDER_FAILED", "model request timed out", { cause });
        }
        throw new RegistryWebModelRunnerError("PROVIDER_FAILED", "model request failed", { cause });
      } finally {
        clearTimeout(deadline);
        input.signal.removeEventListener("abort", abortFromCaller);
      }
      if (completed === null) {
        throw new RegistryWebModelRunnerError("PROVIDER_FAILED", "model stream ended without a final response");
      }
      if (completed.content.some((part) => part.type === "toolCall")) {
        throw new RegistryWebModelRunnerError(
          "PROVIDER_FAILED",
          "model-only response contained an unexpected tool call",
        );
      }
      const text = finalText(completed);
      if (TEXT_ENCODER.encode(text).byteLength > MAX_MODEL_OUTPUT_BYTES) {
        throw new RegistryWebModelRunnerError(
          "OUTPUT_TOO_LARGE",
          `model output exceeded ${MAX_MODEL_OUTPUT_BYTES} UTF-8 bytes`,
        );
      }
      if (completed.stopReason !== "stop" && completed.stopReason !== "length") {
        throw new RegistryWebModelRunnerError("PROVIDER_FAILED", "model response was not terminally successful");
      }
      return Object.freeze({
        text,
        stopReason: completed.stopReason,
        provider: profile.provider,
        modelId: profile.modelId,
        profileId: profile.profileId,
        profileDigest: profile.profileDigest,
        usage: Object.freeze({
          input: completed.usage.input,
          output: completed.usage.output,
          cacheRead: completed.usage.cacheRead,
          cacheWrite: completed.usage.cacheWrite,
          totalTokens: completed.usage.totalTokens,
        }),
      });
    },
  });
}
