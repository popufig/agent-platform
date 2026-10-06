import { fileURLToPath } from "node:url";
import * as path from "node:path";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import type { Context } from "@earendil-works/chord";
import { BACKGROUND_CONTEXT } from "@earendil-works/chord/context";
import {
  type BinaryReader,
  type DirReader,
  type ExecutionEnv,
  ExecutionError,
  type FileInfo,
  type FileKind,
  type FileWatcher,
  FileError,
  type FileErrorCode,
  LineScanner,
  type LineScan,
  type Result,
  type ShellExecOptions,
  type ShellExecResult,
  StreamDecoder,
  type TextLine,
  type TextLineReader,
  err,
  ok,
} from "@earendil-works/pi-durable/env";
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
  ino: number;
  dev: number;
}
interface WithError {
  error?: WireFileError | null;
}

type Unary<Req, Res> = (
  req: Req,
  md: grpc.Metadata,
  cb: (e: grpc.ServiceError | null, res?: Res) => void,
) => void;

interface RawClient extends grpc.Client {
  readTextFile: Unary<{ path: string }, WithError & { content: string }>;
  readRange: Unary<
    { path: string; offset: number; length: number; noFollow: boolean },
    WithError & { data: Buffer; info?: WireFileInfo | null }
  >;
  rename: Unary<{ source: string; destination: string }, WithError>;
  truncate: Unary<{ path: string; size: number }, WithError>;
  flush: Unary<{ path: string }, WithError>;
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
      timeoutMs: number;
      argv: string[];
      noInheritEnv: boolean;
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

/** Bytes per ReadRange call: well under the daemon's 64 MiB single-read cap. */
const RANGE_CHUNK = 4 << 20;
const MAX_TIMEOUT_SECONDS = 24 * 3600;

const abortedFile = (p?: string) => err<never, FileError>(new FileError("aborted", "aborted", p));

/**
 * `VsockExecutionEnv` is the whole integration with pi: an implementation of pi-durable's
 * `ExecutionEnv` (decision #87) whose every operation is an RPC to the Session's daemon.
 * Nothing in pi changes, and nothing here knows about Go.
 *
 * INVARIANT: no method may throw or reject. Every failure is a returned `Result`.
 *
 * What runs here rather than on the wire, and why: the BinaryReader's line scan and the
 * text line reader are pi's own `LineScanner` / `StreamDecoder` over `ReadRange` bytes, so
 * decoded sizes and line boundaries are exactly the reference implementation's; the daemon
 * stays stateless (a reader is pinned to the inode it opened, and refuses a replacement).
 * `watch` is `not_supported`: nothing on this platform loads resources from a sandbox.
 */
export class VsockExecutionEnv implements ExecutionEnv {
  /** One file namespace per sandbox. */
  readonly id: string;
  public cwd: string;
  private readonly client: RawClient;
  private closed = false;
  private readonly active = new Set<grpc.ClientReadableStream<WireExecEvent>>();

  /**
   * The per-session RPC token (decision #24), sent as metadata on every call: grpc-js
   * refuses call credentials on an insecure channel, and this is a unix socket or vsock.
   */
  private readonly md: grpc.Metadata;

  constructor(opts: { transport: string; cwd?: string; token?: string }) {
    this.client = new (loadServiceCtor())(
      grpcTarget(parseTransport(opts.transport)),
      insecureCredentials(),
      { "grpc.max_receive_message_length": 128 << 20, "grpc.max_send_message_length": 128 << 20 },
    );
    this.id = `agentenv:${opts.transport}`;
    this.cwd = opts.cwd ?? "/workspace";
    this.md = new grpc.Metadata();
    if (opts.token) this.md.set("x-agentenv-token", opts.token);
  }

  // --- client-side only: these never generate a round trip ---

  async absolutePath(p: string, _context: Context): Promise<Result<string, FileError>> {
    if (typeof p !== "string") return err(new FileError("invalid", `path must be a string, got ${typeof p}`));
    return ok(this.abs(p));
  }

  async joinPath(parts: string[], _context: Context): Promise<Result<string, FileError>> {
    if (!Array.isArray(parts) || parts.some((x) => typeof x !== "string")) {
      return err(new FileError("invalid", "joinPath needs an array of strings"));
    }
    // POSIX always: the guest is Linux whatever the host is.
    return ok(path.posix.join(...parts));
  }

  async exists(p: string, context: Context): Promise<Result<boolean, FileError>> {
    const r = await this.fileInfo(p, context);
    if (r.ok) return ok(true);
    return r.error.code === "not_found" ? ok(false) : err(r.error);
  }

  /** Total: called outside `call`'s promise, so it never throws; a non-string passes through for the daemon to refuse. */
  private abs(p: string): string {
    if (typeof p !== "string") return p as unknown as string;
    return path.posix.isAbsolute(p) ? path.posix.normalize(p) : path.posix.join(this.cwd, p);
  }

  // --- reads ---

  async readTextFile(p: string, context: Context): Promise<Result<string, FileError>> {
    return this.call<{ path: string }, WithError & { content: string }, string>(
      "readTextFile", { path: this.abs(p) }, (r) => r.content, this.abs(p), context,
    );
  }

  async readBinaryFile(p: string, context: Context): Promise<Result<Uint8Array, FileError>> {
    return this.call<{ path: string }, WithError & { content: Buffer }, Uint8Array>(
      "readBinaryFile", { path: this.abs(p) }, (r) => new Uint8Array(r.content), this.abs(p), context,
    );
  }

  private range(p: string, offset: number, length: number, noFollow: boolean, context: Context) {
    return this.call<
      { path: string; offset: number; length: number; noFollow: boolean },
      WithError & { data: Buffer; info?: WireFileInfo | null },
      { data: Uint8Array; info: WireFileInfo }
    >(
      "readRange", { path: p, offset, length, noFollow },
      (r) => {
        if (!r.info) throw new Error("daemon returned no file info");
        return { data: new Uint8Array(r.data), info: r.info };
      },
      p, context,
    );
  }

  async openBinaryReader(
    p: string, options: { noFollow?: boolean } | undefined, context: Context,
  ): Promise<Result<BinaryReader, FileError>> {
    const at = this.abs(p);
    const first = await this.range(at, 0, 0, options?.noFollow === true, context);
    if (!first.ok) return first;
    return ok(new RangeReader(this, at, first.value.info));
  }

  /** @internal RangeReader's wire access, identity-checked against the opened inode. */
  async readPinned(at: string, pin: WireFileInfo, offset: number, length: number, context: Context) {
    const r = await this.range(at, offset, length, false, context);
    if (!r.ok) return r;
    if (Number(r.value.info.ino) !== Number(pin.ino) || Number(r.value.info.dev) !== Number(pin.dev)) {
      return err<never, FileError>(new FileError("invalid", "the file was replaced after it was opened", at));
    }
    return r;
  }

  async openTextLineReader(p: string, context: Context): Promise<Result<TextLineReader, FileError>> {
    const opened = await this.openBinaryReader(p, undefined, context);
    if (!opened.ok) return opened;
    return ok(new RangeTextLineReader(opened.value as RangeReader, this.abs(p)));
  }

  async readTextLines(
    p: string, options: { maxLines?: number } | undefined, context: Context,
  ): Promise<Result<string[], FileError>> {
    if (options?.maxLines !== undefined && options.maxLines <= 0) return ok([]);
    const opened = await this.openTextLineReader(p, context);
    if (!opened.ok) return opened;
    const lines: string[] = [];
    try {
      while (options?.maxLines === undefined || lines.length < options.maxLines) {
        const line = await opened.value.readLine(context);
        if (!line.ok) return line;
        if (line.value === undefined) break;
        lines.push(line.value.text);
      }
      return ok(lines);
    } finally {
      await opened.value.close(context);
    }
  }

  // --- writes ---

  async writeFile(p: string, content: string | Uint8Array, context: Context): Promise<Result<void, FileError>> {
    const buf = toBuffer(content, this.abs(p));
    if (!buf.ok) return buf;
    return this.call<{ path: string; content: Buffer }, WithError, void>(
      "writeFile", { path: this.abs(p), content: buf.value }, () => undefined, this.abs(p), context,
    );
  }

  async appendFile(p: string, content: string | Uint8Array, context: Context): Promise<Result<void, FileError>> {
    const buf = toBuffer(content, this.abs(p));
    if (!buf.ok) return buf;
    return this.call<{ path: string; content: Buffer }, WithError, void>(
      "appendFile", { path: this.abs(p), content: buf.value }, () => undefined, this.abs(p), context,
    );
  }

  async truncateFile(p: string, size: number, context: Context): Promise<Result<void, FileError>> {
    if (!Number.isSafeInteger(size) || size < 0) return err(new FileError("invalid", "size must be a non-negative integer", this.abs(p)));
    return this.call<{ path: string; size: number }, WithError, void>(
      "truncate", { path: this.abs(p), size }, () => undefined, this.abs(p), context,
    );
  }

  async flushFile(p: string, context: Context): Promise<Result<void, FileError>> {
    return this.call<{ path: string }, WithError, void>("flush", { path: this.abs(p) }, () => undefined, this.abs(p), context);
  }

  async renameFile(source: string, destination: string, context: Context): Promise<Result<void, FileError>> {
    if (typeof destination !== "string") return err(new FileError("invalid", "destination must be a string", destination));
    return this.call<{ source: string; destination: string }, WithError, void>(
      "rename", { source: this.abs(source), destination: this.abs(destination) }, () => undefined, this.abs(source), context,
    );
  }

  // --- metadata ---

  async fileInfo(p: string, context: Context): Promise<Result<FileInfo, FileError>> {
    return this.call<{ path: string }, WithError & { info?: WireFileInfo | null }, FileInfo>(
      "fileInfo", { path: this.abs(p) },
      (r) => {
        if (!r.info) throw new Error("daemon returned neither info nor error");
        return toFileInfo(r.info);
      },
      this.abs(p), context,
    );
  }

  async listDir(p: string, context: Context): Promise<Result<FileInfo[], FileError>> {
    return this.call<{ path: string }, WithError & { entries: WireFileInfo[] }, FileInfo[]>(
      "listDir", { path: this.abs(p) }, (r) => r.entries.map(toFileInfo), this.abs(p), context,
    );
  }

  /**
   * One ListDir for the names, paged here (the daemon stays stateless); each page's entries
   * are re-stat'ed so one removed during enumeration is skipped, as pi's contract requires.
   */
  async openDirReader(p: string, context: Context): Promise<Result<DirReader, FileError>> {
    const listed = await this.listDir(p, context);
    if (!listed.ok) return listed;
    let rest = listed.value;
    let closed = false;
    const at = this.abs(p);
    const env = this;
    return ok({
      async next(maxEntries: number, ctx: Context) {
        if (ctx.abortSignal?.aborted) return abortedFile(at);
        if (closed) return err(new FileError("invalid", "Directory reader is closed", at));
        if (!Number.isSafeInteger(maxEntries) || maxEntries <= 0) return err(new FileError("invalid", "maxEntries must be a positive integer", at));
        const entries: FileInfo[] = [];
        while (entries.length < maxEntries && rest.length > 0) {
          const page = rest.slice(0, maxEntries - entries.length);
          rest = rest.slice(page.length);
          const fresh = await Promise.all(page.map((e) => env.fileInfo(e.path, ctx)));
          for (const f of fresh) {
            if (f.ok) entries.push(f.value);
            else if (f.error.code !== "not_found") return f;
          }
        }
        return ok({ entries, done: rest.length === 0 });
      },
      async close() {
        closed = true;
        rest = [];
      },
    });
  }

  async watch(): Promise<Result<FileWatcher, FileError>> {
    return err(new FileError("not_supported", "watch is not supported in a platform sandbox"));
  }

  async canonicalPath(p: string, context: Context): Promise<Result<string, FileError>> {
    return this.call<{ path: string }, WithError & { path: string }, string>(
      "canonicalPath", { path: this.abs(p) }, (r) => r.path, this.abs(p), context,
    );
  }

  async createDir(p: string, options: { recursive?: boolean } | undefined, context: Context): Promise<Result<void, FileError>> {
    return this.call<{ path: string; recursive: boolean }, WithError, void>(
      "createDir", { path: this.abs(p), recursive: options?.recursive ?? true }, () => undefined, this.abs(p), context,
    );
  }

  async remove(
    p: string, options: { recursive?: boolean; force?: boolean } | undefined, context: Context,
  ): Promise<Result<void, FileError>> {
    return this.call<{ path: string; recursive: boolean; force: boolean }, WithError, void>(
      "remove",
      { path: this.abs(p), recursive: options?.recursive ?? false, force: options?.force ?? false },
      () => undefined, this.abs(p), context,
    );
  }

  async createTempDir(prefix: string | undefined, context: Context): Promise<Result<string, FileError>> {
    return this.call<{ prefix: string }, WithError & { path: string }, string>(
      "createTempDir", { prefix: prefix ?? "tmp-" }, (r) => r.path, undefined, context,
    );
  }

  async createTempFile(
    options: { prefix?: string; suffix?: string } | undefined, context: Context,
  ): Promise<Result<string, FileError>> {
    return this.call<{ prefix: string; suffix: string }, WithError & { path: string }, string>(
      "createTempFile", { prefix: options?.prefix ?? "", suffix: options?.suffix ?? "" }, (r) => r.path, undefined, context,
    );
  }

  /** Not part of ExecutionEnv. Surfaces the daemon's Gate B probe for diagnostics. */
  async health(): Promise<HealthReport> {
    return new Promise((resolve, reject) => {
      this.client.health({}, this.md, (e, res) => (e || !res ? reject(e) : resolve(res)));
    });
  }

  // --- shell ---

  /**
   * Mirrors pi's NodeExecutionEnv: output only through `onOutput`, decoded per stream; the
   * complete raw output spills to a temp file in the sandbox once it crosses `spill`; a
   * timeout or abort is an error carrying the spill path. `window` is accepted and ignored:
   * every chunk is delivered (allowed, and the transport is local).
   */
  async exec(
    command: string | readonly string[], options: ShellExecOptions | undefined, context: Context,
  ): Promise<Result<ShellExecResult, ExecutionError>> {
    const signal = context.abortSignal;
    if (signal?.aborted) return err(new ExecutionError("aborted", "aborted"));
    if (this.closed) return err(new ExecutionError("shell_unavailable", "env closed"));
    const timeout = options?.timeout;
    if (timeout !== undefined && (!Number.isFinite(timeout) || timeout <= 0 || timeout > MAX_TIMEOUT_SECONDS)) {
      return err(new ExecutionError("timeout", `Invalid timeout: must be a finite number of seconds up to ${MAX_TIMEOUT_SECONDS}`));
    }
    if (options?.cwd !== undefined && typeof options.cwd !== "string") {
      return err(new ExecutionError("spawn_error", `cwd must be a string, got ${typeof options.cwd}`));
    }
    let argv: string[] = [];
    if (typeof command !== "string") {
      if (!Array.isArray(command) || command.some((a) => typeof a !== "string")) {
        return err(new ExecutionError("spawn_error", "command must be a string or an array of strings"));
      }
      if (command.length === 0) return err(new ExecutionError("spawn_error", "Empty argv: no program to run"));
      argv = [...command];
    }

    return new Promise((resolve) => {
      let settled = false;
      let callbackError: ExecutionError | undefined;
      let spillError: ExecutionError | undefined;
      const decoders = { stdout: new StreamDecoder(), stderr: new StreamDecoder() };
      // Spill: chunks before the threshold are kept; past it, everything goes to a temp file
      // in the sandbox, appended in order through one promise chain.
      const prefix: Uint8Array[] = [];
      let seenBytes = 0;
      let seenNewlines = 0;
      let spillPath: string | undefined;
      let spillChain: Promise<void> | undefined;
      const spill = (chunk: Uint8Array) => {
        if (spillError) return;
        spillChain = (spillChain ?? (async () => {
          const created = await this.createTempFile({ prefix: "pi-output-", suffix: ".log" }, context);
          if (!created.ok) throw created.error;
          spillPath = created.value;
        })()).then(async () => {
          const r = await this.appendFile(spillPath!, chunk, context);
          if (!r.ok) throw r.error;
        }).catch((e: unknown) => {
          spillError ??= new ExecutionError("unknown", `Failed to preserve complete shell output: ${String((e as Error)?.message ?? e)}`);
          stream.cancel();
        });
      };
      const emit = (text: string, which: "stdout" | "stderr") => {
        if (settled || text === "" || !options?.onOutput || callbackError) return;
        try {
          options.onOutput(text, context, { stream: which });
        } catch (e) {
          callbackError = new ExecutionError("callback_error", String((e as Error)?.message ?? e));
          stream.cancel();
        }
      };
      const settle = (r: Result<ShellExecResult, ExecutionError>) => {
        if (settled) return;
        settled = true;
        signal?.removeEventListener("abort", onAbort);
        this.active.delete(stream);
        resolve(r);
      };
      // The first outcome wins: a result event is followed by "end", and finish awaits.
      let finishing = false;
      const finish = async (r: Result<ShellExecResult, ExecutionError>) => {
        if (finishing) return;
        finishing = true;
        await spillChain;
        emit(decoders.stdout.decode(), "stdout");
        emit(decoders.stderr.decode(), "stderr");
        if (callbackError) return settle(err(callbackError));
        if (!r.ok) {
          if (spillPath !== undefined) r.error.spillPath = spillPath;
          return settle(r);
        }
        if (spillError) return settle(err(spillError));
        settle(ok({ exitCode: r.value.exitCode, ...(spillPath === undefined ? {} : { spillPath }) }));
      };

      let stream: grpc.ClientReadableStream<WireExecEvent>;
      try {
        stream = this.client.exec(
          {
            command: typeof command === "string" ? command : "",
            argv,
            cwd: options?.cwd ? this.abs(options.cwd) : this.cwd,
            env: options?.env ?? {},
            noInheritEnv: options?.inheritEnv === false,
            timeoutMs: timeout === undefined ? 0 : Math.max(1, Math.round(timeout * 1000)),
          },
          this.md,
        );
      } catch (e) {
        return settle(err(new ExecutionError("spawn_error", String(e))));
      }
      this.active.add(stream);
      const onAbort = () => stream.cancel();
      signal?.addEventListener("abort", onAbort, { once: true });

      stream.on("data", (ev: WireExecEvent) => {
        if (ev.chunk) {
          const bytes = new Uint8Array(ev.chunk.data);
          const which = ev.chunk.stream === "STREAM_STDERR" ? "stderr" : "stdout";
          emit(decoders[which].decode(bytes), which);
          const limits = options?.spill;
          if (!limits || bytes.length === 0) return;
          if (spillChain !== undefined) return spill(bytes);
          seenBytes += bytes.length;
          for (let i = bytes.indexOf(0x0a); i !== -1; i = bytes.indexOf(0x0a, i + 1)) seenNewlines++;
          const lines = seenNewlines + (bytes[bytes.length - 1] === 0x0a ? 0 : 1);
          if (seenBytes <= limits.afterBytes && lines <= limits.afterLines) {
            prefix.push(bytes);
            return;
          }
          for (const p of prefix.splice(0)) spill(p);
          spill(bytes);
          return;
        }
        if (ev.result) {
          const r = ev.result;
          if (r.error) return void finish(err(new ExecutionError(mapExecCode(r.error.code), r.error.message)));
          if (r.termReason === "TERM_REASON_TIMEOUT") return void finish(err(new ExecutionError("timeout", `timeout:${timeout}`)));
          // exitCode already carries 128+signal for a signalled process (Adjudication D).
          void finish(ok({ exitCode: Number(r.exitCode) }));
        }
      });
      stream.on("error", (e: grpc.ServiceError) => {
        if (callbackError || spillError) return void finish(ok({ exitCode: -1 }));
        if (signal?.aborted) return void finish(err(new ExecutionError("aborted", "aborted")));
        if (e.code === grpc.status.DEADLINE_EXCEEDED) return void finish(err(new ExecutionError("timeout", e.message)));
        // No session token: terminal, never "retry".
        if (e.code === grpc.status.UNAUTHENTICATED) return void finish(err(new ExecutionError("shell_unavailable", e.message)));
        void finish(err(new ExecutionError("unknown", e.message)));
      });
      stream.on("end", () => {
        // A stream that ended without a result is a daemon contract violation, never success.
        void finish(err(new ExecutionError("unknown", "exec stream closed without a result")));
      });
    });
  }

  async cleanup(_context?: Context): Promise<void> {
    this.closed = true;
    for (const s of this.active) s.cancel();
    this.active.clear();
    try { this.client.close(); } catch { /* best effort */ }
  }

  /** The single choke point for every unary wire call: never throws, never rejects. */
  private call<Req, Res extends WithError, T>(
    method: keyof RawClient, req: Req, map: (r: Res) => T, p: string | undefined, context: Context,
  ): Promise<Result<T, FileError>> {
    return new Promise((resolve) => {
      if (this.closed) return resolve(err(new FileError("unknown", "env closed", p)));
      const signal = context?.abortSignal;
      if (signal?.aborted) return resolve(abortedFile(p));
      // protobufjs would coerce a non-string path with String(value) and report success on
      // whatever that names; refused here once for every method.
      for (const key of ["path", "source", "destination"] as const) {
        const v = (req as Record<string, unknown> | null)?.[key];
        if (v !== undefined && typeof v !== "string") {
          return resolve(err(new FileError("invalid", `${key} must be a string, got ${typeof v}`, p)));
        }
      }
      const fn = this.client[method] as unknown as (
        req: Req, md: grpc.Metadata, cb: (e: grpc.ServiceError | null, res?: Res) => void,
      ) => grpc.ClientUnaryCall;
      try {
        const callHandle = fn.call(this.client, req, this.md, (e, res) => {
          signal?.removeEventListener("abort", onAbort);
          if (e) return resolve(err(signal?.aborted ? new FileError("aborted", "aborted", p) : transportError(e, p)));
          if (!res) return resolve(err(new FileError("unknown", "empty response", p)));
          if (res.error) return resolve(err(toFileError(res.error)));
          try {
            resolve(ok(map(res)));
          } catch (mapErr) {
            resolve(err(new FileError("unknown", `response mapping: ${String(mapErr)}`, p)));
          }
        });
        const onAbort = () => callHandle.cancel();
        signal?.addEventListener("abort", onAbort, { once: true });
      } catch (e) {
        resolve(err(new FileError("unknown", `dispatch: ${String(e)}`, p)));
      }
    });
  }
}

/** A BinaryReader as ReadRange calls pinned to the inode seen at open. */
class RangeReader implements BinaryReader {
  private closed = false;
  constructor(private readonly env: VsockExecutionEnv, readonly at: string, private readonly pin: WireFileInfo) {}

  private closedResult() {
    return err<never, FileError>(new FileError("invalid", "Binary reader is closed", this.at));
  }

  async info(context: Context): Promise<Result<FileInfo, FileError>> {
    if (context.abortSignal?.aborted) return abortedFile(this.at);
    if (this.closed) return this.closedResult();
    const r = await this.env.readPinned(this.at, this.pin, 0, 0, context);
    return r.ok ? ok(toFileInfo(r.value.info)) : r;
  }

  async read(offset: number, length: number, context: Context): Promise<Result<Uint8Array, FileError>> {
    if (context.abortSignal?.aborted) return abortedFile(this.at);
    if (this.closed) return this.closedResult();
    if (!Number.isSafeInteger(offset) || offset < 0 || !Number.isSafeInteger(length) || length < 0) {
      return err(new FileError("invalid", "Offset and length must be non-negative safe integers", this.at));
    }
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (total < length) {
      const r = await this.env.readPinned(this.at, this.pin, offset + total, Math.min(length - total, RANGE_CHUNK), context);
      if (!r.ok) return r;
      if (r.value.data.length === 0) break;
      chunks.push(r.value.data);
      total += r.value.data.length;
    }
    if (chunks.length === 1) return ok(chunks[0]!);
    const out = new Uint8Array(total);
    let at = 0;
    for (const c of chunks) {
      out.set(c, at);
      at += c.length;
    }
    return ok(out);
  }

  async scanLines(options: { startLine: number; endLine?: number }, context: Context): Promise<Result<LineScan, FileError>> {
    if (context.abortSignal?.aborted) return abortedFile(this.at);
    if (this.closed) return this.closedResult();
    let scanner: LineScanner;
    try {
      scanner = new LineScanner(options.startLine, options.endLine);
    } catch {
      return err(new FileError("invalid", "Invalid line range", this.at));
    }
    for (let position = 0; ; ) {
      const r = await this.env.readPinned(this.at, this.pin, position, RANGE_CHUNK, context);
      if (!r.ok) return r;
      if (r.value.data.length === 0) return ok(scanner.finish());
      scanner.push(r.value.data);
      position += r.value.data.length;
    }
  }

  async close(_context: Context): Promise<void> {
    this.closed = true;
  }
}

/** pi's NodeTextLineReader over a RangeReader: "\n"-terminated lines, decoded like the whole file. */
class RangeTextLineReader implements TextLineReader {
  private readonly decoder = new StreamDecoder();
  private offset = 0;
  private buffered = "";
  private ended = false;
  private closed = false;
  constructor(private readonly reader: RangeReader, private readonly at: string) {}

  async readLine(context: Context): Promise<Result<TextLine | undefined, FileError>> {
    if (context.abortSignal?.aborted) return abortedFile(this.at);
    if (this.closed) return err(new FileError("invalid", "Text line reader is closed", this.at));
    for (;;) {
      const nl = this.buffered.indexOf("\n");
      if (nl !== -1) {
        const text = this.buffered.slice(0, nl);
        this.buffered = this.buffered.slice(nl + 1);
        return ok({ text, terminated: true });
      }
      if (this.ended) {
        if (this.buffered.length === 0) return ok(undefined);
        const text = this.buffered;
        this.buffered = "";
        return ok({ text, terminated: false });
      }
      const r = await this.reader.read(this.offset, 64 * 1024, context);
      if (!r.ok) return r;
      this.offset += r.value.length;
      if (r.value.length === 0) {
        this.buffered += this.decoder.decode();
        this.ended = true;
      } else {
        this.buffered += this.decoder.decode(r.value);
      }
    }
  }

  async close(context: Context): Promise<void> {
    this.closed = true;
    this.buffered = "";
    await this.reader.close(context);
  }
}

/** A Buffer for the wire, or an `invalid` Result: never a throw from a model-supplied value. */
function toBuffer(c: string | Uint8Array, p: string): Result<Buffer, FileError> {
  if (typeof c === "string") return ok(Buffer.from(c, "utf8"));
  if (c instanceof Uint8Array || Buffer.isBuffer(c)) return ok(Buffer.from(c));
  return err(new FileError("invalid", `content must be a string or Uint8Array, got ${typeof c}`, p));
}

function mapExecCode(code: string): ExecutionError["code"] {
  const allowed = ["aborted", "timeout", "shell_unavailable", "spawn_error", "callback_error", "unknown"];
  return (allowed.includes(code) ? code : "unknown") as ExecutionError["code"];
}

/**
 * Run a command and collect its output, for callers that want the whole of it at once
 * (tests, the fleet probe). Tools stream through `onOutput` instead.
 */
export async function runCollect(
  env: ExecutionEnv,
  command: string | readonly string[],
  options: Omit<ShellExecOptions, "onOutput"> = {},
  context: Context = BACKGROUND_CONTEXT,
): Promise<Result<{ stdout: string; stderr: string; exitCode: number }, ExecutionError>> {
  const out: string[] = [];
  const errOut: string[] = [];
  const r = await env.exec(command, { ...options, onOutput: (t, _c, i) => void (i.stream === "stderr" ? errOut : out).push(t) }, context);
  if (!r.ok) return r;
  return ok({ stdout: out.join(""), stderr: errOut.join(""), exitCode: r.value.exitCode });
}
