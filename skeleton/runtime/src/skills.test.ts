import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as nodePath from "node:path";
import { formatSkills, loadSkills } from "./skills.ts";

test("skills load from the host by frontmatter and are named by their guest path", async () => {
  const dir = await fs.mkdtemp(nodePath.join(os.tmpdir(), "skills-"));
  try {
    await fs.mkdir(nodePath.join(dir, "good"));
    await fs.writeFile(nodePath.join(dir, "good", "SKILL.md"), "---\nname: good-one\ndescription: Does <things> & more\n---\n\n# Body\n");
    await fs.mkdir(nodePath.join(dir, "bad"));
    await fs.writeFile(nodePath.join(dir, "bad", "SKILL.md"), "no frontmatter\n");
    await fs.mkdir(nodePath.join(dir, "resources"));
    const { skills, diagnostics } = await loadSkills(dir, "/skills");
    assert.deepEqual(skills.map((s) => [s.name, s.filePath]), [["good-one", "/skills/good/SKILL.md"]]);
    assert.equal(diagnostics.length, 1);
    assert.match(diagnostics[0]!.path, /\/skills\/bad\/SKILL\.md$/);
    const text = formatSkills(skills);
    assert.match(text, /<description>Does &lt;things&gt; &amp; more<\/description>/);
    assert.equal(formatSkills([]), "");
    assert.deepEqual(await loadSkills(nodePath.join(dir, "missing"), "/skills"), { skills: [], diagnostics: [] });
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("every demo kit's skills load cleanly", async () => {
  const kits = nodePath.join(import.meta.dirname, "../../demo/kits");
  for (const kit of await fs.readdir(kits)) {
    const { skills, diagnostics } = await loadSkills(nodePath.join(kits, kit, "skills"), "/skills");
    assert.deepEqual(diagnostics, [], kit);
    assert.ok(skills.length >= 1, kit);
  }
});
