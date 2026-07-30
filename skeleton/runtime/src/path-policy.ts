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
 * A registry is the obvious design and the wrong one: it has to be updated by whoever
 * adds the next tool, and the failure mode of forgetting is a tool that is silently
 * unpoliced. Convention scales without that step.
 *
 * `command` is deliberately absent. It is not a path, it cannot be treated as one,
 * and listing it would imply `bash` is policed when it structurally is not.
 */
export function isPathArgument(name: string): boolean {
  return name === "path" || name === "cwd" || name === "file" || name.endsWith("Path");
}

export type PathPolicyOptions = {
  /** Absolute roots the file tools may address. Normally just the session workspace. */
  readonly roots: readonly string[];
};

export type PolicyDecision = { block: true; reason: string } | undefined;

/**
 * Evaluate one tool call against the policy.
 *
 * Returns `undefined` when it does not block -- NOT `{}`. `emitHook` is
 * last-non-undefined-wins with **no early exit** (agent-harness.ts:240-257), so a
 * handler that returns an object on the allow path silently clobbers a `block` from
 * another handler.
 */
export function evaluate(
  input: Record<string, unknown>,
  opts: PathPolicyOptions,
): PolicyDecision {
  for (const [name, value] of Object.entries(input)) {
    if (!isPathArgument(name)) continue;
    if (value === undefined || value === null) continue; // an omitted optional
    if (opts.roots.some((r) => isInsideRoot(value, r))) continue;
    const shown = typeof value === "string" ? JSON.stringify(value) : `<${typeof value}>`;
    return {
      block: true,
      reason:
        `Refused: ${name}=${shown} is outside the session workspace ` +
        `(${opts.roots.join(", ")}). Only the workspace persists between sessions — ` +
        `anything written elsewhere is discarded. Use a path under ${opts.roots[0]}.`,
    };
  }
  return undefined;
}

/**
 * A handler for `harness.on("tool_call", ...)` -- pi's one gate that can actually
 * abort a call (`agent-loop.ts:635-641`; `reason` is the exact text the model sees,
 * and `execute` is never reached).
 *
 * Registered once, it covers every tool including ones added later. Putting the check
 * inside each tool's `execute` would be equivalent today and wrong tomorrow.
 */
export function createPathPolicyHook(opts: PathPolicyOptions) {
  for (const r of opts.roots) {
    if (!posix.isAbsolute(r)) throw new Error(`path policy root must be absolute: ${r}`);
    if (stripTrailing(posix.normalize(r)) === "/") {
      // Refuse to install a policy that admits everything. It would report as
      // configured while checking nothing -- the failure mode this project has
      // already been bitten by once (decision #20).
      throw new Error(`path policy root "/" would admit every path; that is not a policy`);
    }
  }
  return (event: { toolName: string; input: Record<string, unknown> }): PolicyDecision =>
    evaluate(event.input, opts);
}
