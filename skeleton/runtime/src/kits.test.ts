import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as nodePath from "node:path";
import { AgentError } from "./agents.ts";
import { KitStore } from "./kits.ts";

const tool = JSON.stringify({
  name: "hello",
  label: "Hello",
  description: "say hello",
  parameters: { type: "object", properties: {}, required: [] },
  run: { exec: { argv: ["echo", "hello"] } },
});
const skill = "---\nname: greeting\ndescription: Greet people.\n---\nBody\n";

test("save validates the whole kit, swaps it in atomically, and keeps the old one on failure", async () => {
  const dir = await fs.mkdtemp(nodePath.join(os.tmpdir(), "kits-"));
  try {
    const kits = await KitStore.open(dir);
    assert.ok(kits.list().some((k) => k.name === "analysis" && !k.custom), "built-ins are listed");
    await kits.save("greeter", [{ path: "tools/hello.json", content: tool }, { path: "skills/greeting/SKILL.md", content: skill }], ["bash"]);
    assert.equal(kits.get("greeter")?.custom, true);
    const bad: Array<[unknown, RegExp]> = [
      [[{ path: "tools/hello.json", content: "{" }], /tools\/hello\.json/],
      [[{ path: "skills/greeting/SKILL.md", content: "no frontmatter" }], /frontmatter/],
      [[{ path: "tools/x.js", content: "1" }], /kit files are/],
      [[{ path: "skills/a/../../x", content: "1" }], /kit files are/],
      [[{ path: "tools/hello.json", content: tool }, { path: "tools/hello.json", content: tool }], /each once/],
      [[{ path: "tools/bash.json", content: tool.replace('"hello"', '"bash"') }], /collides/],
      [[{ path: "skills/greeting/notes.md", content: "x".repeat((256 << 10) + 1) }], /at most/],
      [[], /1 to 100 files/],
    ];
    for (const [files, re] of bad) {
      await assert.rejects(kits.save("greeter", files, ["bash"]), (e) => e instanceof AgentError && re.test(e.message), JSON.stringify(files).slice(0, 80));
    }
    const files = await kits.files("greeter");
    assert.deepEqual(files.map((f) => f.path).sort(), ["skills/greeting/SKILL.md", "tools/hello.json"], "a refused save left the kit as it was");
    await assert.rejects(kits.save("analysis", files, []), /built-in/);
    assert.deepEqual((await fs.readdir(kits.root)).sort(), ["greeter"], "no scratch directories left behind");
    const reopened = await KitStore.open(dir);
    assert.ok(reopened.get("greeter")?.custom, "survives a restart");
    await reopened.remove("greeter");
    assert.equal(reopened.get("greeter"), undefined);
    await assert.rejects(reopened.remove("analysis"), /no custom kit/);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
