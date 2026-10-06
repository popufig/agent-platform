/**
 * Secret values out of tool output (decision #84), on pi-durable (decision #87).
 *
 * Two layers, because pi-durable commits RUNNING output too: a tool's `api.output()` chunks
 * are written to the conversation's live document while it runs, so redacting only the
 * final result would still put a value into storage and onto every watching pane.
 *
 *   1. Every tool is wrapped so the chunks it streams pass through a redactor that holds
 *      back a tail long enough that no value can be split across two chunks unseen.
 *   2. An `afterTool` hook redacts the final result -- content, details and diagnostics --
 *      whatever produced it, including results the harness writes itself.
 *
 * Hygiene, not a boundary: the Agent's code holds its own secrets and can encode them.
 */
import { defineExtension, hook, ToolTask, wrapTool, type Extension, type ToolExecutionApi, type ToolExecutionResult, type ToolRegistration } from "@earendil-works/pi-durable";

export interface Redactor {
  /** Every secret value of this Agent in `text`, replaced. */
  redact(text: string): string;
  /** The values themselves, to find occurrences that straddle a chunk boundary. */
  values(): readonly string[];
}

/**
 * Streaming redaction: emits everything that can no longer become part of a secret. A value
 * still arriving starts within the last (longest - 1) characters, so those are held back;
 * a complete value that straddles that cut moves the cut past itself.
 */
export class StreamRedactor {
  #buf = "";
  constructor(private readonly r: Redactor) {}

  push(chunk: string): string {
    this.#buf += chunk;
    const values = this.r.values();
    const longest = values.reduce((m, v) => Math.max(m, v.length), 0);
    if (longest === 0) {
      const out = this.#buf;
      this.#buf = "";
      return out;
    }
    let cut = Math.max(0, this.#buf.length - (longest - 1));
    for (const v of values) {
      for (let at = this.#buf.indexOf(v); at !== -1; at = this.#buf.indexOf(v, at + 1)) {
        if (at < cut && at + v.length > cut) cut = at + v.length;
      }
    }
    const out = this.#buf.slice(0, cut);
    this.#buf = this.#buf.slice(cut);
    return this.r.redact(out);
  }

  flush(): string {
    const out = this.r.redact(this.#buf);
    this.#buf = "";
    return out;
  }
}

function redactJson<T>(r: Redactor, value: T): T {
  if (value === undefined) return value;
  const raw = JSON.stringify(value);
  if (raw === undefined) return value;
  const clean = r.redact(raw);
  if (clean === raw) return value;
  try {
    return JSON.parse(clean) as T;
  } catch {
    // A replacement that broke the JSON loses the details, never the secret.
    return {} as T;
  }
}

export function redactResult(r: Redactor, result: ToolExecutionResult): ToolExecutionResult {
  return {
    ...result,
    ...(result.content === undefined
      ? {}
      : { content: result.content.map((c) => (c.type === "text" ? { ...c, text: r.redact(c.text) } : c)) }),
    ...(result.details === undefined ? {} : { details: redactJson(r, result.details) }),
    ...(result.diagnostics === undefined ? {} : { diagnostics: result.diagnostics.map((d) => ({ ...d, message: r.redact(d.message) })) }),
  };
}

/** The tool's execution API with output, details and diagnostics redacted. */
function redactingApi(r: Redactor, api: ToolExecutionApi, stream: StreamRedactor): ToolExecutionApi {
  const decoder = new TextDecoder();
  return {
    ...api,
    // A window lets the environment skip text it would not deliver; skipped text never
    // passes through this transform, so the window is withdrawn (pi-durable's own rule).
    outputWindow: undefined,
    output(chunk) {
      const text = typeof chunk === "string" ? chunk : decoder.decode(chunk, { stream: true });
      const safe = stream.push(text);
      if (safe) api.output(safe);
    },
    details: (value, context) => api.details(redactJson(r, value), context),
    diagnostic: (d) => api.diagnostic({ ...d, message: r.redact(d.message) }),
  };
}

/**
 * An extension that redacts `tools` (by name, wherever they come from) and every final
 * tool result. Select it in the conversation after the extensions that bring the tools.
 */
export function redactionExtension(name: string, r: Redactor, tools: readonly ToolRegistration[]): Extension {
  return defineExtension({
    name,
    wraps: tools.map((t) =>
      wrapTool(t, (tool) => ({
        ...tool,
        execute: async (args, api, context) => {
          const stream = new StreamRedactor(r);
          // The held-back tail is emitted while the invocation is still open: output after
          // execute() returns would be rejected.
          const drain = () => {
            const rest = stream.flush();
            if (rest) api.output(rest);
          };
          let result: ToolExecutionResult;
          try {
            result = await tool.execute(args, redactingApi(r, api, stream), context);
          } catch (e) {
            drain();
            throw e;
          }
          drain();
          return redactResult(r, result);
        },
      })),
    ),
    hooks: [hook(ToolTask, { afterTool: (_call, result) => redactResult(r, result) })],
  });
}
