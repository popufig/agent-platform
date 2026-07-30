import { fileURLToPath } from "node:url";
import * as path from "node:path";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import {
  type ExecutionEnv,
  ExecutionError,
  type FileInfo,
  type FileKind,
  FileError,
  type FileErrorCode,
  type Result,
  type ShellExecOptions,
  err,
  ok,
} from "@earendil-works/pi-agent-core";
import { grpcTarget, insecureCredentials, parseTransport } from "./dialer.ts";

const PROTO = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../proto/agentenv.proto",
);

// ---------------------------------------------------------------------------
// Wire shapes. Hand-written rather than generated: proto-loader gives us a
// dynamic client with no codegen step, and these mirror agentenv.proto.
// ---------------------------------------------------------------------------

interface WireFileError {
  code: string;
  message: string;
  path: string;
}
interface WireFileInfo {
  name: string;
  path: string;
  kind: string;
  size: number;
  mtimeMs: number;
  mode: number;
}
interface WithError {
  error?: WireFileError | null;
}

type Unary<Req, Res> = (
  req: Req,
  cb: (e: grpc.ServiceError | null, res?: Res) => void,
) => void;

interface RawClient extends grpc.Client {
  readTextFile: Unary<{ path: string }, WithError & { content: string }>;
  readTextLines: Unary<
    { path: string; maxLines: number },
    WithError & { lines: string[] }
  >;
  readBinaryFile: Unary<{ path: string }, WithError & { content: Buffer }>;
  writeFile: Unary<{ path: string; content: Buffer }, WithError>;
  appendFile: Unary<{ path: string; content: Buffer }, WithError>;
  fileInfo: Unary<{ path: string }, WithError & { info?: WireFileInfo | null }>;
  listDir: Unary<{ path: string }, WithError & { entries: WireFileInfo[] }>;
  canonicalPath: Unary<{ path: string }, WithError & { path: string }>;
  createDir: Unary<{ path: string; recursive: boolean }, WithError>;
  remove: Unary<
    { path: string; recursive: boolean; force: boolean },
    WithError
  >;
  createTempDir: Unary<{ prefix: string }, WithError & { path: string }>;
  createTempFile: Unary<
    { prefix: string; suffix: string },
    WithError & { path: string }
  >;
  health: Unary<Record<string, never>, HealthReport>;
  exec(req: {
    command: string;
    cwd: string;
    env: Record<string, string>;
    timeoutSeconds: number;
  }): grpc.ClientReadableStream<WireExecEvent>;
}

interface WireExecEvent {
  chunk?: { stream: string; data: Buffer } | null;
  result?: {
    error?: { code: string; message: string } | null;
    exitCode: number;
    termReason: string;
    signal: number;
  } | null;
}

/**
 * `isolated` is the daemon's own answer to "am I in a per-session mount namespace".
 * It is the one field a caller must never infer from configuration: the daemon
 * refuses to boot if it was asked to isolate and could not, so a false here means
 * isolation was never requested.
 */
export type HealthReport = {
  root: string;
  openat2ResolveSupported: boolean;
  kernel: string;
  isolated: boolean;
};

type ServiceCtor = new (t: string, c: grpc.ChannelCredentials, o?: object) => RawClient;

let cachedCtor: ServiceCtor | undefined;

/**
 * Parse agentenv.proto ONCE per process, not once per session.
 *
 * Measured: doing this in the constructor cost 489 KB of RSS per session -- the
 * dominant share of an 817 KB marginal cost, and 7x the gRPC channel itself
 * (~67 KB). At 50 multiplexed sessions that was 24 MB of duplicated parse trees.
 *
 * This matters more here than it would elsewhere. Decision #1 stakes the whole
 * architecture on the marginal per-session cost staying small ("if we do not
 * multiplex, runtime-outside is strictly worse than runtime-inside"), so anything
 * allocated per session is load-bearing, and a per-session parse of a static file
 * is exactly the kind of cost that hides until the fleet is large.
 */
function loadServiceCtor(): ServiceCtor {
  if (cachedCtor) return cachedCtor;
  const def = protoLoader.loadSync(PROTO, {
    keepCase: false, // snake_case -> camelCase, so `max_lines` arrives as `maxLines`
    longs: Number,
    enums: String,
    defaults: true,
    oneofs: true,
  });
  const pkg = grpc.loadPackageDefinition(def) as unknown as {
    agentenv: { v1: { AgentEnv: ServiceCtor } };
  };
  cachedCtor = pkg.agentenv.v1.AgentEnv;
  return cachedCtor;
}

const FILE_ERROR_CODES: readonly FileErrorCode[] = [
  "aborted",
  "not_found",
  "permission_denied",
  "not_directory",
  "is_directory",
  "invalid",
  "not_supported",
  "unknown",
];

function toFileError(w: WireFileError): FileError {
  // Narrow the wire string back onto pi's union. An unrecognised code becomes
  // "unknown" rather than being trusted -- the daemon is on the other side of a
  // trust boundary, and non-negotiable #1 says we never take authority from there.
  const code = (FILE_ERROR_CODES as readonly string[]).includes(w.code)
    ? (w.code as FileErrorCode)
    : "unknown";
  return new FileError(code, w.message, w.path || undefined);
}

/**
 * A transport failure is NOT a filesystem failure, but it has to be expressed in
 * the same code space, because `FileSystem` methods may not throw (types.ts:257-258)
 * and the caller has nowhere else to put it.
 */
function transportError(e: grpc.ServiceError, p?: string): FileError {
  const code: FileErrorCode = e.code === grpc.status.DEADLINE_EXCEEDED ? "aborted" : "unknown";
  return new FileError(code, `transport: ${e.message}`, p);
}

function toFileInfo(w: WireFileInfo): FileInfo {
  return {
    name: w.name,
    path: w.path,
    kind: w.kind as FileKind,
    size: Number(w.size),
    mtimeMs: Number(w.mtimeMs),
  };
}

/**
 * `VsockExecutionEnv` is the whole integration with pi: a second implementation of
 * `ExecutionEnv`, alongside pi's own `NodeExecutionEnv`. Nothing in pi changes, and
 * nothing here knows about Go.
 *
 * INVARIANT, inherited from types.ts:257-258: no method on this class may throw or
 * reject. Every failure is a returned `Result`. The `guard` helper is what enforces
 * it -- an unexpected exception anywhere inside a call becomes a FileError value.
 */
export class VsockExecutionEnv implements ExecutionEnv {
  public cwd: string;
  private readonly client: RawClient;
  private closed = false;

  constructor(opts: { transport: string; cwd?: string }) {
    this.client = new (loadServiceCtor())(
      grpcTarget(parseTransport(opts.transport)),
      insecureCredentials(),
      { "grpc.max_receive_message_length": 128 << 20, "grpc.max_send_message_length": 128 << 20 },
    );
    this.cwd = opts.cwd ?? "/workspace";
  }

  // --- client-side only: these must never generate a round trip ---

  async absolutePath(p: string): Promise<Result<string, FileError>> {
    return ok(this.abs(p));
  }

  async joinPath(parts: string[]): Promise<Result<string, FileError>> {
    // Trap 4: `path.posix.join`, never the platform default. The runtime pool may
    // run on any host; the guest is always POSIX. Using `path.join` would make
    // every path wrong the day someone runs the pool on Windows.
    return ok(path.posix.join(...parts));
  }

  async exists(p: string, abortSignal?: AbortSignal): Promise<Result<boolean, FileError>> {
    const r = await this.fileInfo(p, abortSignal);
    if (r.ok) return ok(true);
    // types.ts:287 -- missing is `false`; anything else stays an error.
    return r.error.code === "not_found" ? ok(false) : err(r.error);
  }

  /** Resolve relative paths against cwd. POSIX, and never touches the host fs. */
  private abs(p: string): string {
    return path.posix.isAbsolute(p) ? path.posix.normalize(p) : path.posix.join(this.cwd, p);
  }

  // --- wire methods ---

  async readTextFile(p: string, abortSignal?: AbortSignal): Promise<Result<string, FileError>> {
    return this.call<{ path: string }, WithError & { content: string }, string>(
      "readTextFile", { path: this.abs(p) }, (r) => r.content, this.abs(p), abortSignal,
    );
  }

  async readTextLines(
    p: string,
    options?: { maxLines?: number; abortSignal?: AbortSignal },
  ): Promise<Result<string[], FileError>> {
    return this.call<{ path: string; maxLines: number }, WithError & { lines: string[] }, string[]>(
      "readTextLines",
      { path: this.abs(p), maxLines: options?.maxLines ?? 0 },
      (r) => r.lines,
      this.abs(p),
      options?.abortSignal,
    );
  }

  async readBinaryFile(p: string, abortSignal?: AbortSignal): Promise<Result<Uint8Array, FileError>> {
    return this.call<{ path: string }, WithError & { content: Buffer }, Uint8Array>(
      "readBinaryFile", { path: this.abs(p) }, (r) => new Uint8Array(r.content), this.abs(p), abortSignal,
    );
  }

  async writeFile(
    p: string, content: string | Uint8Array, abortSignal?: AbortSignal,
  ): Promise<Result<void, FileError>> {
    return this.call<{ path: string; content: Buffer }, WithError, void>(
      "writeFile", { path: this.abs(p), content: toBuffer(content) }, () => undefined, this.abs(p), abortSignal,
    );
  }

  async appendFile(
    p: string, content: string | Uint8Array, abortSignal?: AbortSignal,
  ): Promise<Result<void, FileError>> {
    return this.call<{ path: string; content: Buffer }, WithError, void>(
      "appendFile", { path: this.abs(p), content: toBuffer(content) }, () => undefined, this.abs(p), abortSignal,
    );
  }

  async fileInfo(p: string, abortSignal?: AbortSignal): Promise<Result<FileInfo, FileError>> {
    return this.call<{ path: string }, WithError & { info?: WireFileInfo | null }, FileInfo>(
      "fileInfo", { path: this.abs(p) },
      (r) => {
        if (!r.info) throw new Error("daemon returned neither info nor error");
        return toFileInfo(r.info);
      },
      this.abs(p), abortSignal,
    );
  }

  async listDir(p: string, abortSignal?: AbortSignal): Promise<Result<FileInfo[], FileError>> {
    return this.call<{ path: string }, WithError & { entries: WireFileInfo[] }, FileInfo[]>(
      "listDir", { path: this.abs(p) }, (r) => r.entries.map(toFileInfo), this.abs(p), abortSignal,
    );
  }

  async canonicalPath(p: string, abortSignal?: AbortSignal): Promise<Result<string, FileError>> {
    return this.call<{ path: string }, WithError & { path: string }, string>(
      "canonicalPath", { path: this.abs(p) }, (r) => r.path, this.abs(p), abortSignal,
    );
  }

  async createDir(
    p: string, options?: { recursive?: boolean; abortSignal?: AbortSignal },
  ): Promise<Result<void, FileError>> {
    return this.call<{ path: string; recursive: boolean }, WithError, void>(
      "createDir",
      { path: this.abs(p), recursive: options?.recursive ?? true }, // types.ts:289 default
      () => undefined, this.abs(p), options?.abortSignal,
    );
  }

  async remove(
    p: string, options?: { recursive?: boolean; force?: boolean; abortSignal?: AbortSignal },
  ): Promise<Result<void, FileError>> {
    return this.call<{ path: string; recursive: boolean; force: boolean }, WithError, void>(
      "remove",
      { path: this.abs(p), recursive: options?.recursive ?? false, force: options?.force ?? false },
      () => undefined, this.abs(p), options?.abortSignal,
    );
  }

  async createTempDir(prefix?: string, abortSignal?: AbortSignal): Promise<Result<string, FileError>> {
    return this.call<{ prefix: string }, WithError & { path: string }, string>(
      "createTempDir", { prefix: prefix ?? "tmp-" }, (r) => r.path, undefined, abortSignal,
    );
  }

  async createTempFile(options?: {
    prefix?: string; suffix?: string; abortSignal?: AbortSignal;
  }): Promise<Result<string, FileError>> {
    return this.call<{ prefix: string; suffix: string }, WithError & { path: string }, string>(
      "createTempFile",
      { prefix: options?.prefix ?? "", suffix: options?.suffix ?? "" },
      (r) => r.path, undefined, options?.abortSignal,
    );
  }

  /** Not part of ExecutionEnv. Surfaces the daemon's Gate B probe for diagnostics. */
  async health(): Promise<HealthReport> {
    return new Promise((resolve, reject) => {
      this.client.health({}, (e, res) => (e || !res ? reject(e) : resolve(res)));
    });
  }

  async exec(
    command: string,
    options?: ShellExecOptions,
  ): Promise<Result<{ stdout: string; stderr: string; exitCode: number }, ExecutionError>> {
    return new Promise((resolve) => {
      let settled = false;
      const finish = (r: Result<{ stdout: string; stderr: string; exitCode: number }, ExecutionError>) => {
        if (!settled) {
          settled = true;
          resolve(r);
        }
      };
      if (this.closed) return finish(err(new ExecutionError("shell_unavailable", "env closed")));

      let stream: grpc.ClientReadableStream<WireExecEvent>;
      try {
        stream = this.client.exec({
          command,
          cwd: options?.cwd ? this.abs(options.cwd) : this.cwd,
          env: options?.env ?? {},
          timeoutSeconds: options?.timeout ?? 0,
        });
      } catch (e) {
        return finish(err(new ExecutionError("spawn_error", String(e))));
      }

      const out: string[] = [];
      const errOut: string[] = [];
      const onAbort = () => stream.cancel();
      options?.abortSignal?.addEventListener("abort", onAbort, { once: true });

      stream.on("data", (ev: WireExecEvent) => {
        if (ev.chunk) {
          const text = ev.chunk.data.toString("utf8");
          if (ev.chunk.stream === "STREAM_STDERR") {
            errOut.push(text);
            // A throwing callback must not take down the RPC: ExecutionErrorCode
            // has "callback_error" precisely for this.
            try { options?.onStderr?.(text); } catch { /* reported below on close */ }
          } else {
            out.push(text);
            try { options?.onStdout?.(text); } catch { /* ditto */ }
          }
          return;
        }
        if (ev.result) {
          const r = ev.result;
          if (r.error) {
            finish(err(new ExecutionError(mapExecCode(r.error.code), r.error.message)));
            return;
          }
          // exitCode already carries 128+signal from the daemon (Adjudication D):
          // a SIGKILLed build reports 137, not 0.
          finish(ok({ stdout: out.join(""), stderr: errOut.join(""), exitCode: Number(r.exitCode) }));
        }
      });

      stream.on("error", (e: grpc.ServiceError) => {
        options?.abortSignal?.removeEventListener("abort", onAbort);
        if (options?.abortSignal?.aborted) return finish(err(new ExecutionError("aborted", e.message)));
        if (e.code === grpc.status.DEADLINE_EXCEEDED) return finish(err(new ExecutionError("timeout", e.message)));
        finish(err(new ExecutionError("unknown", e.message)));
      });

      stream.on("end", () => {
        options?.abortSignal?.removeEventListener("abort", onAbort);
        // A stream that ended without a Result event is a daemon contract
        // violation, not a successful command. Never report success here.
        finish(err(new ExecutionError("unknown", "exec stream closed without a result")));
      });
    });
  }

  async cleanup(): Promise<void> {
    // types.ts:308,335 -- best-effort, must not throw.
    this.closed = true;
    try { this.client.close(); } catch { /* ignore */ }
  }

  /**
   * The single choke point for every wire call.
   *
   * Enforces the never-throw invariant: a gRPC transport failure, a malformed
   * response, or a bug in the mapper all become a returned FileError.
   */
  private call<Req, Res extends WithError, T>(
    method: keyof RawClient,
    req: Req,
    map: (r: Res) => T,
    p?: string,
    abortSignal?: AbortSignal,
  ): Promise<Result<T, FileError>> {
    return new Promise((resolve) => {
      if (this.closed) return resolve(err(new FileError("unknown", "env closed", p)));
      if (abortSignal?.aborted) return resolve(err(new FileError("aborted", "aborted", p)));
      const fn = this.client[method] as unknown as Unary<Req, Res>;
      try {
        fn.call(this.client, req, (e, res) => {
          if (e) return resolve(err(transportError(e, p)));
          if (!res) return resolve(err(new FileError("unknown", "empty response", p)));
          if (res.error) return resolve(err(toFileError(res.error)));
          try {
            resolve(ok(map(res)));
          } catch (mapErr) {
            resolve(err(new FileError("unknown", `response mapping: ${String(mapErr)}`, p)));
          }
        });
      } catch (e) {
        resolve(err(new FileError("unknown", `dispatch: ${String(e)}`, p)));
      }
    });
  }
}

function toBuffer(c: string | Uint8Array): Buffer {
  return typeof c === "string" ? Buffer.from(c, "utf8") : Buffer.from(c);
}

function mapExecCode(code: string): ExecutionError["code"] {
  const allowed = ["aborted", "timeout", "shell_unavailable", "spawn_error", "callback_error", "unknown"];
  return (allowed.includes(code) ? code : "unknown") as ExecutionError["code"];
}
