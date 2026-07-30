/**
 * Tools defined as FILES, loaded from a control-plane directory.
 *
 * # The one thing this file is not allowed to do
 *
 * It never loads code. No `import()`, no `require`, no `jiti`, no `vm`, no
 * `new Function`. A manifest is DATA: a name, a description, a JSON Schema, and a
 * binding that names exactly one `ExecutionEnv` call.
 *
 * That is not caution, it is the recorded architecture. The runtime process holds the
 * model credentials, the transcript, and the daemon's root RPC token; the sandbox is
 * what tenant-reachable code is contained by. Executing a tenant-authored tool body
 * HERE would put it on the wrong side of every boundary at once -- decision #7
 * ("tenant custom tools are packaged as an in-sandbox subprocess; the runtime sees an
 * ordinary AgentTool whose execute is an RPC call"), architecture P0 #2 ("the pi
 * extension loader must never run in the shared runtime"), invariant I4 ("tenant code
 * can never reach the harness"). pi's own `packages/coding-agent` is excluded from
 * this project for exactly this reason.
 *
 * So the expressive limit is deliberate. A manifest can say "run this argv in the
 * sandbox"; it cannot say "run this function".
 *
 * # Why the interpolation is quoted rather than passed as argv
 *
 * `[R]` The obvious rule -- "build an argv vector, never a shell string" -- is not
 * available on this wire: `agentenv.proto` carries `ExecRequest.command` as a single
 * string and the daemon runs `/bin/sh -c` on it (`daemon/server.go:469`). There is no
 * argv field to use.
 *
 * So each element is POSIX single-quoted after substitution. That transformation is
 * total: every byte between the quotes is literal to `sh`, and the only sequence that
 * can end the quoting is the one being escaped. `manifest-check.ts` runs the
 * metacharacter set through it against the live daemon rather than asserting it here.
 *
 * What quoting is and is not: it makes a filename with a space work, and it keeps a
 * NARROW tool narrow when an agent is configured without `bash`. It is NOT a
 * containment control -- when `bash` is in the tool set the model already has a shell,
 * and the boundary is the mount namespace either way (non-negotiable #2).
 */
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import type { AgentTool, ExecutionEnv } from "@earendil-works/pi-agent-core";

// ---------------------------------------------------------------------------
// Manifest shape
// ---------------------------------------------------------------------------

/** The permitted parameter types. Anything a shell argument can meaningfully be. */
const SCALAR_TYPES = new Set(["string", "number", "integer", "boolean"]);

/** Exactly one `ExecutionEnv` call per manifest. */
export type ToolBinding =
  | { exec: { argv: string[]; cwd?: string; timeout?: number } }
  | { read: { path: string; maxLines?: number } }
  | { write: { path: string; content: string } };

export interface ToolManifest {
  name: string;
  label: string;
  description: string;
  parameters: {
    type: "object";
    properties: Record<string, { type: string; description?: string; enum?: unknown[] }>;
    required?: string[];
  };
  run: ToolBinding;
}

/** What the UI needs to show where a tool came from. Not passed to the model. */
export interface LoadedTool {
  tool: AgentTool;
  manifest: ToolManifest;
  /** Host path of the manifest file, for display. */
  sourcePath: string;
  /** One-line human summary of the binding, e.g. `exec: wc -lwc {{path}}`. */
  binding: string;
}

export interface ToolLoadDiagnostic {
  path: string;
  message: string;
}

// ---------------------------------------------------------------------------
// POSIX shell quoting
// ---------------------------------------------------------------------------

/**
 * Wrap `s` so `/bin/sh` sees exactly these bytes as one word.
 *
 * Inside single quotes POSIX gives no escape sequences at all -- backslash, `$`,
 * backtick and newline are all literal -- so the ONLY thing that can terminate the
 * word is another single quote. Replacing each one with `'\''` closes the quote,
 * emits an escaped literal quote, and reopens. There is no third case to handle,
 * which is why this is safe to state as total rather than as best-effort.
 *
 * NUL is the one byte that cannot survive: `execve` argument strings are
 * NUL-terminated, so it is rejected at the boundary instead of being silently
 * truncated into a different command.
 */
export function shellQuote(s: string): string {
  if (s.includes("\0")) {
    throw new Error("argument contains a NUL byte, which cannot be passed to a shell");
  }
  return `'${s.split("'").join(`'\\''`)}'`;
}

// ---------------------------------------------------------------------------
// Placeholders
// ---------------------------------------------------------------------------

const PLACEHOLDER = /\{\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*\}\}/g;

function placeholdersIn(s: string): string[] {
  return [...s.matchAll(PLACEHOLDER)].map((m) => m[1] as string);
}

/**
 * Substitute `{{name}}` from validated tool arguments.
 *
 * Values arrive already coerced by pi's validator, and coercion MANUFACTURES values:
 * `null` becomes `""` for a string field and `0` for a number (`pi-ai`
 * `utils/validation.js`). So "the key was absent" and "the key was empty" are not
 * distinguishable here -- which is why every placeholder is required to reference a
 * REQUIRED property at load time. Absence is then a validation failure upstream
 * rather than a silently empty shell argument.
 */
function substitute(template: string, args: Record<string, unknown>): string {
  return template.replace(PLACEHOLDER, (_m, key: string) => {
    const v = args[key];
    if (v === undefined || v === null) {
      throw new Error(`missing value for {{${key}}}`);
    }
    if (typeof v === "object") {
      throw new Error(`{{${key}}} received an object; only scalar parameters can be interpolated`);
    }
    return String(v);
  });
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const NAME_RE = /^[a-z][a-z0-9_]{0,63}$/;

/** Every string in a binding, so placeholders can be checked without knowing the form. */
function bindingStrings(run: ToolBinding): string[] {
  if ("exec" in run) return [...run.exec.argv, run.exec.cwd ?? ""];
  if ("read" in run) return [run.read.path];
  return [run.write.path, run.write.content];
}

function describeBinding(run: ToolBinding): string {
  if ("exec" in run) return `exec: ${run.exec.argv.join(" ")}`;
  if ("read" in run) return `read: ${run.read.path}`;
  return `write: ${run.write.path}`;
}

/**
 * Reject a manifest for anything that would fail LATER and less legibly.
 *
 * The schema checks exist because TypeBox's `Compile()` accepts nonsense silently:
 * `{}`, `{type:"banana"}`, `required:"path"` as a bare string, and -- worst -- a
 * dangling `$ref`, which makes `Check()` return false for every input, i.e. a tool
 * that fails every call with an opaque message. Catching it at load time turns a
 * mystery at turn 12 into a startup diagnostic naming the file.
 */
function validateManifest(m: unknown, sourcePath: string): ToolManifest {
  const fail = (msg: string): never => {
    throw new Error(`${sourcePath}: ${msg}`);
  };
  if (typeof m !== "object" || m === null || Array.isArray(m)) fail("manifest must be a JSON object");
  const o = m as Record<string, unknown>;

  // Keys that only make sense if code were being loaded. Rejected by name so the
  // answer to "why can't I point this at a .ts file" is a message, not a silence.
  for (const forbidden of ["module", "import", "require", "entry", "js", "ts", "code", "handler"]) {
    if (forbidden in o) {
      fail(
        `key "${forbidden}" is not supported: a manifest declares data, never code. ` +
          "Tenant tool code runs in the sandbox (decision #7), so express it as an " +
          '"run": {"exec": {...}} binding against a script under /skills',
      );
    }
  }

  for (const k of ["name", "label", "description"]) {
    if (typeof o[k] !== "string" || (o[k] as string).trim() === "") fail(`"${k}" must be a non-empty string`);
  }
  const name = o.name as string;
  if (!NAME_RE.test(name)) {
    fail(`name ${JSON.stringify(name)} must match ${NAME_RE} (lowercase, digits, underscore)`);
  }

  const p = o.parameters;
  if (typeof p !== "object" || p === null || Array.isArray(p)) fail('"parameters" must be a JSON Schema object');
  const schema = p as Record<string, unknown>;
  if (schema.type !== "object") fail('"parameters.type" must be "object"');
  if (typeof schema.properties !== "object" || schema.properties === null || Array.isArray(schema.properties)) {
    fail('"parameters.properties" must be an object');
  }
  const props = schema.properties as Record<string, unknown>;
  // BEFORE the per-property loop, not after. `[R]` With the order reversed a `$ref`
  // schema was still rejected -- but by the type check, because `{"$ref": "..."}` has
  // no `type`, so the author was told "property path has type undefined". Right
  // outcome, misleading reason; the diagnostic is the entire user interface here.
  //
  // A dangling $ref is worse than a rejected manifest: the Anthropic wire converter
  // rebuilds input_schema from properties/required only, so $defs are dropped in
  // flight and the model is judged against a constraint it was never shown.
  const deep = JSON.stringify(schema);
  if (deep.includes('"$ref"') || deep.includes('"$defs"')) {
    fail("$ref/$defs are not supported: schemas must be flat and self-contained");
  }
  for (const [k, v] of Object.entries(props)) {
    if (typeof v !== "object" || v === null) fail(`property ${k} must be an object`);
    const t = (v as Record<string, unknown>).type;
    if (typeof t !== "string" || !SCALAR_TYPES.has(t)) {
      fail(`property ${k} has type ${JSON.stringify(t)}; only ${[...SCALAR_TYPES].join("|")} can be interpolated`);
    }
  }
  const required = schema.required ?? [];
  if (!Array.isArray(required) || required.some((r) => typeof r !== "string")) {
    fail('"parameters.required" must be an array of strings');
  }
  for (const r of required as string[]) {
    // `Object.hasOwn`, not `in`. `in` walks the prototype chain, so `required:
    // ["constructor"]` and `{{toString}}` both passed validation and then produced a
    // schema whose `required` names a property the model was never shown -- the
    // "rejected for every input, with an opaque message" tool this validator exists to
    // catch. JSON.parse output has a normal prototype, so the chain is reachable.
    if (!Object.hasOwn(props, r)) fail(`required lists ${JSON.stringify(r)}, which is not in properties`);
  }

  const run = o.run;
  if (typeof run !== "object" || run === null) fail('"run" must be an object with exactly one binding');
  const forms = ["exec", "read", "write"].filter((f) => f in (run as object));
  if (forms.length !== 1) {
    fail(`"run" must have exactly one of exec|read|write, got [${forms.join(", ")}]`);
  }
  const r = run as Record<string, Record<string, unknown>>;
  if (forms[0] === "exec") {
    const ex = r.exec ?? {};
    const argv = ex.argv;
    if (!Array.isArray(argv) || argv.length === 0 || argv.some((a) => typeof a !== "string")) {
      fail('"run.exec.argv" must be a non-empty array of strings');
    }
    // Checked because they were not: a non-string `cwd` reached `substitute` and failed
    // with "template.replace is not a function", which names nothing the author can act
    // on. Optional fields need validating exactly as much as required ones -- a manifest
    // is hand-written JSON with no schema behind it.
    if (ex.cwd !== undefined && typeof ex.cwd !== "string") {
      fail('"run.exec.cwd" must be a string');
    }
    if (ex.timeout !== undefined && (typeof ex.timeout !== "number" || !(ex.timeout > 0))) {
      fail('"run.exec.timeout" must be a positive number of seconds');
    }
  } else if (forms[0] === "read") {
    const rd = r.read ?? {};
    if (typeof rd.path !== "string") fail('"run.read.path" must be a string');
    if (rd.maxLines !== undefined && (!Number.isInteger(rd.maxLines) || !((rd.maxLines as number) > 0))) {
      fail('"run.read.maxLines" must be a positive integer');
    }
  } else {
    const w = r.write ?? {};
    if (typeof w.path !== "string" || typeof w.content !== "string") {
      fail('"run.write" needs string "path" and "content"');
    }
  }

  // Every placeholder must name a REQUIRED property. An optional one would be
  // indistinguishable from an empty string after pi's coercion, and an empty argv
  // element is a different command, not a missing flag.
  const req = new Set(required as string[]);
  for (const s of bindingStrings(run as ToolBinding)) {
    for (const ph of placeholdersIn(s)) {
      if (!Object.hasOwn(props, ph)) fail(`{{${ph}}} is not a declared parameter`);
      if (!req.has(ph)) {
        fail(`{{${ph}}} must be listed in "required": an absent value would become an empty argument`);
      }
    }
  }

  return { ...(o as unknown as ToolManifest), run: run as ToolBinding };
}

// ---------------------------------------------------------------------------
// Manifest -> AgentTool
// ---------------------------------------------------------------------------

function text(s: string) {
  return { content: [{ type: "text" as const, text: s }], details: undefined };
}

/**
 * Build the tool. `execute` is a Result-to-exception adapter, matching `tools.ts`:
 * `ExecutionEnv` methods never throw and `AgentTool.execute` must.
 *
 * The `parameters` object is the one parsed at load time and is held for the process
 * lifetime. pi's validator cache is a `WeakMap` keyed on schema object IDENTITY, so
 * re-parsing or spreading it per call would recompile the schema on every tool call --
 * a per-session allocation, which non-negotiable #5 makes load-bearing.
 */
function toolFrom(m: ToolManifest, env: ExecutionEnv): AgentTool {
  const run = m.run;
  return {
    name: m.name,
    label: m.label,
    description: m.description,
    parameters: m.parameters,
    execute: async (_id: string, params: unknown, signal?: AbortSignal) => {
      const args = (params ?? {}) as Record<string, unknown>;

      if ("read" in run) {
        const p = substitute(run.read.path, args);
        // `[R]` maxLines was declared on the binding and dropped here, so a manifest
        // that asked for 20 lines pulled the whole file across the wire and into the
        // transcript. `readTextLines` applies the budget on the FAR side (types.ts:270),
        // which is the difference between a bounded read and a slice of an unbounded one.
        if (run.read.maxLines !== undefined && run.read.maxLines > 0) {
          const lines = await env.readTextLines(p, { maxLines: run.read.maxLines, abortSignal: signal });
          if (!lines.ok) throw new Error(`${lines.error.code}: ${lines.error.message}`);
          return text(lines.value.join("\n"));
        }
        const r = await env.readTextFile(p, signal);
        if (!r.ok) throw new Error(`${r.error.code}: ${r.error.message}`);
        return text(r.value);
      }

      if ("write" in run) {
        const p = substitute(run.write.path, args);
        const content = substitute(run.write.content, args);
        const r = await env.writeFile(p, content, signal);
        if (!r.ok) throw new Error(`${r.error.code}: ${r.error.message}`);
        return text(`wrote ${content.length} bytes to ${p}`);
      }

      const command = run.exec.argv.map((a) => shellQuote(substitute(a, args))).join(" ");
      const r = await env.exec(command, {
        cwd: run.exec.cwd ? substitute(run.exec.cwd, args) : undefined,
        timeout: run.exec.timeout,
        abortSignal: signal,
      });
      if (!r.ok) throw new Error(`${r.error.code}: ${r.error.message}`);
      const { stdout, stderr, exitCode } = r.value;
      // Same convention as the bash tool: a non-zero exit is information the model
      // asked for, not a tool failure. Throwing would hide the output.
      const parts = [stdout.trimEnd(), stderr.trimEnd() && `stderr:\n${stderr.trimEnd()}`]
        .filter(Boolean)
        .join("\n");
      return text((parts || "(no output)") + (exitCode === 0 ? "" : `\n[exit ${exitCode}]`));
    },
  };
}

// ---------------------------------------------------------------------------
// Loading
// ---------------------------------------------------------------------------

export interface LoadToolsResult {
  tools: LoadedTool[];
  diagnostics: ToolLoadDiagnostic[];
}

/**
 * Load every `*.json` directly inside `dir` as a tool manifest.
 *
 * Read with `node:fs` in the RUNTIME process: these are control-plane files. Reading
 * them through the sandbox env would let a tenant that can write the mount define its
 * own tools -- non-negotiable #1 read backwards.
 *
 * A missing directory is not an error (a deployment may configure no extra tools); a
 * malformed manifest is a diagnostic and the rest still load, because one bad file
 * should not take the agent down.
 *
 * `reservedNames` are the names already taken by built-in tools. The check is
 * case-INSENSITIVE, and that is the whole reason it exists: pi-ai dedupes deferred
 * tools by lowercased name, so `read` and `Read` collapse into one while pi's own
 * `validateUniqueNames` passes both.
 *
 * `[R]` An earlier version of this check also banned the 17 Claude Code builtin names
 * outright. That is wrong: `fromClaudeCodeName` maps the wire name back using the
 * actual tool list, so a lone `read` round-trips intact -- and `tools.ts` already
 * ships `read`, `write` and `bash`. Only the collision is real.
 */
export async function loadManifestTools(
  dir: string,
  env: ExecutionEnv,
  reservedNames: string[] = [],
): Promise<LoadToolsResult> {
  const tools: LoadedTool[] = [];
  const diagnostics: ToolLoadDiagnostic[] = [];

  let entries: string[];
  try {
    entries = (await fs.readdir(dir)).filter((f) => f.endsWith(".json")).sort();
  } catch (e) {
    const code = (e as { code?: string } | null)?.code;
    if (code !== "ENOENT") diagnostics.push({ path: dir, message: `cannot read: ${String(e)}` });
    return { tools, diagnostics };
  }

  const taken = new Map<string, string>(reservedNames.map((n) => [n.toLowerCase(), `built-in ${n}`]));

  for (const file of entries) {
    const sourcePath = nodePath.join(dir, file);
    try {
      const manifest = validateManifest(JSON.parse(await fs.readFile(sourcePath, "utf8")), sourcePath);
      const key = manifest.name.toLowerCase();
      const owner = taken.get(key);
      if (owner) {
        diagnostics.push({
          path: sourcePath,
          message: `name "${manifest.name}" collides with ${owner} (names are compared case-insensitively)`,
        });
        continue;
      }
      taken.set(key, sourcePath);
      tools.push({
        tool: toolFrom(manifest, env),
        manifest,
        sourcePath,
        binding: describeBinding(manifest.run),
      });
    } catch (e) {
      diagnostics.push({ path: sourcePath, message: e instanceof Error ? e.message : String(e) });
    }
  }

  return { tools, diagnostics };
}
