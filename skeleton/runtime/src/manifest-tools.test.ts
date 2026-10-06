/**
 * Manifest tools: the validator (ported from the removed manifest-check.ts) and the argv
 * binding (decision #87: values reach the program as single arguments, no shell).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as nodePath from "node:path";
import { BACKGROUND_CONTEXT as BG } from "@earendil-works/chord/context";
import { ok } from "@earendil-works/pi-durable/env";
import type { ToolExecutionApi } from "@earendil-works/pi-durable";
import { loadManifestTools } from "./manifest-tools.ts";

const VALID = {
  name: "probe",
  label: "Probe",
  description: "a probe",
  parameters: { type: "object", properties: { path: { type: "string" } }, required: ["path"] },
  run: { exec: { argv: ["echo", "{{path}}"] } },
};
const withManifest = (patch: Record<string, unknown>) => JSON.stringify({ ...VALID, ...patch });

async function dirWith(files: Record<string, string>): Promise<string> {
  const dir = await fs.mkdtemp(nodePath.join(os.tmpdir(), "manifests-"));
  for (const [n, c] of Object.entries(files)) await fs.writeFile(nodePath.join(dir, n), c);
  return dir;
}

test("valid manifests load; only *.json is scanned", async () => {
  const dir = await dirWith({
    "a.json": withManifest({}),
    "b.json": withManifest({ name: "reader", run: { read: { path: "{{path}}" } } }),
    "c.json": withManifest({
      name: "writer",
      parameters: { type: "object", properties: { path: { type: "string" }, body: { type: "string" } }, required: ["path", "body"] },
      run: { write: { path: "{{path}}", content: "{{body}}" } },
    }),
    "notes.txt": "ignored",
  });
  try {
    const r = await loadManifestTools(dir);
    assert.equal(r.tools.length, 3);
    assert.deepEqual(r.diagnostics, []);
    assert.equal(r.tools[0]!.tool.parameters, r.tools[0]!.manifest.parameters as unknown, "the parsed schema, by identity");
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("manifests that must be refused, each with a reason", async () => {
  const req = (props: Record<string, unknown>, required: unknown) => ({ parameters: { type: "object", properties: props, required } });
  const bad: Array<[string, string, string]> = [
    ["a code entrypoint", withManifest({ entry: "./tool.ts" }), "never code"],
    ["a module key", withManifest({ module: "x" }), "never code"],
    ["no run binding", JSON.stringify({ ...VALID, run: {} }), "exactly one"],
    ["two run bindings", withManifest({ run: { exec: { argv: ["echo"] }, read: { path: "/x" } } }), "exactly one"],
    ["a name with a capital", withManifest({ name: "Probe" }), "must match"],
    ["a name with a dash", withManifest({ name: "pro-be" }), "must match"],
    ["parameters that are not an object schema", withManifest({ parameters: { type: "array" } }), "must be"],
    ["required naming an undeclared property", withManifest(req({ path: { type: "string" } }, ["nope"])), "not in properties"],
    ["required as a bare string", withManifest(req({ path: { type: "string" } }, "path")), "array of strings"],
    ["a $ref", withManifest({ parameters: { type: "object", properties: { path: { $ref: "#/$defs/p" } }, required: ["path"], $defs: { p: { type: "string" } } } }), "flat and self-contained"],
    ["an object-typed parameter", withManifest(req({ path: { type: "object" } }, ["path"])), "can be interpolated"],
    ["an undeclared placeholder", withManifest({ run: { exec: { argv: ["echo", "{{nope}}"] } } }), "not a declared parameter"],
    ["a placeholder on an optional parameter", withManifest({ ...req({ path: { type: "string" } }, []), run: { exec: { argv: ["echo", "{{path}}"] } } }), "empty argument"],
    ["an empty argv", withManifest({ run: { exec: { argv: [] } } }), "non-empty array"],
    ["a non-string cwd", withManifest({ run: { exec: { argv: ["echo"], cwd: 42 } } }), 'cwd" must be a string'],
    ["a zero timeout", withManifest({ run: { exec: { argv: ["echo"], timeout: 0 } } }), "positive number"],
    ["a non-integer maxLines", withManifest({ name: "r", run: { read: { path: "{{path}}", maxLines: 1.5 } } }), "positive integer"],
    ["a prototype key in required", withManifest(req({ path: { type: "string" } }, ["constructor"])), "not in properties"],
    ["a prototype key as a placeholder", withManifest({ run: { exec: { argv: ["echo", "{{toString}}"] } } }), "not a declared parameter"],
    ["malformed JSON", "{not json", ""],
  ];
  for (const [name, body, expect] of bad) {
    const dir = await dirWith({ "x.json": body });
    try {
      const r = await loadManifestTools(dir);
      const msg = r.diagnostics[0]?.message ?? "";
      assert.ok(r.tools.length === 0 && r.diagnostics.length === 1 && msg.includes(expect), `${name}: ${msg.slice(0, 120)}`);
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  }
});

test("name collisions, including case-insensitively with a built-in; a missing dir is not an error", async () => {
  const dup = await dirWith({ "a.json": withManifest({ name: "dup" }), "b.json": withManifest({ name: "dup" }) });
  const bash = await dirWith({ "a.json": withManifest({ name: "bash" }) });
  try {
    const r = await loadManifestTools(dup);
    assert.ok(r.tools.length === 1 && r.diagnostics.length === 1);
    const b = await loadManifestTools(bash, ["Bash"]);
    assert.ok(b.tools.length === 0 && (b.diagnostics[0]?.message ?? "").includes("collides"));
    const none = await loadManifestTools("/nonexistent/tools/dir");
    assert.ok(none.tools.length === 0 && none.diagnostics.length === 0);
  } finally {
    await fs.rm(dup, { recursive: true, force: true });
    await fs.rm(bash, { recursive: true, force: true });
  }
});

test("an exec binding passes each substituted value as exactly one argv element", async () => {
  const dir = await dirWith({ "a.json": withManifest({ run: { exec: { argv: ["printf", "%s|", "{{path}}"] } } }) });
  try {
    const { tools } = await loadManifestTools(dir);
    const seen: unknown[] = [];
    const env = {
      exec: async (command: unknown, options: { onOutput?: (t: string, c: unknown, i: { stream: "stdout" | "stderr" }) => void }) => {
        seen.push(command);
        options.onOutput?.("ran\n", BG, { stream: "stdout" });
        return ok({ exitCode: 0 });
      },
    };
    const api = { env, output: () => {} } as unknown as ToolExecutionApi;
    const hostile = `a b'; rm -rf / #$(id)\`x\``;
    const result = await tools[0]!.tool.execute({ path: hostile } as never, api, BG);
    assert.deepEqual(seen, [["printf", "%s|", hostile]], "no shell, no quoting: one element, byte for byte");
    assert.equal((result.content?.[0] as { text: string }).text, "ran");
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
