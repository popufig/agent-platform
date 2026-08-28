import * as http from "node:http";
import * as nodePath from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { CONTROL_TOKEN_HEADER } from "./control-auth.ts";
import type { CreateFleetServerOptions } from "./fleet-server.ts";
import {
  ALLOW_EPHEMERAL_FLEET_STATE_ENV,
  FLEET_STATE_ROOT_ENV,
} from "./fleet.ts";
import {
  createDeploymentModelProfile,
  type DeploymentModelProfile,
} from "./deployment-model-profile.ts";

const HERE = nodePath.dirname(fileURLToPath(import.meta.url));

/**
 * Explicit negative-control seam for O12-only HTTP tests. It publishes no Workspace
 * bundle and therefore must never be used as durability evidence or by Web startup.
 */
export const unsafeImmediateWorkspacePublisherFactoryForTests:
  CreateFleetServerOptions["createWorkspacePublisher"] = ({ authority }) => ({
    async captureAndFinishTurn(lease, onCommitted) {
      const committed = authority.finishMutation(lease);
      onCommitted({ manifestId: null, committedAtMs: committed.committedAtMs });
      return {
        authority: "COMMITTED",
        manifestId: null,
        committedAtMs: committed.committedAtMs,
        sandbox: { disposition: "REUSABLE" },
      };
    },
  });

export function testDeploymentModelProfile(
  modelId: string,
  effort: "low" | "medium" | "high" = "high",
): DeploymentModelProfile {
  return createDeploymentModelProfile({
    profileId: `test-${modelId}`,
    baseUrl: "https://model.test.invalid/openai/v1",
    modelId,
    effort,
  });
}

export interface JsonResponse {
  readonly status: number;
  readonly body: unknown;
}

export interface ChunkedJsonRequest {
  readonly response: Promise<JsonResponse>;
  write(chunk: string): void;
  end(chunk?: string): void;
  destroy(): void;
}

export interface SseEvent {
  readonly event: string;
  readonly data: unknown;
  readonly rawData: string;
}

/**
 * Drive the real Fleet lifecycle CLI in a separate process. Tests using this helper
 * depend on the real daemon image and Docker; this is deliberately not an in-memory
 * ExecutionEnv seam.
 */
export function runFleetCli(specPath: string, command: "up" | "down"): void {
  const childEnv = { ...process.env };
  delete childEnv[FLEET_STATE_ROOT_ENV];
  delete childEnv[ALLOW_EPHEMERAL_FLEET_STATE_ENV];
  const result = spawnSync(
    process.execPath,
    ["--import", "tsx", nodePath.join(HERE, "fleet.ts"), command],
    {
      cwd: nodePath.dirname(HERE),
      encoding: "utf8",
      env: {
        ...childEnv,
        FLEET_SPEC: specPath,
        [ALLOW_EPHEMERAL_FLEET_STATE_ENV]: "1",
      },
      maxBuffer: 8 << 20,
      timeout: 45_000,
      killSignal: "SIGKILL",
    },
  );
  if (result.error || result.status !== 0) {
    const output = `${result.stdout ?? ""}${result.stderr ?? ""}`.trim();
    const cause = result.error ? `${result.error.name}: ${result.error.message}` : `status ${result.status ?? "signal"}`;
    throw new Error(`fleet ${command} failed (${cause}):\n${output}`);
  }
}

/** Reserve and release one kernel-selected loopback port. */
export async function freeLoopbackPort(): Promise<number> {
  const server = http.createServer();
  return await new Promise<number>((resolve, reject) => {
    const onError = (error: Error): void => reject(error);
    server.once("error", onError);
    server.listen(0, "127.0.0.1", () => {
      server.off("error", onError);
      const address = server.address();
      if (!address || typeof address === "string") {
        server.close();
        reject(new Error("loopback listener did not expose a TCP port"));
        return;
      }
      const port = address.port;
      server.close((error) => (error ? reject(error) : resolve(port)));
    });
  });
}

export async function requestJson(options: {
  readonly port: number;
  readonly path: string;
  readonly controlToken: string;
  readonly method?: "GET" | "POST";
  readonly body?: unknown;
  readonly timeoutMs?: number;
}): Promise<JsonResponse> {
  const payload = options.body === undefined ? undefined : JSON.stringify(options.body);
  return await new Promise<JsonResponse>((resolve, reject) => {
    const request = http.request(
      {
        hostname: "127.0.0.1",
        port: options.port,
        path: options.path,
        method: options.method ?? "GET",
        headers: {
          [CONTROL_TOKEN_HEADER]: options.controlToken,
          ...(payload === undefined
            ? {}
            : {
                "content-type": "application/json",
                "content-length": Buffer.byteLength(payload),
              }),
        },
      },
      (response) => {
        const chunks: Buffer[] = [];
        response.on("data", (chunk: Buffer | string) => {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        });
        response.once("error", reject);
        response.once("end", () => {
          const raw = Buffer.concat(chunks).toString("utf8");
          let body: unknown = raw;
          if (raw !== "") {
            try {
              body = JSON.parse(raw) as unknown;
            } catch {
              // Keep non-JSON error output intact for an actionable assertion.
            }
          }
          resolve({ status: response.statusCode ?? 0, body });
        });
      },
    );
    request.setTimeout(options.timeoutMs ?? 5_000, () => request.destroy(new Error("HTTP request timed out")));
    request.once("error", reject);
    if (payload !== undefined) request.write(payload);
    request.end();
  });
}

/** Start a real chunked request without ending its body. */
export function beginChunkedJsonRequest(options: {
  readonly port: number;
  readonly path: string;
  readonly controlToken: string;
  readonly timeoutMs?: number;
}): ChunkedJsonRequest {
  let request!: http.ClientRequest;
  const response = new Promise<JsonResponse>((resolve, reject) => {
    request = http.request(
      {
        hostname: "127.0.0.1",
        port: options.port,
        path: options.path,
        method: "POST",
        headers: {
          [CONTROL_TOKEN_HEADER]: options.controlToken,
          "content-type": "application/json",
        },
      },
      (incoming) => {
        const chunks: Buffer[] = [];
        incoming.on("data", (chunk: Buffer | string) => {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        });
        incoming.once("error", reject);
        incoming.once("end", () => {
          const raw = Buffer.concat(chunks).toString("utf8");
          let body: unknown = raw;
          if (raw !== "") {
            try {
              body = JSON.parse(raw) as unknown;
            } catch {
              // Preserve an unexpected non-JSON response for the caller's assertion.
            }
          }
          resolve({ status: incoming.statusCode ?? 0, body });
        });
      },
    );
    request.setTimeout(options.timeoutMs ?? 10_000, () => request.destroy(new Error("chunked request timed out")));
    request.once("error", reject);
  });
  return {
    response,
    write: (chunk) => request.write(chunk),
    end: (chunk) => request.end(chunk),
    destroy: () => request.destroy(),
  };
}

interface SseWaiter {
  readonly predicate: (event: SseEvent) => boolean;
  readonly resolve: (event: SseEvent) => void;
  readonly reject: (error: Error) => void;
  readonly timer: NodeJS.Timeout;
}

/** A small real node:http SSE client with replayable observations for negative assertions. */
export class SseProbe {
  readonly events: SseEvent[] = [];

  #request: http.ClientRequest | undefined;
  #response: http.IncomingMessage | undefined;
  #buffer = "";
  #waiters = new Set<SseWaiter>();

  static async connect(options: {
    readonly port: number;
    readonly controlToken: string;
    readonly timeoutMs?: number;
  }): Promise<SseProbe> {
    const probe = new SseProbe();
    await probe.#connect(options);
    return probe;
  }

  async #connect(options: {
    readonly port: number;
    readonly controlToken: string;
    readonly timeoutMs?: number;
  }): Promise<void> {
    await new Promise<void>((resolve, reject) => {
      const path = `/events?control_token=${encodeURIComponent(options.controlToken)}`;
      const request = http.get({ hostname: "127.0.0.1", port: options.port, path }, (response) => {
        if (response.statusCode !== 200) {
          response.resume();
          reject(new Error(`SSE returned HTTP ${response.statusCode ?? 0}`));
          return;
        }
        clearTimeout(connectTimer);
        this.#response = response;
        response.setEncoding("utf8");
        response.on("data", (chunk: string) => this.#consume(chunk));
        response.once("error", (error) => this.#fail(error));
        response.once("end", () => this.#fail(new Error("SSE stream ended")));
        resolve();
      });
      this.#request = request;
      request.once("error", (error) => {
        clearTimeout(connectTimer);
        reject(error);
        this.#fail(error);
      });
      const connectTimer = setTimeout(
        () => request.destroy(new Error("SSE connection timed out")),
        options.timeoutMs ?? 5_000,
      );
    });
  }

  #consume(chunk: string): void {
    this.#buffer += chunk.replaceAll("\r\n", "\n");
    for (;;) {
      const boundary = this.#buffer.indexOf("\n\n");
      if (boundary < 0) return;
      const block = this.#buffer.slice(0, boundary);
      this.#buffer = this.#buffer.slice(boundary + 2);
      const lines = block.split("\n");
      let event = "message";
      const data: string[] = [];
      for (const line of lines) {
        if (line.startsWith(":")) continue;
        if (line.startsWith("event:")) event = line.slice("event:".length).trimStart();
        else if (line.startsWith("data:")) data.push(line.slice("data:".length).trimStart());
      }
      if (data.length === 0) continue;
      const rawData = data.join("\n");
      let parsed: unknown = rawData;
      try {
        parsed = JSON.parse(rawData) as unknown;
      } catch {
        // SSE permits arbitrary text; JSON is a convention of this Fleet server.
      }
      const observed = { event, data: parsed, rawData } satisfies SseEvent;
      this.events.push(observed);
      for (const waiter of this.#waiters) {
        if (!waiter.predicate(observed)) continue;
        clearTimeout(waiter.timer);
        this.#waiters.delete(waiter);
        waiter.resolve(observed);
      }
    }
  }

  async waitFor(predicate: (event: SseEvent) => boolean, timeoutMs = 5_000): Promise<SseEvent> {
    const existing = this.events.find(predicate);
    if (existing) return existing;
    return await new Promise<SseEvent>((resolve, reject) => {
      const waiter: SseWaiter = {
        predicate,
        resolve,
        reject,
        timer: setTimeout(() => {
          this.#waiters.delete(waiter);
          reject(new Error(`timed out waiting for SSE event; observed ${this.events.map((e) => e.event).join(", ")}`));
        }, timeoutMs),
      };
      this.#waiters.add(waiter);
    });
  }

  #fail(error: Error): void {
    for (const waiter of this.#waiters) {
      clearTimeout(waiter.timer);
      waiter.reject(error);
    }
    this.#waiters.clear();
  }

  close(): void {
    this.#response?.destroy();
    this.#request?.destroy();
    this.#fail(new Error("SSE probe closed"));
  }
}
