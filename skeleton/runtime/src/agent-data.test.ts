import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as nodePath from "node:path";
import { Readable } from "node:stream";
import { AgentError } from "./agents.ts";
import { AgentDataStore, validDataName } from "./agent-data.ts";

const tmp = () => fs.mkdtemp(nodePath.join(os.tmpdir(), "agent-data-"));
const body = (s: string | Buffer) => Readable.from([Buffer.from(s)]);

test("names: one visible component, any script, no separators or control bytes", () => {
  for (const ok of ["sales.csv", "季度报告 2026.docx", "a b.txt", "x"]) assert.ok(validDataName(ok), ok);
  for (const bad of ["", ".hidden", "..", "a/b", "a\\b", "a\0b", "line\nbreak", "x".repeat(201)]) assert.ok(!validDataName(bad), JSON.stringify(bad));
});

test("put, list, replace atomically, version changes, remove, and per-Agent separation", async () => {
  const dir = await tmp();
  try {
    const s = new AgentDataStore(dir);
    assert.equal(await s.version("a1"), null);
    await s.put("a1", "术语表.md", body("v1"));
    const v1 = await s.version("a1");
    await s.put("a1", "术语表.md", body("version two"));
    const v2 = await s.version("a1");
    assert.notEqual(v1, v2, "replacing a file changes the version");
    assert.deepEqual((await s.list("a1")).map((f) => [f.name, f.size]), [["术语表.md", 11]]);
    assert.equal((await fs.stat(nodePath.join(s.dir("a1"), "术语表.md"))).mode & 0o777, 0o644);
    assert.deepEqual(await s.list("a2"), [], "another Agent sees nothing");
    await s.remove("a1", "术语表.md");
    assert.equal(await s.version("a1"), null);
    await assert.rejects(s.remove("a1", "术语表.md"), /no file/);
    await assert.rejects(s.put("a1", "../x", body("x")), (e) => e instanceof AgentError);
    assert.throws(() => s.dir("../etc"), /invalid Agent id/);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("size limits per file and per Agent; a refused upload leaves nothing behind", async () => {
  const dir = await tmp();
  try {
    const s = new AgentDataStore(dir, { fileMax: 100, agentMax: 150 });
    await assert.rejects(s.put("a", "big", body(Buffer.alloc(101))), /larger than/);
    await s.put("a", "one", body(Buffer.alloc(100)));
    await assert.rejects(s.put("a", "two", body(Buffer.alloc(60))), /larger than/, "the Agent total counts");
    await s.put("a", "one", body(Buffer.alloc(100)));
    assert.deepEqual((await fs.readdir(s.dir("a"))).sort(), ["one"], "no temp files survive a refusal");
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
