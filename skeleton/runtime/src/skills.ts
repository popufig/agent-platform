/**
 * The skill layer as the model is told about it. pi 1.0 dropped skills from its core
 * (decision #87), so this is the platform's own, small loader.
 *
 * Skills are control-plane content (core-principles §1): the runtime reads them from the
 * HOST kit directory, never from the sandbox, and names each by the path the model will
 * find it at inside the guest -- the same directory bind-mounted read-only at /skills.
 */
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";

export interface Skill {
  readonly name: string;
  readonly description: string;
  /** Where the model reads it, inside the guest. */
  readonly filePath: string;
  readonly bytes: number;
}

export interface SkillDiagnostic {
  readonly path: string;
  readonly message: string;
}

const NAME_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;

/** `name:` and `description:` from a leading `---` block; single-line values only. */
function frontmatter(text: string): Record<string, string> | null {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text);
  if (!m) return null;
  const out: Record<string, string> = {};
  for (const line of m[1]!.split(/\r?\n/)) {
    const kv = /^([A-Za-z_][A-Za-z0-9_-]*):\s*(.*)$/.exec(line);
    if (kv) out[kv[1]!] = kv[2]!.trim().replace(/^(["'])(.*)\1$/, "$2");
  }
  return out;
}

export async function loadSkills(hostDir: string, guestRoot: string): Promise<{ skills: Skill[]; diagnostics: SkillDiagnostic[] }> {
  const skills: Skill[] = [];
  const diagnostics: SkillDiagnostic[] = [];
  let dirs: string[];
  try {
    dirs = (await fs.readdir(hostDir, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") diagnostics.push({ path: hostDir, message: `cannot read: ${String(e)}` });
    return { skills, diagnostics };
  }
  for (const dir of dirs) {
    const guestPath = nodePath.posix.join(guestRoot, dir, "SKILL.md");
    let text: string;
    try {
      text = await fs.readFile(nodePath.join(hostDir, dir, "SKILL.md"), "utf8");
    } catch {
      continue; // a directory without SKILL.md is a resource folder, not a skill
    }
    const fm = frontmatter(text);
    const name = fm?.name ?? "";
    const description = fm?.description ?? "";
    if (!NAME_RE.test(name) || !description) {
      diagnostics.push({ path: guestPath, message: "SKILL.md needs frontmatter with a lowercase `name` and a `description`" });
      continue;
    }
    skills.push({ name, description, filePath: guestPath, bytes: Buffer.byteLength(text) });
  }
  return { skills, diagnostics };
}

const escapeXml = (v: string): string =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

/** The same wording pi 0.80's `formatSkillsForSystemPrompt` used; empty without skills. */
export function formatSkills(skills: readonly Skill[]): string {
  if (skills.length === 0) return "";
  return [
    "The following skills provide specialized instructions for specific tasks.",
    "Read the full skill file when the task matches its description.",
    "When a skill file references a relative path, resolve it against the skill directory (parent of SKILL.md / dirname of the path) and use that absolute path in tool commands.",
    "",
    "<available_skills>",
    ...skills.flatMap((s) => [
      "  <skill>",
      `    <name>${escapeXml(s.name)}</name>`,
      `    <description>${escapeXml(s.description)}</description>`,
      `    <location>${escapeXml(s.filePath)}</location>`,
      "  </skill>",
    ]),
    "</available_skills>",
  ].join("\n");
}
