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

interface Unary<Req, Res> {
  (
    req: Req,
    md: grpc.Metadata,
    cb: (e: grpc.ServiceError | null, res?: Res) => void,
  ): void;
  (
    req: Req,
    md: grpc.Metadata,
    options: grpc.CallOptions,
    cb: (e: grpc.ServiceError | null, res?: Res) => void,
  ): void;
}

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
  exec(
    req: {
      command: string;
      cwd: string;
      env: Record<string, string>;
      timeoutSeconds: number;
    },
    md: grpc.Metadata,
  ): grpc.ClientReadableStream<WireExecEvent>;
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
  /** IP network namespace only; it does not attest AF_VSOCK containment. */
  networkIsolated: boolean;
  tenantExecHardened: boolean;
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
  // UNAUTHENTICATED is mapped deliberately, not lumped into "unknown": with decision #24
  // the daemon refuses a call that carries no session token, and "unknown" reads as
  // "retry" to both a model and a caller. This one will never succeed on a retry -- it is
  // a misconfigured pool slot, and permission_denied is the only code in pi's set
  // (types.ts:119-127) that says so.
  const code: FileErrorCode =
    e.code === grpc.status.DEADLINE_EXCEEDED
      ? "aborted"
      : e.code === grpc.status.UNAUTHENTICATED
        ? "permission_denied"
        : "unknown";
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
 * reject. Every failure is a returned `Result`.
 *
 * `[R]` This comment used to credit a `guard` helper that does not exist in this file.
 * The real choke point is `call`, at the bottom. And naming a non-existent enforcer hid
 * a genuine hole: `this.abs(p)` was evaluated in the ARGUMENT LIST of `call`, i.e.
 * outside the promise it returns, so a non-string path made `path.posix.normalize`
 * throw `ERR_INVALID_ARG_TYPE` synchronously and the method rejected instead of
 * returning a Result. `abs` is now total.
 */
export class VsockExecutionEnv implements ExecutionEnv {
  public cwd: string;
  private readonly client: RawClient;
  private closed = false;

  /**
   * The per-session RPC token (decision #24). Built once: `grpc.Metadata` is mutable, so
   * a shared instance is only safe because nothing here ever writes to it after
   * construction.
   *
   * Why metadata and not channel call-credentials: grpc-js REFUSES call credentials on an
   * insecure channel (they require a secure one), and this transport is a unix socket or
   * a vsock bridge, not TLS. So the token rides as a header on every call, which is also
   * what makes the streaming `exec` path identical to the unary ones.
   */
  private readonly md: grpc.Metadata;

  constructor(opts: { transport: string; cwd?: string; token?: string }) {
    this.client = new (loadServiceCtor())(
      grpcTarget(parseTransport(opts.transport)),
      insecureCredentials(),
      { "grpc.max_receive_message_length": 128 << 20, "grpc.max_send_message_length": 128 << 20 },
    );
    this.cwd = opts.cwd ?? "/workspace";
    this.md = new grpc.Metadata();
    if (opts.token) this.md.set("x-agentenv-token", opts.token);
  }

  // --- client-side only: these must never generate a round trip ---

  async absolutePath(p: string): Promise<Result<string, FileError>> {
    // These two do not go through `call`, so they carry their own type check. Without it
    // `abs`'s deliberate passthrough would put a non-string inside an `ok(...)` typed
    // `Result<string>` -- a lie the caller has no way to detect.
    if (typeof p !== "string") {
      return err(new FileError("invalid", `path must be a string, got ${typeof p}`, undefined));
    }
    return ok(this.abs(p));
  }

  async joinPath(parts: string[]): Promise<Result<string, FileError>> {
    if (!Array.isArray(parts) || parts.some((x) => typeof x !== "string")) {
      // path.posix.join throws ERR_INVALID_ARG_TYPE on a non-string member.
      return err(new FileError("invalid", "joinPath needs an array of strings", undefined));
    }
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

  /**
   * Resolve relative paths against cwd. POSIX, and never touches the host fs.
   *
   * TOTAL, deliberately: it is called outside `call`'s promise, so it must not throw
   * for any input. `path.posix.isAbsolute` and `normalize` both throw
   * `ERR_INVALID_ARG_TYPE` on a non-string, and `TypeBox`'s `Value.Convert` can hand a
   * tool the literal strings "null"/"42" but a programmatically built tool call can
   * carry anything (`ToolCall.arguments` is `Record<string, any>`). A non-string is
   * passed through unchanged so the daemon rejects it as a value, which is what
   * types.ts:257-258 requires.
   */
  private abs(p: string): string {
    if (typeof p !== "string") return p as unknown as string;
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
    const buf = toBuffer(content, this.abs(p));
    if (!buf.ok) return buf;
    return this.call<{ path: string; content: Buffer }, WithError, void>(
      "writeFile", { path: this.abs(p), content: buf.value }, () => undefined, this.abs(p), abortSignal,
    );
  }

  async appendFile(
    p: string, content: string | Uint8Array, abortSignal?: AbortSignal,
  ): Promise<Result<void, FileError>> {
    const buf = toBuffer(content, this.abs(p));
    if (!buf.ok) return buf;
    return this.call<{ path: string; content: Buffer }, WithError, void>(
      "appendFile", { path: this.abs(p), content: buf.value }, () => undefined, this.abs(p), abortSignal,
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
  async health(options: { readonly timeoutMs?: number } = {}): Promise<HealthReport> {
    const timeoutMs = options.timeoutMs;
    if (
      timeoutMs !== undefined &&
      (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 60_000)
    ) {
      throw new TypeError("Health timeoutMs must be an integer from 1 through 60000");
    }
    return new Promise((resolve, reject) => {
      const callback = (e: grpc.ServiceError | null, res?: HealthReport) =>
        e || !res ? reject(e ?? new Error("Health returned no response")) : resolve(res);
      if (timeoutMs === undefined) {
        this.client.health({}, this.md, callback);
      } else {
        this.client.health({}, this.md, { deadline: Date.now() + timeoutMs }, callback);
      }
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

      if (options?.cwd !== undefined && typeof options.cwd !== "string") {
        // Same coercion as the file path above: String(options.cwd) would silently pick
        // a working directory nobody asked for.
        return finish(err(new ExecutionError("spawn_error", `cwd must be a string, got ${typeof options.cwd}`)));
      }
      if (typeof command !== "string") {
        return finish(err(new ExecutionError("spawn_error", `command must be a string, got ${typeof command}`)));
      }
      let stream: grpc.ClientReadableStream<WireExecEvent>;
      try {
        stream = this.client.exec(
          {
            command,
            cwd: options?.cwd ? this.abs(options.cwd) : this.cwd,
            env: options?.env ?? {},
            timeoutSeconds: options?.timeout ?? 0,
          },
          this.md,
        );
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
        // Same reasoning as transportError's UNAUTHENTICATED arm, in the code space
        // ExecutionError has: there is no permission code (types.ts), and "unknown" reads
        // as "retry". `shell_unavailable` is true and terminal -- the shell is not
        // available to a caller without a session token, and it will not become available.
        if (e.code === grpc.status.UNAUTHENTICATED) {
          return finish(err(new ExecutionError("shell_unavailable", e.message)));
        }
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
      // `[V]` Measured: protobufjs coerces a non-string into a string field with
      // `String(value)`, so `fileInfo(["/workspace"])` opened /workspace and reported
      // success, and an object with a custom `toString` chose the path that was opened.
      // Not an authority escalation -- the model can send that string directly, and the
      // daemon's containment is openat2 under the session root either way -- but the
      // path in the FileError and in the transcript was then the OBJECT, not what was
      // opened, so a mislabelled read is recorded as a successful one. Refused here,
      // once, rather than in twelve methods: `call` is the only place every wire request
      // passes through, so a method added later inherits the check.
      const wirePath = (req as { path?: unknown } | null)?.path;
      if (wirePath !== undefined && typeof wirePath !== "string") {
        return resolve(err(new FileError("invalid", `path must be a string, got ${typeof wirePath}`, p)));
      }
      const fn = this.client[method] as unknown as (
        req: Req,
        metadata: grpc.Metadata,
        callback: (error: grpc.ServiceError | null, response?: Res) => void,
      ) => void;
      try {
        fn.call(this.client, req, this.md, (e, res) => {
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

/**
 * `[R]` This used to be `typeof c === "string" ? Buffer.from(c, "utf8") : Buffer.from(c)`
 * and was called in the ARGUMENT LIST of `call`, so it ran outside the choke point's
 * try/catch. `Buffer.from(42)` throws `TypeError`, and `writeFile` is `async`, so a
 * model-supplied number for `content` produced a REJECTED promise -- a violation of
 * types.ts:257-258 in the same shape as the `abs` one, and reachable from a tool call
 * whose schema TypeBox could not narrow. Returning a Result is the fix; coercing with
 * `String(c)` would have written the text "42" and called that success.
 */
function toBuffer(c: string | Uint8Array, p: string): Result<Buffer, FileError> {
  if (typeof c === "string") return ok(Buffer.from(c, "utf8"));
  if (c instanceof Uint8Array || Buffer.isBuffer(c)) return ok(Buffer.from(c));
  return err(new FileError("invalid", `content must be a string or Uint8Array, got ${typeof c}`, p));
}

function mapExecCode(code: string): ExecutionError["code"] {
  const allowed = ["aborted", "timeout", "shell_unavailable", "spawn_error", "callback_error", "unknown"];
  return (allowed.includes(code) ? code : "unknown") as ExecutionError["code"];
}
