import assert from "node:assert/strict";
import test from "node:test";
import type { ExecutionEnv } from "@earendil-works/pi-agent-core";
import { bindResolvedManifestTools, validateToolManifest } from "./manifest-tools.ts";

function manifest(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    name: "count_lines",
    label: "CountLines",
    description: "Count lines in a file.",
    parameters: {
      type: "object",
      properties: {
        path: { type: "string", description: "File path" },
      },
      required: ["path"],
    },
    run: {
      exec: { argv: ["wc", "-l", "{{path}}"], timeout: 30 },
    },
    ...overrides,
  };
}

test("Tool manifests normalize only the exact data contract", () => {
  const result = validateToolManifest(manifest(), "fixture");
  assert.equal(result.name, "count_lines");
  assert.ok(Object.isFrozen(result));
  assert.ok(Object.isFrozen(result.parameters));
  assert.ok(Object.isFrozen(result.parameters.properties));
  assert.ok(Object.isFrozen((result.run as { exec: object }).exec));

  assert.throws(() => validateToolManifest(manifest({ apiKey: "secret" }), "fixture"), /unknown keys: apiKey/);
  assert.throws(
    () => validateToolManifest(manifest({ run: { exec: { argv: ["true"], module: "host.js" } } }), "fixture"),
    /unknown keys: module/,
  );
  assert.throws(
    () => validateToolManifest(manifest({ run: Object.create({ exec: { argv: ["true"] } }) }), "fixture"),
    /plain JSON object/,
  );
});

test("Tool manifests enforce the uint32 wire bounds without coercion", () => {
  const max = validateToolManifest(
    manifest({ run: { exec: { argv: ["true"], timeout: 0xffff_ffff } } }),
    "fixture",
  );
  assert.equal((max.run as { exec: { timeout: number } }).exec.timeout, 0xffff_ffff);
  assert.throws(
    () => validateToolManifest(manifest({ run: { exec: { argv: ["true"], timeout: 1.5 } } }), "fixture"),
    /positive uint32/,
  );
  assert.throws(
    () => validateToolManifest(manifest({ run: { exec: { argv: ["true"], timeout: 0x1_0000_0000 } } }), "fixture"),
    /positive uint32/,
  );
  assert.throws(
    () => validateToolManifest(manifest({ run: { read: { path: "{{path}}", maxLines: 0x1_0000_0000 } } }), "fixture"),
    /positive uint32/,
  );
});

test("Tool bindings reject empty executable and path authority while preserving empty data", () => {
  assert.throws(
    () => validateToolManifest(manifest({ run: { exec: { argv: [""] } } }), "fixture"),
    /argv\[0\].*non-empty/,
  );
  assert.throws(
    () => validateToolManifest(manifest({ run: { exec: { argv: ["true"], cwd: "" } } }), "fixture"),
    /cwd.*non-empty/,
  );
  assert.throws(
    () => validateToolManifest(manifest({ run: { read: { path: "" } } }), "fixture"),
    /path.*non-empty/,
  );
  assert.throws(
    () => validateToolManifest(manifest({ run: { write: { path: "", content: "data" } } }), "fixture"),
    /path.*non-empty/,
  );

  const exec = validateToolManifest(
    manifest({ run: { exec: { argv: ["printf", ""] } } }),
    "fixture",
  );
  assert.deepEqual((exec.run as { exec: { argv: readonly string[] } }).exec.argv, ["printf", ""]);
  const write = validateToolManifest(
    manifest({ run: { write: { path: "note.txt", content: "" } } }),
    "fixture",
  );
  assert.equal((write.run as { write: { content: string } }).write.content, "");
});

test("prototype-shaped parameter names remain own schema fields", () => {
  const input = manifest({
    parameters: JSON.parse(
      '{"type":"object","properties":{"__proto__":{"type":"string"},"constructor":{"type":"string"}},"required":["__proto__","constructor"]}',
    ),
    run: { exec: { argv: ["printf", "%s", "{{__proto__}}", "{{constructor}}"] } },
  });
  const result = validateToolManifest(input, "fixture");
  assert.equal(Object.getPrototypeOf(result.parameters.properties), null);
  assert.equal(Object.hasOwn(result.parameters.properties, "__proto__"), true);
  assert.equal(Object.hasOwn(result.parameters.properties, "constructor"), true);
});

test("accessors, symbols, sparse arrays, and array side channels are rejected", () => {
  const accessor = manifest();
  Object.defineProperty(accessor, "label", { enumerable: true, get: () => "hidden" });
  assert.throws(() => validateToolManifest(accessor, "fixture"), /enumerable data property/);

  const symbol = manifest();
  Object.defineProperty(symbol, Symbol("hidden"), { value: true });
  assert.throws(() => validateToolManifest(symbol, "fixture"), /symbol keys/);

  const sparse = new Array(2);
  sparse[0] = "true";
  assert.throws(
    () => validateToolManifest(manifest({ run: { exec: { argv: sparse } } }), "fixture"),
    /enumerable data property/,
  );

  const extra = ["true"];
  Object.defineProperty(extra, "credential", { value: "secret", enumerable: true });
  assert.throws(
    () => validateToolManifest(manifest({ run: { exec: { argv: extra } } }), "fixture"),
    /dense without extra properties/,
  );
});

test("one resolved manifest binds fresh Tool objects to each Session ExecutionEnv", async () => {
  const normalized = validateToolManifest(manifest(), "fixture");
  const calls: string[] = [];
  const environment = (name: string): ExecutionEnv => ({
    async exec(command: string) {
      calls.push(`${name}:${command}`);
      return { ok: true as const, value: { stdout: "", stderr: "", exitCode: 0 } };
    },
  }) as unknown as ExecutionEnv;
  const records = [{ assetVersionId: "tmv_AAAAAAAAAAAAAAAAAAAAAA", manifest: normalized }];
  const first = bindResolvedManifestTools(records, environment("first"));
  const second = bindResolvedManifestTools(records, environment("second"));
  assert.notEqual(first[0], second[0]);
  assert.notEqual(first[0]!.tool, second[0]!.tool);
  await first[0]!.tool.execute("call-one", { path: "a.txt" });
  await second[0]!.tool.execute("call-two", { path: "b.txt" });
  assert.deepEqual(calls, ["first:'wc' '-l' 'a.txt'", "second:'wc' '-l' 'b.txt'"]);
});
