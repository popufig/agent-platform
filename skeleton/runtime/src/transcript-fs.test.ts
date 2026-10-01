import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as nodePath from "node:path";
import { HostTranscriptFs, openTranscript } from "./transcript-fs.ts";
import { VsockExecutionEnv } from "./vsock-env.ts";

const tmp = () => fs.mkdtemp(nodePath.join(os.tmpdir(), "agent-platform-transcript-"));

test("paths outside the transcript root are refused without throwing", async () => {
  const dir = await tmp();
  try {
    const hostFs = new HostTranscriptFs(nodePath.join(dir, "transcripts"));
    for (const p of ["../escape.jsonl", nodePath.join(dir, "escape.jsonl"), "/etc/passwd"]) {
      const w = await hostFs.writeFile(p, "x");
      assert.equal(w.ok, false, p);
      if (!w.ok) assert.equal(w.error.code, "permission_denied");
      const r = await hostFs.readTextFile(p);
      assert.equal(r.ok, false, p);
    }
    await assert.rejects(fs.stat(nodePath.join(dir, "escape.jsonl")));
    const missing = await hostFs.readTextFile("nope.jsonl");
    assert.equal(missing.ok, false);
    if (!missing.ok) assert.equal(missing.error.code, "not_found");
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("a transcript is created with attribution, survives reopen, and is owner-only", async () => {
  const dir = await tmp();
  try {
    const hostFs = new HostTranscriptFs(dir);
    const file = nodePath.join(dir, "s-0000abcd.jsonl");
    const who = { sessionId: "s-0000abcd", templateId: "data", actorId: "web:owner", cwd: "/workspace" };
    const s1 = await openTranscript(hostFs, file, who);
    const meta = await s1.getMetadata();
    assert.deepEqual(meta.metadata, { agentId: "data", sessionId: "s-0000abcd", actorId: "web:owner" });
    await s1.appendMessage({ role: "user", content: "hello", timestamp: Date.now() });

    const s2 = await openTranscript(hostFs, file, who);
    const ctx = await s2.buildContext();
    assert.equal(ctx.messages.length, 1);
    assert.equal((await fs.stat(file)).mode & 0o777, 0o600);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("the sandbox env is not accepted as transcript storage (compile-time)", () => {
  // ExecutionEnv extends FileSystem, so a structural parameter would accept the sandbox.
  // The private field on HostTranscriptFs makes this line a type error; `tsc` fails if it
  // ever stops being one.
  const sandbox = null as unknown as VsockExecutionEnv;
  // @ts-expect-error the sandbox must never become transcript storage
  const call = () => openTranscript(sandbox, "/x.jsonl", { sessionId: "s", templateId: "t", actorId: "a", cwd: "/" });
  assert.equal(typeof call, "function");
});
