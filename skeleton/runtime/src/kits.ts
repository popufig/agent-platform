/**
 * Kits an admin authors in the platform (decision #89), beside the built-in ones.
 *
 *   <stateDir>/kits/<name>/tools/<tool>.json         tool manifests (data, never code)
 *   <stateDir>/kits/<name>/skills/<skill>/SKILL.md    skills, plus their scripts and notes
 *
 * Written only through `save`, which validates the whole kit -- every manifest with the
 * same validator as the built-ins, every skill's frontmatter -- in a scratch directory and
 * then swaps it in, so a kit on disk is always one that passed. Text files only: anything
 * a kit runs, runs inside the sandbox through a manifest's argv; nothing here executes.
 */
import * as crypto from "node:crypto";
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import { AgentError, loadKits, type Kit } from "./agents.ts";
import { loadManifestTools } from "./manifest-tools.ts";
import { loadSkills } from "./skills.ts";
import { TEMPLATE_ID_RE } from "./templates.ts";

export interface KitFile {
  readonly path: string;
  readonly content: string;
}

const FILE_MAX = 256 << 10;
const FILES_MAX = 100;
const TOTAL_MAX = 2 << 20;
const SEGMENT = "[A-Za-z0-9_][A-Za-z0-9._-]{0,63}";
const PATH_RE = new RegExp(`^(tools/[a-z0-9_-]{1,64}\\.json|skills/[a-z0-9][a-z0-9-]{0,63}(/${SEGMENT}){1,4})$`);

async function readTree(root: string, rel = ""): Promise<KitFile[]> {
  const out: KitFile[] = [];
  for (const d of await fs.readdir(nodePath.join(root, rel), { withFileTypes: true }).catch(() => [])) {
    const p = rel ? `${rel}/${d.name}` : d.name;
    if (d.isDirectory()) out.push(...(await readTree(root, p)));
    else if (d.isFile()) out.push({ path: p, content: await fs.readFile(nodePath.join(root, p), "utf8") });
  }
  return out.sort((a, b) => a.path.localeCompare(b.path));
}

export class KitStore {
  readonly root: string;
  #builtin: Kit[];
  #custom: Kit[];

  private constructor(root: string, builtin: Kit[], custom: Kit[]) {
    this.root = root;
    this.#builtin = builtin;
    this.#custom = custom;
  }

  static async open(stateDir: string, builtin?: Kit[]): Promise<KitStore> {
    const root = nodePath.join(stateDir, "kits");
    await fs.mkdir(root, { recursive: true, mode: 0o755 });
    const b = builtin ?? (await loadKits());
    const custom = (await loadKits(root)).map((k) => ({ ...k, custom: true }));
    return new KitStore(root, b, custom.filter((k) => !b.some((x) => x.name === k.name)));
  }

  list(): readonly Kit[] {
    return [...this.#builtin, ...this.#custom].sort((a, b) => a.name.localeCompare(b.name));
  }

  get(name: string): Kit | undefined {
    return this.list().find((k) => k.name === name);
  }

  /** Every file of a kit, built-in ones included (read-only, as a starting point). */
  async files(name: string): Promise<KitFile[]> {
    const kit = this.get(name);
    if (!kit) throw new AgentError(`no kit ${name}`);
    const base = nodePath.dirname(kit.toolsDir);
    return [...(await readTree(base, "tools")), ...(await readTree(base, "skills"))];
  }

  /**
   * Create or replace a custom kit. `reservedTools` are tool names the platform itself
   * provides; a manifest may not shadow one.
   */
  async save(name: string, files: unknown, reservedTools: readonly string[]): Promise<Kit> {
    if (!TEMPLATE_ID_RE.test(name)) throw new AgentError("a kit name is lowercase letters, digits and dashes");
    if (this.#builtin.some((k) => k.name === name)) throw new AgentError(`${name} is a built-in kit; save a copy under another name`);
    if (!Array.isArray(files) || files.length === 0 || files.length > FILES_MAX) {
      throw new AgentError(`a kit is 1 to ${FILES_MAX} files`);
    }
    let total = 0;
    const seen = new Set<string>();
    for (const f of files as Array<Partial<KitFile>>) {
      const p = typeof f?.path === "string" ? f.path : "";
      if (!PATH_RE.test(p) || p.split("/").some((s) => s === "." || s === "..") || seen.has(p)) {
        throw new AgentError(`${JSON.stringify(p)}: kit files are tools/<name>.json or skills/<skill>/<path>, each once`);
      }
      if (typeof f.content !== "string" || f.content.includes("\0") || Buffer.byteLength(f.content) > FILE_MAX) {
        throw new AgentError(`${p}: content must be text of at most ${FILE_MAX >> 10} KiB`);
      }
      seen.add(p);
      total += Buffer.byteLength(f.content);
    }
    if (total > TOTAL_MAX) throw new AgentError(`a kit is at most ${TOTAL_MAX >> 20} MiB of text`);

    const tmp = nodePath.join(this.root, `.tmp-${crypto.randomBytes(6).toString("hex")}`);
    try {
      for (const sub of ["tools", "skills"]) await fs.mkdir(nodePath.join(tmp, sub), { recursive: true, mode: 0o755 });
      for (const f of files as KitFile[]) {
        await fs.mkdir(nodePath.dirname(nodePath.join(tmp, f.path)), { recursive: true, mode: 0o755 });
        await fs.writeFile(nodePath.join(tmp, f.path), f.content, { mode: 0o644 });
      }
      // The same validators the runtime applies when it loads a kit, so what is saved loads.
      const tools = await loadManifestTools(nodePath.join(tmp, "tools"), [...reservedTools]);
      const skills = await loadSkills(nodePath.join(tmp, "skills"), "/skills");
      const problems = [
        ...tools.diagnostics.map((d) => `${nodePath.relative(tmp, d.path)}: ${d.message.replace(`${d.path}: `, "")}`),
        ...skills.diagnostics.map((d) => `${d.path.replace(/^\/skills\//, "skills/")}: ${d.message}`),
      ];
      if (problems.length) throw new AgentError(problems.join("; "));
      if (tools.tools.length === 0 && skills.skills.length === 0) throw new AgentError("a kit needs at least one tool or one skill");

      const dest = nodePath.join(this.root, name);
      const old = nodePath.join(this.root, `.old-${crypto.randomBytes(6).toString("hex")}`);
      const existed = await fs.rename(dest, old).then(() => true, () => false);
      await fs.rename(tmp, dest);
      if (existed) await fs.rm(old, { recursive: true, force: true });
    } finally {
      await fs.rm(tmp, { recursive: true, force: true });
    }
    const kit: Kit = { name, toolsDir: nodePath.join(this.root, name, "tools"), skillsDir: nodePath.join(this.root, name, "skills"), custom: true };
    this.#custom = [...this.#custom.filter((k) => k.name !== name), kit];
    return kit;
  }

  async remove(name: string): Promise<void> {
    if (!this.#custom.some((k) => k.name === name)) throw new AgentError(`no custom kit ${name}`);
    await fs.rm(nodePath.join(this.root, name), { recursive: true, force: true });
    this.#custom = this.#custom.filter((k) => k.name !== name);
  }
}
