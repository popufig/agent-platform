/**
 * A path policy for the tools we write.
 *
 * READ THIS BEFORE TRUSTING IT
 *
 * This is **not a boundary**, and nothing in the system may be justified by it.
 * Non-negotiable #2: a control is only a boundary if it is "those bytes are not in
 * this namespace" or "the kernel guarantees resolution cannot escape". This is a
 * lexical string check on the far side of the wire from the filesystem it describes.
 *
 * It cannot contain `bash`. `bash("cat /proc/self/environ")` reaches exactly what
 * `read("/proc/self/environ")` would, and a command string cannot be path-checked --
 * that is decision #9's governing insight. What contains tenant code is the
 * per-session mount namespace (decision #20) plus the unprivileged uid (#17).
 *
 * So what is it FOR? Two things, both real:
 *
 * 1. **Lifecycle correctness.** Only `/workspace` is captured (decision #12,
 *    lifecycle.md §2). A model that writes to `/etc` or `/tmp` through the write tool
 *    loses that work at the next hibernate, silently and much later. Refusing the
 *    write at the moment it happens converts a mysterious data loss into an
 *    actionable error the model can act on in the same turn.
 * 2. **Least privilege for the file tools**, which narrows what the *file* tools can
 *    pull into a durable, agent-wide-searchable transcript (decisions #10, #11).
 *
 * `[U]` **The honest limitation, stated because the alternative is a false sense of
 * coverage:** this check does not see symlinks. `/workspace/link -> /etc` satisfies it,
 * and since the daemon's resolution root is `/` the open then succeeds -- so
 * `/etc/passwd` content can land in a transcript labelled with a `/workspace` path.
 * **"Every tool path was under /workspace" therefore does NOT imply that no
 * out-of-workspace content entered context.** Closing that gap needs a guest
 * round-trip through `env.canonicalPath` (types.ts:286), which is still TOCTOU-racy,
 * still not a boundary, and returns `not_found` for a path being created -- so it
 * would have to be write-aware. Not done here; it buys transcript-label accuracy, not
 * containment.
 */
import { posix } from "node:path";
import { hook, ToolTask, type HookRegistration } from "@earendil-works/pi-durable";

/** Trailing-slash-normalised form. `posix.normalize` PRESERVES a trailing slash. */
function stripTrailing(p: string): string {
  return p.length > 1 ? p.replace(/\/+$/, "") || "/" : p;
}

/**
 * Purely syntactic containment. `root` must be absolute.
 *
 * Order is load-bearing:
 * - `typeof` first, because `posix.isAbsolute` and `posix.normalize` THROW
 *   `ERR_INVALID_ARG_TYPE` on a non-string rather than returning false.
 * - NUL before `normalize`, which does not strip or reject it.
 * - `isAbsolute` is not defence in depth but load-bearing: TypeBox's `Value.Convert`
 *   (validation.ts:280) coerces a model-sent `null`/`42`/`true` into the literal
 *   strings `"null"`/`"42"`/`"true"`, and those are relative.
 * - never `posix.resolve`: for a relative input it prepends the CLIENT process's cwd,
 *   fabricating a host path that has nothing to do with the guest.
 */
export function isInsideRoot(raw: unknown, root: string): boolean {
  if (typeof raw !== "string" || raw.length === 0) return false;
  if (raw.includes("\0")) return false;
  if (!posix.isAbsolute(raw)) return false;
  const p = stripTrailing(posix.normalize(raw));
  const r = stripTrailing(posix.normalize(root));
  // A root of "/" admits everything. Without this arm the comparison is against
  // "//" and every path is rejected instead.
  if (r === "/") return true;
  // The trailing "/" is the entire point: "/workspacefoo/x".startsWith("/workspace")
  // is true, and that is the bug class this function exists to not have.
  return p === r || p.startsWith(r + "/");
}

/**
 * Which tool arguments are paths, decided by NAME rather than by a per-tool registry.
 *
 * A registry has to be updated by whoever adds the next tool, and the failure mode of
 * forgetting is a silently unpoliced tool. A convention removes that step for names it
 * covers.
 *
 * `[R]` It does NOT remove it entirely, and an earlier version of this comment claimed
 * it did ("cannot be forgotten by a tool added later"). The first implementation matched
 * only `path`, `cwd`, `file` and a camelCase `*Path` suffix -- missing `file_path`, the
 * most-copied file-tool argument name there is, and snake_case is this project's own
 * wire idiom. Forgetting the NAMING rule produced exactly the silently unpoliced tool
 * the convention was chosen to prevent. Widened below, and the honest claim is now
 * "one registration covers every tool whose path arguments are conventionally named".
 *
 * `command` is deliberately absent. It is not a path, it cannot be treated as one, and
 * listing it would imply `bash` is policed when it structurally is not.
 */
export function isPathArgument(name: string): boolean {
  // Normalise camelCase to snake_case, then match a whole final WORD -- not a substring.
  // Substring matching would police `pathological` and `profile`; whole-word matching
  // gets `output_path`, `outputPath` and `FILE_PATH` from the same rule.
  const words = name
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .toLowerCase()
    .split(/[_\-.]/)
    .filter((w) => w.length > 0);
  const last = words[words.length - 1] ?? "";
  if (PATH_WORDS.has(last)) return true;
  // `file_names` is a path list; `tool_name` and `branch_names` are not. A bare
  // name/names is therefore NOT a path word -- policing it would refuse arguments that
  // have nothing to do with the filesystem -- but qualified by a container word it is.
  if (last === "name" || last === "names") {
    return NAME_QUALIFIERS.has(words[words.length - 2] ?? "");
  }
  return false;
}

const PATH_WORDS = new Set([
  "path", "paths",
  "file", "files",
  "filename", "filenames",
  "dir", "dirs", "directory", "directories",
  "cwd", "folder", "folders",
]);

const NAME_QUALIFIERS = new Set(["file", "dir", "directory", "folder", "path"]);

const ENV_CONTAINERS = new Set(["env", "environment"]);

export type PathPolicyOptions = {
  /** Absolute roots the file tools may address. Normally just the session workspace. */
  readonly roots: readonly string[];
  /**
   * The guest cwd relative paths are resolved against -- must match the
   * `VsockExecutionEnv.cwd` the tools were built with, or the policy judges a different
   * path from the one the daemon opens.
   *
   * REQUIRED, not optional. An optional cwd has one behaviour available to it when
   * absent -- refuse every relative path -- and that is precisely the defect being
   * fixed here: a refusal whose stated reason ("outside the session workspace") is
   * false. Every caller already knows this value; it is the same string it passed to
   * `new VsockExecutionEnv({cwd})`. Making it required moves a silent wrong answer to
   * a compile error.
   */
  readonly cwd: string;
};

export type PolicyDecision = { block: true; reason: string } | undefined;

/**
 * Evaluate one tool call against the policy.
 *
 * Returns `undefined` when it does not block -- an allow carries no object, so nothing
 * on the allow path can be mistaken for a decision.
 */
export function evaluate(
  input: Record<string, unknown>,
  opts: PathPolicyOptions,
): PolicyDecision {
  // `[R]` This used to walk only Object.entries(input), so a path carried inside a
  // nested object or array was invisible to the policy. Tool schemas here are flat
  // today; "today" is not a property worth depending on.
  const visit = (name: string, value: unknown, depth: number): PolicyDecision => {
    if (value === undefined || value === null) return undefined; // an omitted optional
    if (depth > 6) return undefined; // schemas are not this deep; do not hang on a cycle
    if (Array.isArray(value)) {
      for (const item of value) {
        const d = visit(name, item, depth + 1);
        if (d) return d;
      }
      return undefined;
    }
    if (typeof value === "object") {
      // An `env` map's KEYS are variable names, not argument names -- and `PATH` is a
      // variable name that matches the path convention exactly, so recursing into it
      // would refuse `env: {PATH: "/usr/bin"}` on a tool that has every right to set it.
      // Skipping is also the consistent choice: env values reach `Shell.exec`, and shell
      // input is out of scope here by design, for the same reason `command` is.
      // `ShellExecOptions.env` is a real field in pi (harness/types.ts), so this is the
      // predictable next tool argument, not a hypothetical.
      if (ENV_CONTAINERS.has(name.toLowerCase())) return undefined;
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        const d = visit(k, v, depth + 1);
        if (d) return d;
      }
      return undefined;
    }
    if (!isPathArgument(name)) return undefined;
    if (opts.roots.some((r) => isInsideRoot(resolveAgainstCwd(value, opts.cwd), r))) return undefined;
    const shown = typeof value === "string" ? JSON.stringify(value) : `<${typeof value}>`;
    return {
      block: true,
      reason:
        `Refused: ${name}=${shown} is outside the session workspace ` +
        `(${opts.roots.join(", ")}). Only the workspace persists between sessions — ` +
        `anything written elsewhere is discarded. Use a path under ${opts.roots[0]}.`,
    };
  };

  for (const [name, value] of Object.entries(input)) {
    const d = visit(name, value, 0);
    if (d) return d;
  }
  return undefined;
}

/**
 * Apply the guest's cwd the way `VsockExecutionEnv.abs` does, so the policy judges the
 * path the daemon will actually see.
 *
 * `[R]` Without this the policy rejected every relative path -- while telling the model
 * it was "outside the session workspace", which was false: `abs()` (vsock-env.ts) joins
 * a relative path onto `cwd`, which is the workspace. So `read("notes.txt")` was refused
 * with a factually wrong reason, and the model's obvious next move is to switch to an
 * absolute path or to `bash`, which is unpoliced.
 *
 * `posix.join`, never `posix.resolve`: resolve would prepend the CLIENT process's cwd
 * for a relative input, fabricating a host path unrelated to the guest.
 */
function resolveAgainstCwd(value: unknown, cwd: string): unknown {
  if (typeof value !== "string" || value.length === 0) return value;
  if (posix.isAbsolute(value)) return value;
  return posix.join(cwd, value);
}

/**
 * The checked predicate. Construction refuses a configuration that would report as a
 * policy while checking nothing.
 */
export function createPathPolicyHook(opts: PathPolicyOptions) {
  if (!posix.isAbsolute(opts.cwd)) {
    // A relative cwd would make resolveAgainstCwd produce a relative path, which fails
    // every root check -- the false-reason refusal again, one level up.
    throw new Error(`path policy cwd must be absolute: ${opts.cwd}`);
  }
  for (const r of opts.roots) {
    if (!posix.isAbsolute(r)) throw new Error(`path policy root must be absolute: ${r}`);
    if (stripTrailing(posix.normalize(r)) === "/") {
      // Refuse to install a policy that admits everything. It would report as
      // configured while checking nothing -- the failure mode this project has
      // already been bitten by once (decision #20).
      throw new Error(`path policy root "/" would admit every path; that is not a policy`);
    }
  }
  return (input: Record<string, unknown>): PolicyDecision => evaluate(input, opts);
}

/**
 * The policy as a pi-durable hook on the built-in tool task: `beforeTool` runs before the
 * call's intent is recorded, and "the first block wins" (decision #87). Returning
 * `undefined` allows; nothing here can rewrite arguments.
 */
export function pathPolicyHook(opts: PathPolicyOptions, exempt: (toolName: string) => boolean = () => false): HookRegistration {
  const check = createPathPolicyHook(opts);
  return hook(ToolTask, {
    beforeTool: (call) => {
      // Remote tools (MCP) name paths on THEIR side -- a repository path, a wiki page --
      // never a file in this sandbox, so a workspace rule would only refuse them wrongly.
      if (exempt(call.name)) return undefined;
      const d = check((call.arguments ?? {}) as Record<string, unknown>);
      return d ? { block: d.reason } : undefined;
    },
  });
}
