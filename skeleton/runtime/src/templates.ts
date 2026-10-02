/**
 * Agent templates: the kits a Session can be created from.
 *
 * A template is Agent-scoped configuration -- tools, skills, prompt, model -- and holds no
 * per-Session state. Ports, containers, workspaces and transcripts belong to a Session and
 * live in `state.ts`. Keeping the two apart is what lets the UI create a second Session of
 * the same Agent without the two sharing anything mutable (core-principles §3).
 */
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import { fileURLToPath } from "node:url";
import { DOMAIN_RE } from "./egress.ts";

const HERE = nodePath.dirname(fileURLToPath(import.meta.url));

/** Repo-relative paths in the spec are resolved against this, not against cwd. */
export const SKELETON = nodePath.resolve(HERE, "../..");

export type Effort = "low" | "medium" | "high";

export interface AgentTemplate {
  /** Stable, lowercase; recorded on every Session created from it. */
  readonly id: string;
  readonly label: string;
  /** Host directory of tool manifests. Read by the RUNTIME, never by the sandbox. */
  readonly toolsDir: string;
  /** Host directory of skills. Bind-mounted read-only into each sandbox AND read by the
   *  runtime to build the `<available_skills>` block. Same path, both jobs. */
  readonly skillsDir: string;
  readonly model?: string;
  readonly effort?: Effort;
  readonly prompt?: string;
  /** Domains (and their subdomains) this Agent may reach over HTTPS. Empty: no egress. */
  readonly egress: readonly string[];
}

export interface Templates {
  readonly specPath: string;
  readonly templates: readonly AgentTemplate[];
}

export const TEMPLATE_ID_RE = /^[a-z0-9][a-z0-9-]{0,15}$/;

export class TemplateError extends Error {}

function requireString(o: Record<string, unknown>, key: string, where: string): string {
  const v = o[key];
  if (typeof v !== "string" || v === "") throw new TemplateError(`${where}: "${key}" must be a non-empty string`);
  return v;
}

function optionalString(o: Record<string, unknown>, key: string, where: string): string | undefined {
  return o[key] === undefined ? undefined : requireString(o, key, where);
}

/**
 * Load and validate. A mistyped skills directory would otherwise yield zero skills with no
 * error anywhere, so every directory is checked here, once, before any Session exists.
 */
export async function loadTemplates(specPath?: string): Promise<Templates> {
  const p = specPath ?? process.env.TEMPLATES_SPEC ?? nodePath.join(SKELETON, "demo/templates.json");
  let parsed: unknown;
  try {
    parsed = JSON.parse(await fs.readFile(p, "utf8"));
  } catch (e) {
    throw new TemplateError(`cannot read the template spec at ${p}: ${String(e)}`);
  }
  const root = parsed as { templates?: unknown };
  if (!Array.isArray(root.templates) || root.templates.length === 0) {
    throw new TemplateError(`${p}: "templates" must be a non-empty array`);
  }

  const dir = nodePath.dirname(p);
  const templates: AgentTemplate[] = [];
  const seen = new Set<string>();
  for (const [i, entry] of root.templates.entries()) {
    const where = `${p} templates[${i}]`;
    if (typeof entry !== "object" || entry === null) throw new TemplateError(`${where}: must be an object`);
    const o = entry as Record<string, unknown>;

    const id = requireString(o, "id", where);
    if (!TEMPLATE_ID_RE.test(id)) throw new TemplateError(`${where}: "id" must match ${TEMPLATE_ID_RE}`);
    if (seen.has(id)) throw new TemplateError(`${where}: duplicate id ${JSON.stringify(id)}`);
    seen.add(id);

    const toolsDir = nodePath.resolve(dir, requireString(o, "toolsDir", where));
    const skillsDir = nodePath.resolve(dir, requireString(o, "skillsDir", where));
    for (const [key, d] of [["toolsDir", toolsDir], ["skillsDir", skillsDir]] as const) {
      const st = await fs.stat(d).catch(() => null);
      if (!st || !st.isDirectory()) throw new TemplateError(`${where}: ${key} ${d} does not exist or is not a directory`);
    }

    const effort = optionalString(o, "effort", where);
    if (effort !== undefined && effort !== "low" && effort !== "medium" && effort !== "high") {
      throw new TemplateError(`${where}: "effort" must be low|medium|high`);
    }

    const egress = o.egress === undefined ? [] : o.egress;
    if (!Array.isArray(egress) || !egress.every((d) => typeof d === "string" && DOMAIN_RE.test(d))) {
      throw new TemplateError(`${where}: "egress" must be an array of lowercase domain names`);
    }

    templates.push({
      id,
      label: optionalString(o, "label", where) ?? id,
      toolsDir,
      skillsDir,
      model: optionalString(o, "model", where),
      effort: effort as Effort | undefined,
      prompt: optionalString(o, "prompt", where),
      egress: egress as string[],
    });
  }
  return { specPath: p, templates };
}
