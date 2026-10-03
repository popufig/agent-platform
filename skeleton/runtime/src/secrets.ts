/**
 * Per-Agent secrets, kept apart from the versioned Agent configuration.
 *
 *   <stateDir>/secrets.json   0600, rewritten atomically; no API ever returns a value
 *
 * A secret is projected into this Agent's sandboxes -- and no other Agent's -- as an
 * environment variable (decision #84). It is readable by the Agent's code and therefore by
 * its model (core-principles §4), so values are redacted from tool output before the model
 * or the transcript sees them. That is hygiene, not a boundary: anyone allowed to use the
 * Agent can make it reveal the value. Credentials that must never enter a sandbox need
 * host-side injection by the egress proxy instead (not built yet).
 */
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import { AgentError, validateEnvName } from "./agents.ts";

type Data = Record<string, Record<string, string>>;

/** Shorter values are not redacted: replacing every "abc" in tool output would destroy it. */
const MIN_REDACT = 6;

export class SecretStore {
  readonly #file: string;
  #data: Data;

  private constructor(file: string, data: Data) {
    this.#file = file;
    this.#data = data;
  }

  static async open(stateDir: string): Promise<SecretStore> {
    const file = nodePath.join(stateDir, "secrets.json");
    let data: Data = {};
    try {
      data = JSON.parse(await fs.readFile(file, "utf8")) as Data;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    }
    const ok = typeof data === "object" && data !== null && !Array.isArray(data) &&
      Object.values(data).every((m) => typeof m === "object" && m !== null && Object.values(m).every((v) => typeof v === "string"));
    if (!ok) throw new Error(`${file} is malformed; refusing to guess which secrets exist`);
    return new SecretStore(file, data);
  }

  /** Names only. */
  names(agentId: string): string[] {
    return Object.keys(this.#data[agentId] ?? {}).sort();
  }

  async set(agentId: string, name: string, value: unknown): Promise<void> {
    validateEnvName(name);
    if (typeof value !== "string" || value.length < MIN_REDACT || value.length > 8192 || /[\0\r\n]/.test(value) || value.trim() !== value) {
      throw new AgentError(`a secret value must be a single line of ${MIN_REDACT}–8192 characters without surrounding spaces`);
    }
    await this.#persist({ ...this.#data, [agentId]: { ...(this.#data[agentId] ?? {}), [name]: value } });
  }

  async remove(agentId: string, name: string): Promise<void> {
    if (this.#data[agentId]?.[name] === undefined) throw new AgentError(`no secret ${name}`);
    const { [name]: _, ...rest } = this.#data[agentId]!;
    await this.#persist({ ...this.#data, [agentId]: rest });
  }

  async removeAgent(agentId: string): Promise<void> {
    if (!this.#data[agentId]) return;
    const { [agentId]: _, ...rest } = this.#data;
    await this.#persist(rest);
  }

  /** Variables projected into this Agent's sandboxes. */
  projected(agentId: string): Record<string, string> {
    return { ...(this.#data[agentId] ?? {}) };
  }

  /** Replace every secret value of this Agent in `text` by [secret:NAME]. */
  redact(agentId: string, text: string): string {
    let out = text;
    for (const [name, value] of Object.entries(this.#data[agentId] ?? {})) {
      if (out.includes(value)) out = out.split(value).join(`[secret:${name}]`);
    }
    return out;
  }

  async #persist(next: Data): Promise<void> {
    const tmp = `${this.#file}.${process.pid}.tmp`;
    await fs.writeFile(tmp, `${JSON.stringify(next, null, 2)}\n`, { mode: 0o600 });
    await fs.rename(tmp, this.#file);
    this.#data = next;
  }
}
