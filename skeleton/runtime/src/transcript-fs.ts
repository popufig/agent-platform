/**
 * The ONLY filesystem a transcript may be written through: host files under the state
 * directory, never the sandbox.
 *
 * `ExecutionEnv extends FileSystem`, so handing the sandbox env to `JsonlSessionStorage`
 * would compile and would put the Transcript inside tenant-writable storage -- the exact
 * trap AGENTS.md names. `openTranscript` therefore takes this class, not the structural
 * `FileSystem` shape: its private field makes the parameter nominal, so a sandbox env is a
 * type error at the one call site that matters.
 *
 * It implements exactly the four methods `JsonlSessionStorage` uses, confines every path to
 * its root, and -- like every pi operation -- returns errors instead of throwing.
 */
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import {
  FileError,
  JsonlSessionStorage,
  Session,
  err,
  ok,
  type FileErrorCode,
  type JsonlSessionMetadata,
  type Result,
} from "@earendil-works/pi-agent-core";

function toFileError(e: unknown, path: string): FileError {
  const code = (e as NodeJS.ErrnoException).code;
  const map: Record<string, FileErrorCode> = {
    ENOENT: "not_found",
    EACCES: "permission_denied",
    EPERM: "permission_denied",
    ENOTDIR: "not_directory",
    EISDIR: "is_directory",
  };
  return new FileError(map[code ?? ""] ?? "unknown", e instanceof Error ? e.message : String(e), path);
}

export class HostTranscriptFs {
  readonly #root: string;

  constructor(root: string) {
    this.#root = nodePath.resolve(root);
  }

  #resolve(path: string): Result<string, FileError> {
    const abs = nodePath.resolve(this.#root, path);
    if (abs !== this.#root && !abs.startsWith(this.#root + nodePath.sep)) {
      return err(new FileError("permission_denied", "transcript path escapes the transcript root", path));
    }
    return ok(abs);
  }

  async readTextFile(path: string): Promise<Result<string, FileError>> {
    const p = this.#resolve(path);
    if (!p.ok) return p;
    try {
      return ok(await fs.readFile(p.value, "utf8"));
    } catch (e) {
      return err(toFileError(e, path));
    }
  }

  async readTextLines(path: string, options?: { maxLines?: number }): Promise<Result<string[], FileError>> {
    const r = await this.readTextFile(path);
    if (!r.ok) return r;
    const lines = r.value.split("\n");
    if (lines.at(-1) === "") lines.pop();
    return ok(options?.maxLines === undefined ? lines : lines.slice(0, options.maxLines));
  }

  async writeFile(path: string, content: string | Uint8Array): Promise<Result<void, FileError>> {
    const p = this.#resolve(path);
    if (!p.ok) return p;
    try {
      await fs.mkdir(nodePath.dirname(p.value), { recursive: true, mode: 0o700 });
      await fs.writeFile(p.value, content, { mode: 0o600 });
      return ok(undefined);
    } catch (e) {
      return err(toFileError(e, path));
    }
  }

  async appendFile(path: string, content: string | Uint8Array): Promise<Result<void, FileError>> {
    const p = this.#resolve(path);
    if (!p.ok) return p;
    try {
      await fs.mkdir(nodePath.dirname(p.value), { recursive: true, mode: 0o700 });
      await fs.appendFile(p.value, content, { mode: 0o600 });
      return ok(undefined);
    } catch (e) {
      return err(toFileError(e, path));
    }
  }
}

export interface TranscriptAttribution {
  readonly sessionId: string;
  readonly templateId: string;
  readonly actorId: string;
  readonly cwd: string;
}

/** Open the Session's transcript, creating it (with attribution) on first use. */
export async function openTranscript(
  hostFs: HostTranscriptFs,
  filePath: string,
  who: TranscriptAttribution,
): Promise<Session<JsonlSessionMetadata>> {
  const exists = await fs.stat(filePath).then(() => true, () => false);
  const storage = exists
    ? await JsonlSessionStorage.open(hostFs, filePath)
    : await JsonlSessionStorage.create(hostFs, filePath, {
        cwd: who.cwd,
        sessionId: who.sessionId,
        metadata: { agentId: who.templateId, sessionId: who.sessionId, actorId: who.actorId },
      });
  return new Session(storage);
}
