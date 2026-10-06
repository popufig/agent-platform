/**
 * pi-durable's own ExecutionEnv conformance suite, run against VsockExecutionEnv and a REAL
 * sandbox -- Firecracker on Linux, Docker on macOS (decision #87). It replaces the removed
 * conformance.ts: the contract is now pi's, so pi's suite is the arbiter.
 *
 * `watch` is deliberately not supported here (nothing loads resources from a sandbox); its
 * cases are reported as skipped, by name, rather than silently dropped.
 */
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import * as crypto from "node:crypto";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as nodePath from "node:path";
import { BACKGROUND_CONTEXT as BG } from "@earendil-works/chord/context";
import { createEnvConformance } from "@earendil-works/pi-durable/testing";
import { createEngine, defaultEngineName, type SandboxEngine } from "./sandbox.ts";
import { VsockExecutionEnv } from "./vsock-env.ts";

const SESSION = "s-c0ffee01";
const PORT = 19160;
const token = crypto.randomBytes(32).toString("hex");
let stateDir = "";
let engine: SandboxEngine;
let transport = "";

before(async () => {
  stateDir = await fs.mkdtemp(nodePath.join(os.tmpdir(), "env-conformance-"));
  engine = createEngine(defaultEngineName(), stateDir);
  engine.assertReady();
  await engine.start({
    sessionId: SESSION,
    daemonPort: PORT,
    skillsDir: nodePath.join(import.meta.dirname, "../../demo/kits/text/skills"),
    token,
    egressAllow: () => [],
    agentConfig: { env: {}, files: [] },
    inject: [],
    endpoints: () => [],
    agentData: null,
  });
  transport = engine.transportFor(SESSION, PORT);
  const probe = new VsockExecutionEnv({ transport, token });
  for (let i = 0; ; i++) {
    try {
      await probe.health();
      break;
    } catch (e) {
      if (i > 100) throw e;
      await new Promise((r) => setTimeout(r, 150));
    }
  }
  await probe.cleanup();
}, { timeout: 120_000 });

after(async () => {
  await engine?.destroy(SESSION).catch(() => {});
  await fs.rm(stateDir, { recursive: true, force: true });
});

/** Vitest's toEqual ignores undefined-valued properties; so does this. */
function strip(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(strip);
  if (v instanceof Uint8Array) return Buffer.from(v);
  if (v && typeof v === "object") {
    return Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, strip(x)]));
  }
  return v;
}

function partial(actual: unknown, expected: unknown, path = "$"): void {
  if (expected && typeof expected === "object" && !(expected instanceof Uint8Array)) {
    assert.ok(actual && typeof actual === "object", `${path}: expected an object, got ${JSON.stringify(actual)}`);
    for (const [k, v] of Object.entries(expected)) partial((actual as Record<string, unknown>)[k], v, `${path}.${k}`);
    return;
  }
  assert.deepStrictEqual(strip(actual), strip(expected), path);
}

let n = 0;
const cases = createEnvConformance({
  assertions: {
    ok: (v, m) => assert.ok(v, m ?? "expected a truthy value"),
    strictEqual: (a, b) => assert.strictEqual(a, b),
    deepEqual: (a, b) => assert.deepStrictEqual(strip(a), strip(b)),
    partialDeepEqual: (a, b) => partial(a, b),
    greaterThan: (a, b) => assert.ok(a > b, `${a} > ${b}`),
    rejects: (op, includes) => assert.rejects(op, (e: Error) => String(e?.message).includes(includes)),
  },
  // A fresh, empty, writable directory per case, in the sandbox's own workspace.
  withEnv: async (use) => {
    const dir = `/workspace/conformance-${++n}`;
    const admin = new VsockExecutionEnv({ transport, token });
    assert.ok((await admin.createDir(dir, { recursive: true }, BG)).ok);
    const env = new VsockExecutionEnv({ transport, token, cwd: dir });
    try {
      await use(env);
    } finally {
      await env.cleanup(BG);
      await admin.remove(dir, { recursive: true, force: true }, BG);
      await admin.cleanup(BG);
    }
  },
});

/**
 * Named deviations, each a consequence of a recorded design choice rather than a bug:
 * - watch: not supported (above).
 * - a BinaryReader that follows its file across a rename needs an open handle held between
 *   calls; the daemon is stateless by design (server.go), so a reader is pinned to the
 *   inode it opened and REFUSES a replaced or renamed file instead (decision #87).
 */
const DEVIATIONS: Array<[RegExp, string]> = [
  [/\bwatch/i, "watch is not supported in a platform sandbox"],
  [/binary reader keeps reading the file it opened after a rename/, "stateless daemon: the reader refuses a renamed file instead of following it"],
];

for (const c of cases) {
  const skip = DEVIATIONS.find(([re]) => re.test(c.name))?.[1] ?? false;
  test(c.name, { timeout: c.timeoutMs ?? 30_000, skip }, () => c.run());
}
