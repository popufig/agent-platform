/**
 * Per-Agent reference files: datasets, glossaries, report templates an admin puts on an
 * Agent so that every one of its Sessions can read them at /agent/data (decision #88).
 *
 *   <stateDir>/agent-data/<agentId>/<name>   0644 in 0755 dirs (the tenant uid reads them)
 *
 * Control-plane content (core-principles §1): written only by admins through the platform,
 * delivered read-only, fixed per sandbox start. Flat: one directory per Agent, no subpaths.
 */
import * as crypto from "node:crypto";
import { createWriteStream } from "node:fs";
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import type { Readable } from "node:stream";
import { AgentError } from "./agents.ts";

export interface DataFile {
  readonly name: string;
  readonly size: number;
  readonly mtimeMs: number;
}

/** A visible, single-component file name; any script, not only ASCII. */
export function validDataName(name: string): boolean {
  return (
    name.length > 0 && Buffer.byteLength(name) <= 200 && !name.startsWith(".") &&
    !/[/\\\0]/.test(name) && !/[\u0000-\u001f\u007f]/.test(name)
  );
}

export class AgentDataStore {
  readonly root: string;
  readonly fileMax: number;
  readonly agentMax: number;

  constructor(stateDir: string, opts: { fileMax?: number; agentMax?: number } = {}) {
    this.root = nodePath.join(stateDir, "agent-data");
    this.fileMax = opts.fileMax ?? 500 << 20;
    this.agentMax = opts.agentMax ?? 2 * 1024 ** 3;
  }

  dir(agentId: string): string {
    if (!/^[a-z0-9][a-z0-9-]{0,40}$/.test(agentId)) throw new AgentError(`invalid Agent id ${JSON.stringify(agentId)}`);
    return nodePath.join(this.root, agentId);
  }

  async list(agentId: string): Promise<DataFile[]> {
    const dir = this.dir(agentId);
    let names: string[];
    try {
      names = await fs.readdir(dir);
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw e;
    }
    const out: DataFile[] = [];
    for (const name of names.sort()) {
      if (!validDataName(name)) continue; // temp files of uploads in flight
      const st = await fs.stat(nodePath.join(dir, name)).catch(() => null);
      if (st?.isFile()) out.push({ name, size: st.size, mtimeMs: Math.floor(st.mtimeMs) });
    }
    return out;
  }

  /** Identity of the current content: changes whenever a file is added, replaced or removed. */
  async version(agentId: string): Promise<string | null> {
    const files = await this.list(agentId);
    if (files.length === 0) return null;
    return crypto.createHash("sha256").update(JSON.stringify(files)).digest("hex").slice(0, 16);
  }

  /** Stream `body` into `name`, replacing it atomically; refuses past the size limits. */
  async put(agentId: string, name: string, body: Readable): Promise<DataFile> {
    if (!validDataName(name)) throw new AgentError("file names must be one visible path component of at most 200 bytes");
    const dir = this.dir(agentId);
    await fs.mkdir(dir, { recursive: true, mode: 0o755 });
    const used = (await this.list(agentId)).filter((f) => f.name !== name).reduce((n, f) => n + f.size, 0);
    const limit = Math.min(this.fileMax, this.agentMax - used);
    if (limit <= 0) throw new AgentError(`this Agent's reference files already use the ${this.agentMax} byte limit`);
    const tmp = nodePath.join(dir, `.upload-${crypto.randomBytes(6).toString("hex")}`);
    let size = 0;
    let over = false;
    const out = createWriteStream(tmp, { mode: 0o644 });
    try {
      // Read the body to its end even past the limit: destroying an HTTP request mid-upload
      // resets the client's connection instead of letting it read the refusal.
      for await (const chunk of body as AsyncIterable<Buffer>) {
        size += chunk.length;
        if (size > limit) over = true;
        if (!over && !out.write(chunk)) await new Promise((r) => out.once("drain", r));
      }
      await new Promise<void>((resolve, reject) => out.end((e?: Error | null) => (e ? reject(e) : resolve())));
      if (over) throw new AgentError(`file larger than the ${limit} bytes left for this Agent`);
      await fs.chmod(tmp, 0o644);
      await fs.rename(tmp, nodePath.join(dir, name));
    } catch (e) {
      out.destroy();
      await fs.rm(tmp, { force: true });
      throw e;
    }
    const st = await fs.stat(nodePath.join(dir, name));
    return { name, size: st.size, mtimeMs: Math.floor(st.mtimeMs) };
  }

  async remove(agentId: string, name: string): Promise<void> {
    if (!validDataName(name)) throw new AgentError("invalid file name");
    try {
      await fs.unlink(nodePath.join(this.dir(agentId), name));
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") throw new AgentError(`no file ${name}`);
      throw e;
    }
  }

  async removeAgent(agentId: string): Promise<void> {
    await fs.rm(this.dir(agentId), { recursive: true, force: true });
  }
}
