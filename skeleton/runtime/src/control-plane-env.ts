/**
 * A read-only `ExecutionEnv` over the HOST filesystem, for loading control-plane
 * state -- skills, tool manifests -- in the runtime process.
 *
 * # Why this type exists rather than a pair of `fs.readFile` calls
 *
 * pi's `loadSkills(env, dirs)` takes an `ExecutionEnv` and reaches the filesystem
 * exclusively through it (`harness/skills.js` uses exactly four members:
 * `canonicalPath`, `fileInfo`, `listDir`, `readTextFile`, and imports no `node:fs`).
 * That parameter is a seam, and which object goes through it is a security decision:
 *
 *   `[V]` `loadSkills(sandboxEnv, ["/skills"])` COMPILES AND WORKS. It would load the
 *   agent's own instructions from bytes the tenant can influence, which is
 *   non-negotiable #1 read backwards -- the control plane taking authority from
 *   inside the sandbox. Decision 5.4(2) records it as needing a lint precisely
 *   because it is the obvious default.
 *
 * So the defence is a type whose failure mode is loud: everything that is not one of
 * those four reads returns `not_supported`, and `exec` refuses unconditionally. There
 * is no code path through this object that runs anything. That is checked by
 * `manifest-check.ts`, not asserted here.
 *
 * # The path translation, and the bug it structurally removes
 *
 * `skill.filePath` is emitted verbatim into the system prompt as the skill's
 * `<location>`, and relative references inside a skill resolve against its dirname.
 * The model then reads that path THROUGH THE SANDBOX. So a skill loaded from
 * `/Users/simon/.../demo/skills/foo/SKILL.md` would tell the model to read a path
 * that does not exist in its namespace, and every layer would report success.
 *
 * This env therefore speaks GUEST paths on its interface and holds the host directory
 * privately. `canonicalPath("/skills")` returns `/skills`; `listDir` returns entries
 * whose `.path` is `/skills/...`. pi derives `filePath` from those, so the produced
 * skills already carry the path the guest will resolve. Nothing is rewritten
 * afterwards, so there is no second place to keep in sync.
 *
 * # What it is NOT
 *
 * Not a containment boundary. It is `#root`-scoped by string prefix, and a symlink
 * inside the skills directory pointing at `/etc` would be followed by `node:fs` --
 * this object holds host privilege by construction. What stops a hostile skill tree
 * is that the control plane owns those bytes (they are admin-published), which is an
 * ownership statement, not a resolution guarantee. Non-negotiable #2 applies with
 * full force: do not add path rules here and call the result a boundary.
 */
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import {
  type ExecutionEnv,
  ExecutionError,
  FileError,
  type FileInfo,
  type FileKind,
  type Result,
  type ShellExecOptions,
  err,
  ok,
} from "@earendil-works/pi-agent-core";

export interface ControlPlaneEnvOptions {
  /** Host directory holding the content. Read-only; never written by this class. */
  hostDir: string;
  /**
   * The absolute path this content will occupy IN THE GUEST -- the mount point the
   * daemon's `-skills-dir` bind produces. Every path this object emits is under it.
   */
  guestRoot: string;
}

/** Everything a control-plane env refuses, with one message. */
function refused(op: string, p?: string): FileError {
  return new FileError(
    "not_supported",
    `${op} is not available on the control-plane env: it is read-only by construction, ` +
      "and anything that mutates or executes belongs on the sandbox env",
    p,
  );
}

export class ControlPlaneEnv implements ExecutionEnv {
  readonly cwd: string;
  readonly #hostDir: string;
  readonly #guestRoot: string;
  /** Memoized `realpath(#hostDir)`. See `#realRoot` for why this is not `#hostDir`. */
  #realRootPromise: Promise<string> | undefined;

  constructor(opts: ControlPlaneEnvOptions) {
    if (!nodePath.posix.isAbsolute(opts.guestRoot)) {
      throw new Error(`guestRoot must be absolute, got ${opts.guestRoot}`);
    }
    this.#hostDir = nodePath.resolve(opts.hostDir);
    this.#guestRoot = nodePath.posix.normalize(opts.guestRoot).replace(/\/+$/, "") || "/";
    this.cwd = this.#guestRoot;
  }

  /** The host directory behind the mount point, for diagnostics only. */
  get hostDir(): string {
    return this.#hostDir;
  }

  /**
   * guest path -> host path, relative to an already-resolved `root`.
   *
   * `posix.normalize` first, so `/skills/../etc/passwd` collapses to `/etc/passwd`
   * and then fails the prefix test, rather than being handed to `node:fs` with the
   * `..` still in it. This is scoping, not containment -- see the class comment.
   *
   * `root` is passed in rather than read from the field because it must be the
   * REALPATH of the configured directory. The root is configuration and is resolved
   * once; paths inside the tree keep `lstat` semantics, so a symlink among the
   * content is still reported as a symlink the way `FileInfo.kind` promises.
   */
  #toHost(guest: string, root: string): Result<string, FileError> {
    if (typeof guest !== "string") {
      return err(new FileError("invalid", `path must be a string, got ${typeof guest}`));
    }
    const abs = nodePath.posix.isAbsolute(guest)
      ? nodePath.posix.normalize(guest)
      : nodePath.posix.normalize(nodePath.posix.join(this.#guestRoot, guest));
    if (abs !== this.#guestRoot && !abs.startsWith(`${this.#guestRoot}/`)) {
      return err(
        new FileError(
          "permission_denied",
          `${abs} is outside the control-plane root ${this.#guestRoot}`,
          abs,
        ),
      );
    }
    const rel = abs.slice(this.#guestRoot.length).replace(/^\//, "");
    return ok(rel ? nodePath.join(root, rel) : root);
  }

  /** host path -> guest path. The inverse, used to label everything handed back. */
  #toGuest(host: string, root: string): string {
    const rel = nodePath.relative(root, host);
    if (rel === "") return this.#guestRoot;
    return nodePath.posix.join(this.#guestRoot, rel.split(nodePath.sep).join("/"));
  }

  #kind(st: { isDirectory(): boolean; isSymbolicLink(): boolean }): FileKind {
    if (st.isSymbolicLink()) return "symlink";
    return st.isDirectory() ? "directory" : "file";
  }

  /**
   * Node throws; `ExecutionEnv` must not (types.ts:257-258). Every host error becomes
   * a value here, and an unrecognised errno becomes "unknown" rather than leaking a
   * Node error object into a Result the caller will treat as a `FileError`.
   */
  #mapError(e: unknown, p: string): FileError {
    const code = (e as { code?: string } | null)?.code;
    const map: Record<string, "not_found" | "permission_denied" | "not_directory" | "is_directory"> = {
      ENOENT: "not_found",
      EACCES: "permission_denied",
      EPERM: "permission_denied",
      ENOTDIR: "not_directory",
      EISDIR: "is_directory",
    };
    return new FileError(map[code ?? ""] ?? "unknown", `${code ?? "error"}: ${String(e)}`, p);
  }

  // -------------------------------------------------------------------------
  // The four members loadSkills actually uses.
  // -------------------------------------------------------------------------

  /**
   * The root's OWN realpath, resolved once.
   *
   * `[R]` Comparing a resolved path against `#hostDir` instead was a real bug, caught
   * by `manifest-check.ts`: it made `canonicalPath(guestRoot)` report the root itself
   * as outside the root, and `loadSkills` starts by canonicalising the root -- so
   * every skill silently failed to load. The trigger is a symlink ANYWHERE above the
   * directory, which is not exotic: `/var` is a symlink to `/private/var` on macOS,
   * and the production shape this class documents (a version-pinned layer symlinked
   * at a CAS blob) is exactly that. Both sides of the comparison must be resolved.
   *
   * Memoized because the root does not move during a process, and because a per-call
   * realpath on the root would be a syscall on every skill file.
   */
  #realRoot(): Promise<string> {
    this.#realRootPromise ??= fs.realpath(this.#hostDir).catch(() => this.#hostDir);
    return this.#realRootPromise;
  }

  async canonicalPath(p: string): Promise<Result<string, FileError>> {
    const root = await this.#realRoot();
    const host = this.#toHost(p, root);
    if (!host.ok) return host;
    try {
      // realpath on the HOST, then translated back, so a symlinked skill tree still
      // yields a stable guest path.
      const real = await fs.realpath(host.value);
      // `rel.startsWith("..")` was wrong: it also matches an in-root entry literally
      // named `..cache` or `...`, which are legal filenames. Only the path SEGMENT ".."
      // means "left the root".
      const rel = nodePath.relative(root, real);
      const escapes = rel === ".." || rel.startsWith(`..${nodePath.sep}`) || nodePath.isAbsolute(rel);
      if (escapes) {
        return err(
          new FileError("permission_denied", `${p} resolves outside the control-plane root`, p),
        );
      }
      return ok(rel === "" ? this.#guestRoot : nodePath.posix.join(this.#guestRoot, rel.split(nodePath.sep).join("/")));
    } catch (e) {
      return err(this.#mapError(e, p));
    }
  }

  async fileInfo(p: string): Promise<Result<FileInfo, FileError>> {
    const root = await this.#realRoot();
    const host = this.#toHost(p, root);
    if (!host.ok) return host;
    try {
      const st = await fs.lstat(host.value);
      const guest = this.#toGuest(host.value, root);
      return ok({
        name: nodePath.posix.basename(guest),
        path: guest,
        kind: this.#kind(st),
        size: st.size,
        mtimeMs: st.mtimeMs,
      });
    } catch (e) {
      return err(this.#mapError(e, p));
    }
  }

  async listDir(p: string): Promise<Result<FileInfo[], FileError>> {
    const root = await this.#realRoot();
    const host = this.#toHost(p, root);
    if (!host.ok) return host;
    try {
      const entries = await fs.readdir(host.value, { withFileTypes: true });
      const out: FileInfo[] = [];
      for (const e of entries) {
        const full = nodePath.join(host.value, e.name);
        const guest = this.#toGuest(full, root);
        let size = 0;
        let mtimeMs = 0;
        try {
          const st = await fs.lstat(full);
          size = st.size;
          mtimeMs = st.mtimeMs;
        } catch {
          // A file that vanished between readdir and lstat is reported with zeroes
          // rather than failing the whole listing: the caller is scanning a tree.
        }
        out.push({
          name: e.name,
          path: guest,
          kind: e.isSymbolicLink() ? "symlink" : e.isDirectory() ? "directory" : "file",
          size,
          mtimeMs,
        });
      }
      return ok(out);
    } catch (e) {
      return err(this.#mapError(e, p));
    }
  }

  async readTextFile(p: string): Promise<Result<string, FileError>> {
    const host = this.#toHost(p, await this.#realRoot());
    if (!host.ok) return host;
    try {
      return ok(await fs.readFile(host.value, "utf8"));
    } catch (e) {
      return err(this.#mapError(e, p));
    }
  }

  // -------------------------------------------------------------------------
  // Everything else. Refusals, not stubs -- a silent no-op here would let a caller
  // believe it had written control-plane state.
  // -------------------------------------------------------------------------

  async absolutePath(p: string): Promise<Result<string, FileError>> {
    const root = await this.#realRoot();
    const host = this.#toHost(p, root);
    if (!host.ok) return host;
    return ok(this.#toGuest(host.value, root));
  }

  async joinPath(parts: string[]): Promise<Result<string, FileError>> {
    if (!Array.isArray(parts) || parts.some((s) => typeof s !== "string")) {
      return err(new FileError("invalid", "joinPath requires an array of strings"));
    }
    return ok(nodePath.posix.join(...parts));
  }

  async readTextLines(
    p: string,
    options?: { maxLines?: number },
  ): Promise<Result<string[], FileError>> {
    const r = await this.readTextFile(p);
    if (!r.ok) return r;
    const lines = r.value.split("\n");
    const max = options?.maxLines;
    return ok(max !== undefined && max > 0 ? lines.slice(0, max) : lines);
  }

  async readBinaryFile(p: string): Promise<Result<Uint8Array, FileError>> {
    const host = this.#toHost(p, await this.#realRoot());
    if (!host.ok) return host;
    try {
      return ok(new Uint8Array(await fs.readFile(host.value)));
    } catch (e) {
      return err(this.#mapError(e, p));
    }
  }

  async exists(p: string): Promise<Result<boolean, FileError>> {
    const info = await this.fileInfo(p);
    if (info.ok) return ok(true);
    return info.error.code === "not_found" ? ok(false) : err(info.error);
  }

  // The full signatures are spelled out rather than narrowed to `(p)`. A shorter
  // parameter list is legal when IMPLEMENTING the interface, but it also silently
  // changes what a caller holding a `ControlPlaneEnv` is allowed to write -- and the
  // point of these members is to be callable exactly like the real ones and refuse.
  async writeFile(
    p: string,
    _content?: string | Uint8Array,
    _abortSignal?: AbortSignal,
  ): Promise<Result<void, FileError>> {
    return err(refused("writeFile", p));
  }
  async appendFile(
    p: string,
    _content?: string | Uint8Array,
    _abortSignal?: AbortSignal,
  ): Promise<Result<void, FileError>> {
    return err(refused("appendFile", p));
  }
  async createDir(
    p: string,
    _options?: { recursive?: boolean; abortSignal?: AbortSignal },
  ): Promise<Result<void, FileError>> {
    return err(refused("createDir", p));
  }
  async remove(
    p: string,
    _options?: { recursive?: boolean; force?: boolean; abortSignal?: AbortSignal },
  ): Promise<Result<void, FileError>> {
    return err(refused("remove", p));
  }
  async createTempDir(_prefix?: string, _abortSignal?: AbortSignal): Promise<Result<string, FileError>> {
    return err(refused("createTempDir"));
  }
  async createTempFile(_options?: {
    prefix?: string;
    suffix?: string;
    abortSignal?: AbortSignal;
  }): Promise<Result<string, FileError>> {
    return err(refused("createTempFile"));
  }

  /**
   * The member this whole class exists to make unreachable.
   *
   * `ExecutionEnv extends Shell`, so anything holding a control-plane env can call
   * `exec` -- the type system will not stop it. It returns an error VALUE rather than
   * throwing, because operation methods must never throw; the loudness is in the
   * message, which names the rule instead of describing a limitation.
   */
  async exec(
    _command: string,
    _options?: ShellExecOptions,
  ): Promise<Result<{ stdout: string; stderr: string; exitCode: number }, ExecutionError>> {
    return err(
      new ExecutionError(
        "shell_unavailable",
        "the control-plane env cannot execute anything. Tenant-reachable code runs in the " +
          "sandbox and nowhere else (decision #7, architecture P0 #2) -- if this call was " +
          "meant to run a skill script, it must go through the sandbox env at /skills",
      ),
    );
  }

  async cleanup(): Promise<void> {
    // Nothing to release: no handles are held between calls.
  }
}
