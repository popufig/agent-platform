import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as nodePath from "node:path";
import { AgentError, AgentStore, loadKits } from "./agents.ts";
import { loadSeed } from "./templates.ts";

const tmp = () => fs.mkdtemp(nodePath.join(os.tmpdir(), "agents-"));

async function open(dir: string) {
  return AgentStore.open({
    stateDir: dir,
    kits: await loadKits(),
    models: ["m-1", "m-2"],
    seed: await loadSeed({ model: "m-1", effort: "medium" }),
  });
}

const valid = { label: "Report writer", prompt: "Write reports.", model: "m-2", effort: "low", kit: "text", egress: ["pypi.org"] };

test("an empty store is seeded once from the demo templates, owner-only", async () => {
  const dir = await tmp();
  try {
    const a = await open(dir);
    assert.deepEqual(a.list().map((x) => x.id), ["data", "search", "text", "analyst", "researcher", "writer"]);
    assert.deepEqual(a.current("researcher")!.egress, ["*"], "a research Agent may reach any public site");
    assert.equal(a.current("text")!.effort, "low");
    assert.equal(a.current("data")!.model, "m-1", "seed default model");
    assert.equal((await fs.stat(nodePath.join(dir, "agents.json"))).mode & 0o777, 0o600);
    await a.remove("search");
    const b = await open(dir);
    assert.deepEqual(b.list().map((x) => x.id), ["data", "text", "analyst", "researcher", "writer"], "an existing store is never re-seeded");
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("create resolves the kit; update appends an immutable version", async () => {
  const dir = await tmp();
  try {
    const s = await open(dir);
    const created = await s.create(valid);
    assert.match(created.id, /^report-wri-[0-9a-f]{4}$/);
    const cur = s.current(created.id)!;
    assert.equal(cur.version, 1);
    assert.match(cur.toolsDir, /demo\/kits\/text\/tools$/);
    assert.deepEqual(cur.egress, ["pypi.org"]);

    await s.update(created.id, { ...valid, prompt: "Write shorter reports.", egress: [] });
    const v2 = s.current(created.id)!;
    assert.equal(v2.version, 2);
    assert.equal(v2.prompt, "Write shorter reports.");
    const raw = JSON.parse(await fs.readFile(nodePath.join(dir, "agents.json"), "utf8")) as Array<{ id: string; versions: Array<{ prompt?: string }> }>;
    const doc = raw.find((d) => d.id === created.id)!;
    assert.deepEqual(doc.versions.map((v) => v.prompt), ["Write reports.", "Write shorter reports."], "history is kept");
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("invalid input is refused with a reason", async () => {
  const dir = await tmp();
  try {
    const s = await open(dir);
    const bad: Array<[Record<string, unknown>, RegExp]> = [
      [{ ...valid, label: "" }, /label/],
      [{ ...valid, label: "x".repeat(61) }, /label/],
      [{ ...valid, model: "gpt-unknown" }, /model must be one of/],
      [{ ...valid, effort: "max" }, /effort/],
      [{ ...valid, kit: "../../etc" }, /kit must be one of/],
      [{ ...valid, egress: ["127.0.0.1"] }, /egress/],
      [{ ...valid, egress: ["Evil.COM"] }, /egress/],
      [{ ...valid, prompt: "p".repeat(8001) }, /prompt/],
    ];
    for (const [input, re] of bad) await assert.rejects(s.create(input), (e) => e instanceof AgentError && re.test(e.message));
    await assert.rejects(s.update("nope", valid), /no Agent/);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
