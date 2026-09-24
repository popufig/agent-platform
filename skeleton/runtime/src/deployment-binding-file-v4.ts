import { constants as fsConstants } from "node:fs";
import * as fs from "node:fs/promises";
import * as path from "node:path";
import { isCanonicalBindingV4, parseCanonicalBindingV4Envelope, type CanonicalBindingV4 } from "./deployment-binding-v4.ts";

export type FilePublicationResultV4 = Readonly<{ readonly outcome: "INSTALLED" | "ALREADY_PRESENT"; readonly path: string }>;
export type FilePublicationErrorCodeV4 = "INSECURE_PATH" | "FILE_CONFLICT" | "FILE_UNAVAILABLE";

export class FilePublicationErrorV4 extends Error {
  constructor(readonly code: FilePublicationErrorCodeV4, message: string, options: { readonly cause?: unknown } = {}) { super(message, options); this.name = "FilePublicationErrorV4"; }
}

function fail(code: FilePublicationErrorCodeV4, message: string, cause?: unknown): FilePublicationErrorV4 { return new FilePublicationErrorV4(code, message, { cause }); }

async function syncDirectory(directory: string): Promise<void> {
  const handle = await fs.open(directory, fsConstants.O_RDONLY | (fsConstants.O_DIRECTORY ?? 0));
  try { await handle.sync(); } finally { await handle.close(); }
}

async function exactRegularFile(filePath: string): Promise<Buffer | null> {
  let handle: fs.FileHandle;
  try { handle = await fs.open(filePath, fsConstants.O_RDONLY | fsConstants.O_NOFOLLOW); } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
  try {
    const stat = await handle.stat();
    if (!stat.isFile() || stat.nlink !== 1 || (stat.mode & 0o777) !== 0o600) throw fail("FILE_CONFLICT", "binding file type, link count or mode is not exact");
    if (stat.size < 1 || stat.size > 12 * 1024 * 1024) throw fail("FILE_CONFLICT", "binding file exceeds the retained envelope bound");
    return await handle.readFile();
  } finally { await handle.close(); }
}

export interface ALocalFilePublicationPortV1 {
  readonly installExact: (binding: CanonicalBindingV4) => Promise<FilePublicationResultV4>;
  readonly readAndVerifyExact: (binding: CanonicalBindingV4) => Promise<void>;
}

export function createALocalFilePublicationPort(root: string): ALocalFilePublicationPortV1 {
  if (typeof root !== "string" || !path.isAbsolute(root) || root.includes("\0")) throw fail("INSECURE_PATH", "file root must be an absolute NUL-free path");
  const bindings = path.join(root, "bindings");
  const finalPath = (binding: CanonicalBindingV4): string => {
    const candidate = path.join(bindings, `${binding.bindingId}.v4.json`);
    if (path.dirname(candidate) !== bindings) throw fail("INSECURE_PATH", "binding path escaped the owner directory");
    return candidate;
  };
  const installExact = async (binding: CanonicalBindingV4): Promise<FilePublicationResultV4> => {
    try {
      if (!isCanonicalBindingV4(binding)) throw fail("FILE_CONFLICT", "binding must be minted by the v4 owner");
      const rootStat = await fs.lstat(root).catch((error: unknown) => {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
        throw error;
      });
      if (rootStat !== null && (!rootStat.isDirectory() || rootStat.isSymbolicLink())) throw fail("INSECURE_PATH", "file root must be a real directory");
      await fs.mkdir(bindings, { recursive: true, mode: 0o700 });
      const bindingsStat = await fs.lstat(bindings);
      if (!bindingsStat.isDirectory() || bindingsStat.isSymbolicLink()) throw fail("INSECURE_PATH", "bindings directory must be a real directory");
      await fs.chmod(bindings, 0o700);
      const target = finalPath(binding);
      const existing = await exactRegularFile(target);
      if (existing !== null) {
        if (!existing.equals(binding.envelopeBytes)) throw fail("FILE_CONFLICT", "existing binding file bytes differ");
        parseCanonicalBindingV4Envelope(existing);
        return Object.freeze({ outcome: "ALREADY_PRESENT" as const, path: target });
      }
      const temp = path.join(bindings, `.${binding.bindingId}.${process.pid}.${cryptoRandomSuffix()}.tmp`);
      const handle = await fs.open(temp, fsConstants.O_WRONLY | fsConstants.O_CREAT | fsConstants.O_EXCL | fsConstants.O_NOFOLLOW, 0o600);
      try { await handle.writeFile(binding.envelopeBytes); await handle.sync(); } finally { await handle.close(); }
      try {
        await fs.link(temp, target);
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
        const raced = await exactRegularFile(target);
        if (raced === null || !raced.equals(binding.envelopeBytes)) throw fail("FILE_CONFLICT", "no-replace install race produced conflicting bytes");
      } finally { await fs.rm(temp, { force: true }); }
      await fs.chmod(target, 0o600);
      await syncDirectory(bindings);
      return Object.freeze({ outcome: "INSTALLED" as const, path: target });
    } catch (error) {
      if (error instanceof FilePublicationErrorV4) throw error;
      throw fail("FILE_UNAVAILABLE", "binding file publication failed closed", error);
    }
  };
  const readAndVerifyExact = async (binding: CanonicalBindingV4): Promise<void> => {
    try {
      if (!isCanonicalBindingV4(binding)) throw fail("FILE_CONFLICT", "binding must be minted by the v4 owner");
      const bytes = await exactRegularFile(finalPath(binding));
      if (bytes === null) throw fail("FILE_UNAVAILABLE", "binding file is missing");
      const parsed = parseCanonicalBindingV4Envelope(bytes);
      if (!parsed.envelopeBytes.equals(binding.envelopeBytes)) throw fail("FILE_CONFLICT", "binding file bytes differ");
    } catch (error) {
      if (error instanceof FilePublicationErrorV4) throw error;
      throw fail("FILE_UNAVAILABLE", "binding file verification failed closed", error);
    }
  };
  return Object.freeze({ installExact, readAndVerifyExact });
}

function cryptoRandomSuffix(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
