/**
 * Declarative Tool manifests. Product Web binds immutable control-plane records;
 * the direct directory loader remains only for the standalone legacy gate.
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
  /** Display provenance: a control-plane asset URI or legacy host source path. */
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
    if (!Object.hasOwn(args, key)) {
      throw new Error(`missing value for {{${key}}}`);
    }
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
const PARAMETER_NAME_RE = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/;

function wellFormedUnicode(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = value.charCodeAt(index + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) return false;
      index += 1;
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      return false;
    }
  }
  return true;
}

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
export function validateToolManifest(m: unknown, sourcePath: string): ToolManifest {
  const fail = (msg: string): never => {
    throw new Error(`${sourcePath}: ${msg}`);
  };
  const record = (
    value: unknown,
    path: string,
    requiredKeys: readonly string[],
    optionalKeys: readonly string[] = [],
  ): Record<string, unknown> => {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      fail(`${path} must be a JSON object`);
    }
    const objectValue = value as object;
    const prototype = Object.getPrototypeOf(objectValue);
    if (prototype !== Object.prototype && prototype !== null) fail(`${path} must be a plain JSON object`);
    const ownKeys = Reflect.ownKeys(objectValue);
    if (ownKeys.some((key) => typeof key !== "string")) fail(`${path} must not contain symbol keys`);
    const allowed = new Set([...requiredKeys, ...optionalKeys]);
    const keys = ownKeys as string[];
    const unknown = keys.filter((key) => !allowed.has(key));
    const missing = requiredKeys.filter((key) => !keys.includes(key));
    if (unknown.length > 0 || missing.length > 0) {
      fail(
        `${path} has an invalid shape` +
          `${unknown.length > 0 ? `; unknown keys: ${unknown.join(", ")}` : ""}` +
          `${missing.length > 0 ? `; missing keys: ${missing.join(", ")}` : ""}`,
      );
    }
    const copy: Record<string, unknown> = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(objectValue, key);
      if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) {
        fail(`${path}.${key} must be an enumerable data property`);
      }
      copy[key] = (descriptor as PropertyDescriptor & { value: unknown }).value;
    }
    return copy;
  };
  const dictionary = (value: unknown, path: string): Record<string, unknown> => {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      fail(`${path} must be a JSON object`);
    }
    const objectValue = value as object;
    const prototype = Object.getPrototypeOf(objectValue);
    if (prototype !== Object.prototype && prototype !== null) fail(`${path} must be a plain JSON object`);
    const copy: Record<string, unknown> = Object.create(null);
    for (const key of Reflect.ownKeys(objectValue)) {
      if (typeof key !== "string") fail(`${path} must not contain symbol keys`);
      const stringKey = key as string;
      const descriptor = Object.getOwnPropertyDescriptor(objectValue, stringKey);
      if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) {
        fail(`${path}.${stringKey} must be an enumerable data property`);
      }
      copy[stringKey] = (descriptor as PropertyDescriptor & { value: unknown }).value;
    }
    return copy;
  };
  const array = (value: unknown, path: string): unknown[] => {
    if (!Array.isArray(value)) fail(`${path} must be an array`);
    const list = value as unknown[];
    const allowed = new Set(["length", ...Array.from({ length: list.length }, (_, index) => String(index))]);
    for (const key of Reflect.ownKeys(list)) {
      if (typeof key !== "string" || !allowed.has(key)) fail(`${path} must be dense without extra properties`);
    }
    const copy: unknown[] = [];
    for (let index = 0; index < list.length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(list, String(index));
      if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) {
        fail(`${path}[${index}] must be an enumerable data property`);
      }
      copy.push((descriptor as PropertyDescriptor & { value: unknown }).value);
    }
    return copy;
  };
  const string = (value: unknown, path: string, allowEmpty = false): string => {
    if (
      typeof value !== "string" ||
      (!allowEmpty && value.trim() === "") ||
      value.includes("\0") ||
      !wellFormedUnicode(value)
    ) {
      fail(`${path} must be ${allowEmpty ? "a" : "a non-empty"} well-formed string without NUL`);
    }
    return value as string;
  };

  const o = record(m, "manifest", ["name", "label", "description", "parameters", "run"]);
  const name = string(o.name, 'manifest."name"');
  if (!NAME_RE.test(name)) {
    fail(`name ${JSON.stringify(name)} must match ${NAME_RE} (lowercase, digits, underscore)`);
  }
  const label = string(o.label, 'manifest."label"');
  const description = string(o.description, 'manifest."description"');

  const schema = record(o.parameters, 'manifest."parameters"', ["type", "properties"], ["required"]);
  if (schema.type !== "object") fail('"parameters.type" must be "object"');
  const propertySource = dictionary(schema.properties, 'manifest."parameters.properties"');
  const properties: ToolManifest["parameters"]["properties"] = Object.create(null);
  for (const [key, value] of Object.entries(propertySource)) {
    if (!PARAMETER_NAME_RE.test(key)) fail(`parameter name ${JSON.stringify(key)} must match ${PARAMETER_NAME_RE}`);
    const property = record(
      value,
      `manifest.parameters.properties.${key}`,
      ["type"],
      ["description", "enum"],
    );
    const t = property.type;
    if (typeof t !== "string" || !SCALAR_TYPES.has(t)) {
      fail(`property ${key} has type ${JSON.stringify(t)}; only ${[...SCALAR_TYPES].join("|")} can be interpolated`);
    }
    const normalized: { type: string; description?: string; enum?: unknown[] } = { type: t as string };
    if (property.description !== undefined) {
      normalized.description = string(property.description, `manifest.parameters.properties.${key}.description`);
    }
    if (property.enum !== undefined) {
      const values = array(property.enum, `manifest.parameters.properties.${key}.enum`);
      if (values.length === 0) fail(`manifest.parameters.properties.${key}.enum must not be empty`);
      const seen = new Set<string>();
      for (const [index, candidate] of values.entries()) {
        const matches =
          (t === "string" && typeof candidate === "string" && wellFormedUnicode(candidate) && !candidate.includes("\0")) ||
          (t === "boolean" && typeof candidate === "boolean") ||
          (t === "number" && typeof candidate === "number" && Number.isFinite(candidate)) ||
          (t === "integer" && typeof candidate === "number" && Number.isSafeInteger(candidate));
        if (!matches) fail(`manifest.parameters.properties.${key}.enum[${index}] does not match type ${t}`);
        const encoded = JSON.stringify(candidate);
        if (seen.has(encoded)) fail(`manifest.parameters.properties.${key}.enum contains a duplicate`);
        seen.add(encoded);
      }
      normalized.enum = Object.freeze(values) as unknown as unknown[];
    }
    properties[key] = Object.freeze(normalized);
  }
  const requiredValues = schema.required === undefined
    ? []
    : array(schema.required, 'manifest."parameters.required"');
  const required: string[] = [];
  const requiredSet = new Set<string>();
  for (const [index, value] of requiredValues.entries()) {
    const key = string(value, `manifest.parameters.required[${index}]`);
    if (!Object.hasOwn(properties, key)) fail(`required lists ${JSON.stringify(key)}, which is not in properties`);
    if (requiredSet.has(key)) fail(`required lists ${JSON.stringify(key)} more than once`);
    requiredSet.add(key);
    required.push(key);
  }

  const runRecord = record(o.run, 'manifest."run"', [], ["exec", "read", "write"]);
  const forms = Object.keys(runRecord);
  if (forms.length !== 1) fail(`"run" must have exactly one of exec|read|write, got [${forms.join(", ")}]`);
  let run: ToolBinding;
  if (forms[0] === "exec") {
    const ex = record(runRecord.exec, 'manifest."run.exec"', ["argv"], ["cwd", "timeout"]);
    const argvValues = array(ex.argv, 'manifest."run.exec.argv"');
    if (argvValues.length === 0) {
      fail('"run.exec.argv" must be a non-empty array of strings');
    }
    const argv = argvValues.map((value, index) =>
      string(value, `manifest.run.exec.argv[${index}]`, index !== 0),
    );
    const binding: { argv: string[]; cwd?: string; timeout?: number } = {
      argv: Object.freeze(argv) as unknown as string[],
    };
    if (ex.cwd !== undefined) binding.cwd = string(ex.cwd, 'manifest."run.exec.cwd"');
    if (ex.timeout !== undefined) {
      if (!Number.isInteger(ex.timeout) || !((ex.timeout as number) > 0) || (ex.timeout as number) > 0xffff_ffff) {
        fail('"run.exec.timeout" must be a positive uint32 number of seconds');
      }
      binding.timeout = ex.timeout as number;
    }
    run = Object.freeze({ exec: Object.freeze(binding) });
  } else if (forms[0] === "read") {
    const rd = record(runRecord.read, 'manifest."run.read"', ["path"], ["maxLines"]);
    const binding: { path: string; maxLines?: number } = {
      path: string(rd.path, 'manifest."run.read.path"'),
    };
    if (
      rd.maxLines !== undefined &&
      (!Number.isInteger(rd.maxLines) || !((rd.maxLines as number) > 0) || (rd.maxLines as number) > 0xffff_ffff)
    ) {
      fail('"run.read.maxLines" must be a positive uint32 integer');
    }
    if (rd.maxLines !== undefined) binding.maxLines = rd.maxLines as number;
    run = Object.freeze({ read: Object.freeze(binding) });
  } else {
    const write = record(runRecord.write, 'manifest."run.write"', ["path", "content"]);
    run = Object.freeze({
      write: Object.freeze({
        path: string(write.path, 'manifest."run.write.path"'),
        content: string(write.content, 'manifest."run.write.content"', true),
      }),
    });
  }

  // Every placeholder must name a REQUIRED property. An optional one would be
  // indistinguishable from an empty string after pi's coercion, and an empty argv
  // element is a different command, not a missing flag.
  const req = new Set(required);
  for (const s of bindingStrings(run)) {
    for (const ph of placeholdersIn(s)) {
      if (!Object.hasOwn(properties, ph)) fail(`{{${ph}}} is not a declared parameter`);
      if (!req.has(ph)) {
        fail(`{{${ph}}} must be listed in "required": an absent value would become an empty argument`);
      }
    }
  }

  return Object.freeze({
    name,
    label,
    description,
    parameters: Object.freeze({
      type: "object" as const,
      properties: Object.freeze(properties),
      ...(required.length > 0 ? { required: Object.freeze(required) as unknown as string[] } : {}),
    }),
    run,
  });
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

export interface ResolvedToolManifestInput {
  readonly assetVersionId: string;
  readonly manifest: ToolManifest;
}

/** Bind immutable control-plane manifest records to one Session's ExecutionEnv. */
export function bindResolvedManifestTools(
  manifests: readonly ResolvedToolManifestInput[],
  env: ExecutionEnv,
  reservedNames: readonly string[] = [],
): readonly LoadedTool[] {
  const taken = new Map<string, string>(reservedNames.map((name) => [name.toLowerCase(), `built-in ${name}`]));
  return Object.freeze(manifests.map((record) => {
    const sourcePath = `control-plane://tool-manifest/${record.assetVersionId}`;
    const manifest = validateToolManifest(record.manifest, sourcePath);
    const key = manifest.name.toLowerCase();
    const owner = taken.get(key);
    if (owner) {
      throw new Error(
        `${sourcePath}: name ${JSON.stringify(manifest.name)} collides with ${owner} ` +
          "(names are compared case-insensitively)",
      );
    }
    taken.set(key, sourcePath);
    return Object.freeze({
      tool: toolFrom(manifest, env),
      manifest,
      sourcePath,
      binding: describeBinding(manifest.run),
    });
  }));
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
      const manifest = validateToolManifest(JSON.parse(await fs.readFile(sourcePath, "utf8")), sourcePath);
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
