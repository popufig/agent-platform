/**
 * The three tools the walking skeleton needs: bash, read, write.
 *
 * pi ships ZERO tools -- decision #2 records that as an asset (a blank slate has no
 * built-in host-escape paths), but it means every tool is ours to write. These three
 * are also the first data point for skeleton-plan.md's softest estimate: "~4-4.5 EM
 * for the tool set", which its own verifier called optimistic.
 *
 * NOTE THE INVERTED ERROR CONVENTION, which is the main thing that makes writing
 * these mechanical rather than obvious:
 *
 *   - `ExecutionEnv` methods must NEVER throw (types.ts:257-258). Failures are values.
 *   - `AgentTool.execute` MUST throw on failure (types.ts:336: "Throw on failure
 *     instead of encoding errors in `content`").
 *
 * So every tool is a Result-to-exception adapter. Getting this backwards produces a
 * tool that reports failure as ordinary content and a model that cheerfully proceeds
 * on a file it never read.
 */
import { type Static, Type } from "@earendil-works/pi-ai";
import type { AgentTool, ExecutionEnv } from "@earendil-works/pi-agent-core";

/** Unwrap a Result, converting the error case into the exception `execute` owes its caller. */
function must<T>(r: { ok: true; value: T } | { ok: false; error: { code: string; message: string } }): T {
  if (r.ok) return r.value;
  throw new Error(`${r.error.code}: ${r.error.message}`);
}

function text(s: string) {
  return { content: [{ type: "text" as const, text: s }], details: undefined };
}

// ---------------------------------------------------------------------------
// read
// ---------------------------------------------------------------------------

const readSchema = Type.Object({
  path: Type.String({ description: "Absolute path of the file to read" }),
  maxLines: Type.Optional(
    Type.Integer({ minimum: 1, description: "Stop after this many lines" }),
  ),
});

export function createReadTool(env: ExecutionEnv): AgentTool<typeof readSchema, undefined> {
  return {
    label: "Read",
    name: "read",
    description: "Read a UTF-8 text file from the workspace",
    parameters: readSchema,
    execute: async (_id: string, args: Static<typeof readSchema>, signal?: AbortSignal) => {
      // Use readTextLines whenever a budget is given: types.ts:270 says
      // implementations SHOULD stop once maxLines is reached, so this is a read
      // budget on the far side of the wire, not a slice of a full read.
      // `[R]` `!== undefined` treated 0 as a budget, but the daemon documents 0 as
      // "unlimited" (agentenv.proto) and only truncates for a positive value -- so
      // maxLines:0 read the whole file, the opposite of what was asked. The schema now
      // rejects it too; this guard is what makes the two agree rather than relying on
      // validation alone.
      if (args.maxLines !== undefined && args.maxLines > 0) {
        const lines = must(await env.readTextLines(args.path, { maxLines: args.maxLines, abortSignal: signal }));
        return text(lines.join("\n"));
      }
      return text(must(await env.readTextFile(args.path, signal)));
    },
  };
}

// ---------------------------------------------------------------------------
// write
// ---------------------------------------------------------------------------

const writeSchema = Type.Object({
  path: Type.String({ description: "Absolute path of the file to write" }),
  content: Type.String({ description: "Full file content" }),
});

export function createWriteTool(env: ExecutionEnv): AgentTool<typeof writeSchema, undefined> {
  return {
    label: "Write",
    name: "write",
    description: "Create or overwrite a file in the workspace, creating parent directories",
    parameters: writeSchema,
    execute: async (_id: string, args: Static<typeof writeSchema>, signal?: AbortSignal) => {
      must(await env.writeFile(args.path, args.content, signal));
      return text(`wrote ${args.content.length} bytes to ${args.path}`);
    },
  };
}

// ---------------------------------------------------------------------------
// bash
// ---------------------------------------------------------------------------

const bashSchema = Type.Object({
  command: Type.String({ description: "Shell command to run" }),
  cwd: Type.Optional(Type.String({ description: "Working directory" })),
  timeout: Type.Optional(Type.Number({ description: "Timeout in seconds" })),
});

export function createBashTool(env: ExecutionEnv): AgentTool<typeof bashSchema, { exitCode: number }> {
  return {
    label: "Bash",
    name: "bash",
    description: "Run a shell command in the workspace",
    parameters: bashSchema,
    execute: async (_id: string, args: Static<typeof bashSchema>, signal?: AbortSignal) => {
      const r = await env.exec(args.command, {
        cwd: args.cwd,
        timeout: args.timeout,
        abortSignal: signal,
      });
      if (!r.ok) throw new Error(`${r.error.code}: ${r.error.message}`);
      const { stdout, stderr, exitCode } = r.value;

      // A non-zero exit is NOT a tool failure -- the command ran and its exit code
      // is information the model needs. Throwing here would hide the output, which
      // is the one thing the model came for. Contrast with `env.exec` returning
      // err(), which means the command could not run at all.
      //
      // exitCode already carries 128+signal from the daemon (Adjudication D), so a
      // SIGKILLed build surfaces as 137 rather than pi's current 0.
      const parts = [stdout.trimEnd(), stderr.trimEnd() && `stderr:\n${stderr.trimEnd()}`]
        .filter(Boolean)
        .join("\n");
      const suffix = exitCode === 0 ? "" : `\n[exit ${exitCode}${exitCode === 137 ? " — SIGKILL/OOM" : ""}]`;
      return {
        content: [{ type: "text" as const, text: (parts || "(no output)") + suffix }],
        details: { exitCode },
      };
    },
    // Not set here, but the place it would go: taint-raising tools must be
    // `executionMode: "sequential"` so setActiveTools() takes effect at a round
    // boundary (decision #14, gap T2). bash reads nothing cross-session, so it
    // stays parallel-safe.
  };
}

export function createSkeletonTools(env: ExecutionEnv) {
  return [createBashTool(env), createReadTool(env), createWriteTool(env)];
}
