/**
 * The seed Agents (`demo/templates.json`) and the resolved shape the runtime consumes.
 *
 * Agents live in the control-plane store (`agents.ts`) and are edited in the UI; this file
 * only provides the first Agents of an empty store, and `AgentTemplate`, the current
 * version of an Agent resolved to host paths. Nothing here holds per-Session state:
 * ports, sandboxes, workspaces and transcripts belong to a Session (`state.ts`).
 */
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import { fileURLToPath } from "node:url";
import { EMPTY_SETTINGS, type AgentInput, type AgentSettings } from "./agents.ts";
import type { McpServerConfig } from "./mcp.ts";

const HERE = nodePath.dirname(fileURLToPath(import.meta.url));

/** Repo-relative paths are resolved against this, not against cwd. */
export const SKELETON = nodePath.resolve(HERE, "../..");

export type Effort = "low" | "medium" | "high";

export const TEMPLATE_ID_RE = /^[a-z0-9][a-z0-9-]{0,15}$/;

/** The current version of an Agent, resolved for the runtime. */
export interface AgentTemplate {
  readonly id: string;
  readonly version: number;
  readonly label: string;
  readonly prompt?: string;
  readonly model: string;
  readonly effort: Effort;
  readonly kit: string;
  /** Host directory of tool manifests. Read by the RUNTIME, never by the sandbox. */
  readonly toolsDir: string;
  /** Host directory of skills. Mounted read-only into each sandbox AND read by the runtime. */
  readonly skillsDir: string;
  /** Domains (and their subdomains) this Agent may reach over HTTPS. Empty: no egress. */
  readonly egress: readonly string[];
  /** Admin-approved internal host:port endpoints (decision #86). */
  readonly endpoints: readonly string[];
  /** Remote MCP servers (decision #91). */
  readonly mcp: readonly McpServerConfig[];
  /** Logins allowed to start Sessions, or ["*"]; admins always may. */
  readonly access: readonly string[];
  /** Non-secret tool settings rendered into this Agent's sandboxes only. */
  readonly settings: AgentSettings;
}

export class TemplateError extends Error {}

/** Read the seed file. Field validation is the store's job (`AgentStore.open`). */
export async function loadSeed(
  defaults: { model: string; effort: Effort },
  specPath = process.env.TEMPLATES_SPEC ?? nodePath.join(SKELETON, "demo/templates.json"),
): Promise<Array<{ id: string } & AgentInput>> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(await fs.readFile(specPath, "utf8"));
  } catch (e) {
    throw new TemplateError(`cannot read the seed Agents at ${specPath}: ${String(e)}`);
  }
  const list = (parsed as { templates?: unknown }).templates;
  if (!Array.isArray(list) || list.length === 0) throw new TemplateError(`${specPath}: "templates" must be a non-empty array`);
  const seen = new Set<string>();
  return list.map((entry, i) => {
    const o = (entry ?? {}) as Record<string, unknown>;
    const id = o.id;
    if (typeof id !== "string" || !TEMPLATE_ID_RE.test(id) || seen.has(id)) {
      throw new TemplateError(`${specPath} templates[${i}]: "id" must be unique and match ${TEMPLATE_ID_RE}`);
    }
    seen.add(id);
    return {
      id,
      label: typeof o.label === "string" ? o.label : id,
      prompt: typeof o.prompt === "string" ? o.prompt : undefined,
      model: typeof o.model === "string" ? o.model : defaults.model,
      effort: (typeof o.effort === "string" ? o.effort : defaults.effort) as Effort,
      kit: typeof o.kit === "string" ? o.kit : "",
      egress: Array.isArray(o.egress) ? (o.egress as string[]) : [],
      endpoints: Array.isArray(o.endpoints) ? (o.endpoints as string[]) : [],
      mcp: Array.isArray(o.mcp) ? (o.mcp as McpServerConfig[]) : [],
      access: Array.isArray(o.access) ? (o.access as string[]) : ["*"],
      settings: (o.settings as AgentSettings | undefined) ?? EMPTY_SETTINGS,
    };
  });
}
