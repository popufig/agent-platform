import * as crypto from "node:crypto";
import * as fsConstants from "node:fs";
import * as fsSync from "node:fs";
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import { workspaceBundleDigest } from "./workspace-bundle.ts";

const PUT_TEMPORARY_NAME = /^\.put-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export interface StoredWorkspaceBundle {
  readonly objectKey: string;
  readonly digest: string;
  readonly byteSize: number;
  readonly bytes: Buffer;
}

const stagedWorkspaceBundleBrand = Symbol("StagedWorkspaceBundle");
export interface StagedWorkspaceBundle {
  readonly [stagedWorkspaceBundleBrand]: true;
  readonly objectKey: string;
  readonly digest: string;
  readonly byteSize: number;
  readonly temporaryPath: string;
}

export class WorkspaceBundleStoreError extends Error {
  constructor(
    readonly code:
      | "INSECURE_STORE"
      | "INVALID_LIMITS"
      | "INVALID_OBJECT_KEY"
      | "IMMUTABLE_CONFLICT"
      | "CORRUPT_OBJECT"
      | "OBJECT_NOT_FOUND"
      | "OBJECT_TOO_LARGE",
    message: string,
  ) {
    super(message);
    this.name = "WorkspaceBundleStoreError";
  }
}

function objectKeyParts(objectKey: string): readonly string[] {
  if (typeof objectKey !== "string" || objectKey.includes("\0") || objectKey.startsWith("/")) {
    throw new WorkspaceBundleStoreError("INVALID_OBJECT_KEY", "Workspace object key must be relative");
  }
  const parts = objectKey.split("/");
  if (
    parts.length !== 9 ||
    parts[0] !== "org" ||
    parts[2] !== "agent" ||
    parts[4] !== "session" ||
    parts[6] !== "manifest-generation" ||
    !/^[A-Za-z0-9_-]{1,128}$/.test(parts[1] ?? "") ||
    !/^[A-Za-z0-9_-]{1,128}$/.test(parts[3] ?? "") ||
    !/^[A-Za-z0-9_-]{1,128}$/.test(parts[5] ?? "") ||
    !/^[1-9][0-9]{0,15}$/.test(parts[7] ?? "") ||
    BigInt(parts[7] ?? "0") > BigInt(Number.MAX_SAFE_INTEGER) ||
    !/^[a-f0-9]{64}$/.test(parts[8] ?? "")
  ) {
    throw new WorkspaceBundleStoreError("INVALID_OBJECT_KEY", "Workspace object key does not match the Alpha contract");
  }
  return parts;
}

async function assertSecureDirectory(path: string): Promise<void> {
  const stat = await fs.lstat(path);
  if (!stat.isDirectory() || stat.isSymbolicLink()) {
    throw new WorkspaceBundleStoreError("INSECURE_STORE", `${path}: store directory must be real`);
  }
  if (typeof process.getuid === "function" && stat.uid !== process.getuid()) {
    throw new WorkspaceBundleStoreError("INSECURE_STORE", `${path}: store directory must be owned by the current uid`);
  }
  if ((stat.mode & 0o777) !== 0o700) {
    throw new WorkspaceBundleStoreError("INSECURE_STORE", `${path}: store directory must be owner-only mode 0700`);
  }
}

async function syncDirectory(path: string): Promise<void> {
  const handle = await fs.open(
    path,
    fsConstants.constants.O_RDONLY | fsConstants.constants.O_DIRECTORY | fsConstants.constants.O_NOFOLLOW,
  );
  try {
    await handle.sync();
  } finally {
    await handle.close();
  }
}

function assertSecureDirectorySync(path: string): void {
  const stat = fsSync.lstatSync(path);
  if (!stat.isDirectory() || stat.isSymbolicLink()) {
    throw new WorkspaceBundleStoreError("INSECURE_STORE", `${path}: store directory must be real`);
  }
  if (typeof process.getuid === "function" && stat.uid !== process.getuid()) {
    throw new WorkspaceBundleStoreError("INSECURE_STORE", `${path}: store directory must be owned by the current uid`);
  }
  if ((stat.mode & 0o777) !== 0o700) {
    throw new WorkspaceBundleStoreError("INSECURE_STORE", `${path}: store directory must be owner-only mode 0700`);
  }
}

function syncDirectorySync(path: string): void {
  const descriptor = fsSync.openSync(
    path,
    fsSync.constants.O_RDONLY | fsSync.constants.O_DIRECTORY | fsSync.constants.O_NOFOLLOW,
  );
  try {
    fsSync.fsyncSync(descriptor);
  } finally {
    fsSync.closeSync(descriptor);
  }
}

export class LocalWorkspaceBundleStore {
  readonly #root: string;
  readonly #maxObjectBytes: number;

  private constructor(root: string, maxObjectBytes: number) {
    this.#root = root;
    this.#maxObjectBytes = maxObjectBytes;
  }

  static async open(root: string, maxObjectBytes: number): Promise<LocalWorkspaceBundleStore> {
    if (!Number.isSafeInteger(maxObjectBytes) || maxObjectBytes < 1) {
      throw new WorkspaceBundleStoreError("INVALID_LIMITS", "maxObjectBytes must be a positive safe integer");
    }
    if (
      !nodePath.isAbsolute(root) ||
      root === nodePath.parse(root).root ||
      nodePath.resolve(root) !== root
    ) {
      throw new WorkspaceBundleStoreError(
        "INSECURE_STORE",
        "Workspace store root must be a canonical, non-root absolute path",
      );
    }
    const parent = nodePath.dirname(root);
    await assertSecureDirectory(parent);
    let created = false;
    try {
      await fs.mkdir(root, { mode: 0o700 });
      created = true;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
    }
    await assertSecureDirectory(root);
    if (created) await syncDirectory(parent);
    return new LocalWorkspaceBundleStore(root, maxObjectBytes);
  }

  get root(): string {
    return this.#root;
  }

  get maxObjectBytes(): number {
    return this.#maxObjectBytes;
  }

  #path(objectKey: string): string {
    const parts = objectKeyParts(objectKey);
    return nodePath.join(this.#root, ...parts);
  }

  async #objectParent(objectKey: string, create: boolean): Promise<string | null> {
    const parts = objectKeyParts(objectKey);
    await assertSecureDirectory(this.#root);
    let current = this.#root;
    for (const part of parts.slice(0, -1)) {
      const next = nodePath.join(current, part);
      let created = false;
      try {
        if (create) {
          await fs.mkdir(next, { mode: 0o700 });
          created = true;
        }
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
      }
      try {
        await assertSecureDirectory(next);
      } catch (error) {
        if (!create && (error as NodeJS.ErrnoException).code === "ENOENT") return null;
        throw error;
      }
      if (created) await syncDirectory(current);
      current = next;
    }
    return current;
  }

  #assertBoundedByteSize(byteSize: number): void {
    if (!Number.isSafeInteger(byteSize) || byteSize < 0) {
      throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", "Workspace object byte size is invalid");
    }
    if (byteSize > this.#maxObjectBytes) {
      throw new WorkspaceBundleStoreError(
        "OBJECT_TOO_LARGE",
        `Workspace object exceeds maxObjectBytes (${this.#maxObjectBytes})`,
      );
    }
  }

  async #removePutTemporaries(parent: string): Promise<void> {
    // One manifest-generation directory owns one candidate object. A crash may leave its private
    // staging inode before or after the no-replace hard link; terminal delete/absence reconciliation
    // removes those names. Verified reads deliberately do not, so they cannot race an active PUT.
    let removed = false;
    const encodedNames = await fs.readdir(parent, { encoding: "buffer" });
    for (const encodedName of encodedNames) {
      const name = encodedName.toString("ascii");
      if (!encodedName.equals(Buffer.from(name, "ascii")) || !PUT_TEMPORARY_NAME.test(name)) continue;
      const temporary = nodePath.join(parent, name);
      const stat = await fs.lstat(temporary);
      if (
        !stat.isFile() || stat.isSymbolicLink() ||
        (typeof process.getuid === "function" && stat.uid !== process.getuid()) ||
        ((stat.mode & 0o777) !== 0o600 && (stat.mode & 0o777) !== 0o400)
      ) {
        throw new WorkspaceBundleStoreError(
          "INSECURE_STORE",
          `${temporary}: refusing to remove an invalid PUT temporary`,
        );
      }
      await fs.unlink(temporary);
      removed = true;
    }
    if (removed) await syncDirectory(parent);
  }

  async stageImmutable(
    objectKey: string,
    expectedDigest: string,
    input: Uint8Array,
  ): Promise<StagedWorkspaceBundle> {
    const parts = objectKeyParts(objectKey);
    if (!/^[a-f0-9]{64}$/.test(expectedDigest)) {
      throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", "expected digest must be lowercase SHA-256");
    }
    this.#assertBoundedByteSize(input.byteLength);
    const bytes = Buffer.from(input);
    if (workspaceBundleDigest(bytes) !== expectedDigest) {
      throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", "bytes do not match the expected Workspace digest");
    }
    if (parts[8] !== expectedDigest) {
      throw new WorkspaceBundleStoreError("INVALID_OBJECT_KEY", "object key digest does not match the bytes");
    }
    const parent = await this.#objectParent(objectKey, true);
    if (parent === null) throw new WorkspaceBundleStoreError("INSECURE_STORE", "object parent is missing");
    const temporaryPath = nodePath.join(parent, `.put-${crypto.randomUUID()}`);
    let handle: fs.FileHandle | undefined;
    let staged = false;
    try {
      handle = await fs.open(
        temporaryPath,
        fsConstants.constants.O_CREAT | fsConstants.constants.O_EXCL | fsConstants.constants.O_WRONLY |
          fsConstants.constants.O_NOFOLLOW,
        0o600,
      );
      await handle.writeFile(bytes);
      await handle.sync();
      await handle.chmod(0o400);
      await handle.sync();
      await handle.close();
      handle = undefined;
      await syncDirectory(parent);
      staged = true;
      return Object.freeze({
        [stagedWorkspaceBundleBrand]: true as const,
        objectKey,
        digest: expectedDigest,
        byteSize: bytes.byteLength,
        temporaryPath,
      });
    } finally {
      await handle?.close();
      if (!staged) {
        await fs.unlink(temporaryPath).catch((error: NodeJS.ErrnoException) => {
          if (error.code !== "ENOENT") throw error;
        });
      }
    }
  }

  /** Synchronous by design so authority can invoke it inside BEGIN IMMEDIATE. */
  commitStagedImmutable(staged: StagedWorkspaceBundle): { readonly digest: string; readonly byteSize: number } {
    if (!staged || staged[stagedWorkspaceBundleBrand] !== true) {
      throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", "invalid staged Workspace object capability");
    }
    const parts = objectKeyParts(staged.objectKey);
    if (parts[8] !== staged.digest || !/^[a-f0-9]{64}$/.test(staged.digest)) {
      throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", "staged Workspace identity is invalid");
    }
    this.#assertBoundedByteSize(staged.byteSize);
    assertSecureDirectorySync(this.#root);
    let parent = this.#root;
    for (const part of parts.slice(0, -1)) {
      parent = nodePath.join(parent, part);
      assertSecureDirectorySync(parent);
    }
    if (
      nodePath.dirname(staged.temporaryPath) !== parent ||
      !PUT_TEMPORARY_NAME.test(nodePath.basename(staged.temporaryPath))
    ) {
      throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", "staged Workspace path is outside its generation parent");
    }
    const temporary = fsSync.lstatSync(staged.temporaryPath);
    if (
      !temporary.isFile() || temporary.isSymbolicLink() || temporary.size !== staged.byteSize ||
      (temporary.mode & 0o777) !== 0o400 || temporary.nlink !== 1 ||
      (typeof process.getuid === "function" && temporary.uid !== process.getuid())
    ) {
      throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", "staged Workspace file metadata is invalid");
    }
    const stagedDescriptor = fsSync.openSync(
      staged.temporaryPath,
      fsSync.constants.O_RDONLY | fsSync.constants.O_NOFOLLOW,
    );
    let bytes: Buffer;
    try {
      bytes = fsSync.readFileSync(stagedDescriptor);
    } finally {
      fsSync.closeSync(stagedDescriptor);
    }
    if (bytes.byteLength !== staged.byteSize || workspaceBundleDigest(bytes) !== staged.digest) {
      throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", "staged Workspace bytes changed before commit");
    }
    const destination = this.#path(staged.objectKey);
    let committed = false;
    try {
      try {
        fsSync.linkSync(staged.temporaryPath, destination);
        syncDirectorySync(parent);
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
        const existingDescriptor = fsSync.openSync(
          destination,
          fsSync.constants.O_RDONLY | fsSync.constants.O_NOFOLLOW,
        );
        let existing: Buffer;
        try {
          const stat = fsSync.fstatSync(existingDescriptor);
          if (
            !stat.isFile() || stat.size !== staged.byteSize || (stat.mode & 0o777) !== 0o400 ||
            stat.nlink !== 1 || (typeof process.getuid === "function" && stat.uid !== process.getuid())
          ) {
            throw new WorkspaceBundleStoreError("IMMUTABLE_CONFLICT", "existing Workspace object metadata conflicts");
          }
          existing = fsSync.readFileSync(existingDescriptor);
        } finally {
          fsSync.closeSync(existingDescriptor);
        }
        if (!existing.equals(bytes) || workspaceBundleDigest(existing) !== staged.digest) {
          throw new WorkspaceBundleStoreError("IMMUTABLE_CONFLICT", "immutable Workspace key contains other bytes");
        }
      }
      committed = true;
    } finally {
      if (committed) {
        fsSync.unlinkSync(staged.temporaryPath);
        syncDirectorySync(parent);
      }
    }
    const finalStat = fsSync.lstatSync(destination);
    if (!finalStat.isFile() || finalStat.nlink !== 1 || finalStat.size !== staged.byteSize) {
      throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", "committed Workspace object metadata is invalid");
    }
    return { digest: staged.digest, byteSize: staged.byteSize };
  }

  async discardStagedImmutable(staged: StagedWorkspaceBundle): Promise<void> {
    if (!staged || staged[stagedWorkspaceBundleBrand] !== true) {
      throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", "invalid staged Workspace object capability");
    }
    const parts = objectKeyParts(staged.objectKey);
    let parent = this.#root;
    for (const part of parts.slice(0, -1)) parent = nodePath.join(parent, part);
    if (nodePath.dirname(staged.temporaryPath) !== parent || !PUT_TEMPORARY_NAME.test(nodePath.basename(staged.temporaryPath))) {
      throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", "staged Workspace path is invalid");
    }
    try {
      const stat = await fs.lstat(staged.temporaryPath);
      if (!stat.isFile() || stat.isSymbolicLink() || (typeof process.getuid === "function" && stat.uid !== process.getuid())) {
        throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", "refusing to discard invalid Workspace staging file");
      }
      await fs.unlink(staged.temporaryPath);
      await syncDirectory(parent);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }

  async putImmutable(
    objectKey: string,
    expectedDigest: string,
    input: Uint8Array,
  ): Promise<{ readonly digest: string; readonly byteSize: number }> {
    const parts = objectKeyParts(objectKey);
    if (!/^[a-f0-9]{64}$/.test(expectedDigest)) {
      throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", "expected digest must be lowercase SHA-256");
    }
    this.#assertBoundedByteSize(input.byteLength);
    const bytes = Buffer.from(input);
    const actualDigest = workspaceBundleDigest(bytes);
    if (actualDigest !== expectedDigest) {
      throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", "bytes do not match the expected Workspace digest");
    }
    if (parts[8] !== expectedDigest) {
      throw new WorkspaceBundleStoreError("INVALID_OBJECT_KEY", "object key digest does not match the bytes");
    }
    const parent = await this.#objectParent(objectKey, true);
    if (parent === null) throw new WorkspaceBundleStoreError("INSECURE_STORE", "object parent is missing");
    const destination = this.#path(objectKey);
    const temporary = nodePath.join(parent, `.put-${crypto.randomUUID()}`);
    let handle: fs.FileHandle | undefined;
    let temporaryExists = false;
    try {
      handle = await fs.open(
        temporary,
        fsConstants.constants.O_CREAT | fsConstants.constants.O_EXCL | fsConstants.constants.O_WRONLY |
          fsConstants.constants.O_NOFOLLOW,
        0o600,
      );
      temporaryExists = true;
      await handle.writeFile(bytes);
      await handle.sync();
      await handle.chmod(0o400);
      await handle.sync();
      await handle.close();
      handle = undefined;
      try {
        await fs.link(temporary, destination);
        await syncDirectory(parent);
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
        const existing = await this.getVerified(objectKey, expectedDigest, bytes.byteLength);
        if (!existing.bytes.equals(bytes)) {
          throw new WorkspaceBundleStoreError(
            "IMMUTABLE_CONFLICT",
            `${objectKey}: immutable key already contains different bytes`,
          );
        }
      }
    } finally {
      await handle?.close();
      if (temporaryExists) {
        let removed = false;
        try {
          await fs.unlink(temporary);
          removed = true;
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
        }
        if (removed) await syncDirectory(parent);
      }
    }
    const verified = await this.getVerified(objectKey, expectedDigest, bytes.byteLength);
    if (!verified.bytes.equals(bytes)) {
      throw new WorkspaceBundleStoreError(
        "IMMUTABLE_CONFLICT",
        `${objectKey}: immutable key already contains different bytes`,
      );
    }
    return { digest: expectedDigest, byteSize: bytes.byteLength };
  }

  async getVerified(
    objectKey: string,
    expectedDigest: string,
    expectedByteSize: number,
  ): Promise<StoredWorkspaceBundle> {
    if (
      !/^[a-f0-9]{64}$/.test(expectedDigest) ||
      !Number.isSafeInteger(expectedByteSize) ||
      expectedByteSize < 0
    ) {
      throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", "invalid expected Workspace object metadata");
    }
    this.#assertBoundedByteSize(expectedByteSize);
    const parts = objectKeyParts(objectKey);
    if (parts[8] !== expectedDigest) {
      throw new WorkspaceBundleStoreError("INVALID_OBJECT_KEY", "object key digest does not match metadata");
    }
    const parent = await this.#objectParent(objectKey, false);
    if (parent === null) {
      throw new WorkspaceBundleStoreError("OBJECT_NOT_FOUND", `${objectKey}: object is missing`);
    }
    const path = this.#path(objectKey);
    let handle: fs.FileHandle | undefined;
    try {
      handle = await fs.open(path, fsConstants.constants.O_RDONLY | fsConstants.constants.O_NOFOLLOW);
      const before = await handle.stat();
      if (!before.isFile() || before.isSymbolicLink()) {
        throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", `${objectKey}: object is not a regular file`);
      }
      if (typeof process.getuid === "function" && before.uid !== process.getuid()) {
        throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", `${objectKey}: object has the wrong owner`);
      }
      if ((before.mode & 0o777) !== 0o400) {
        throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", `${objectKey}: object mode is not owner-read-only`);
      }
      if (before.size !== expectedByteSize) {
        throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", `${objectKey}: object length does not match metadata`);
      }
      const bytes = await handle.readFile();
      const after = await handle.stat();
      if (
        bytes.byteLength !== expectedByteSize ||
        before.dev !== after.dev || before.ino !== after.ino || before.size !== after.size ||
        before.mode !== after.mode || before.uid !== after.uid || before.gid !== after.gid ||
        before.mtimeMs !== after.mtimeMs
      ) {
        throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", `${objectKey}: object changed while it was read`);
      }
      const actualDigest = workspaceBundleDigest(bytes);
      if (actualDigest !== expectedDigest) {
        throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", `${objectKey}: object digest does not match metadata`);
      }
      await assertSecureDirectory(parent);
      const pathAfter = await fs.lstat(path);
      if (
        !pathAfter.isFile() || pathAfter.isSymbolicLink() ||
        pathAfter.dev !== before.dev || pathAfter.ino !== before.ino ||
        pathAfter.size !== before.size || pathAfter.mode !== before.mode ||
        pathAfter.uid !== before.uid || pathAfter.gid !== before.gid ||
        pathAfter.mtimeMs !== before.mtimeMs
      ) {
        throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", `${objectKey}: object path changed while it was read`);
      }
      return Object.freeze({ objectKey, digest: actualDigest, byteSize: bytes.byteLength, bytes });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        throw new WorkspaceBundleStoreError("OBJECT_NOT_FOUND", `${objectKey}: object is missing`);
      }
      if ((error as NodeJS.ErrnoException).code === "ELOOP") {
        throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", `${objectKey}: object path is a symbolic link`);
      }
      throw error;
    } finally {
      await handle?.close();
    }
  }

  async delete(objectKey: string): Promise<void> {
    const path = this.#path(objectKey);
    const parent = await this.#objectParent(objectKey, false);
    if (parent === null) return;
    await this.#removePutTemporaries(parent);
    try {
      const stat = await fs.lstat(path);
      if (!stat.isFile() || stat.isSymbolicLink()) {
        throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", `${objectKey}: refusing to delete a non-file object`);
      }
      if (typeof process.getuid === "function" && stat.uid !== process.getuid()) {
        throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", `${objectKey}: refusing to delete a foreign object`);
      }
      if ((stat.mode & 0o777) !== 0o400 || stat.nlink !== 1) {
        throw new WorkspaceBundleStoreError("CORRUPT_OBJECT", `${objectKey}: refusing to delete a mutable or linked object`);
      }
      await fs.unlink(path);
      await syncDirectory(parent);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }

  async assertAbsent(objectKey: string): Promise<void> {
    const path = this.#path(objectKey);
    const parent = await this.#objectParent(objectKey, false);
    if (parent === null) return;
    await this.#removePutTemporaries(parent);
    try {
      await fs.lstat(path);
      throw new WorkspaceBundleStoreError("IMMUTABLE_CONFLICT", `${objectKey}: object still exists`);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
      throw error;
    }
  }

  confirmAbsentSync(objectKey: string): boolean {
    const parts = objectKeyParts(objectKey);
    assertSecureDirectorySync(this.#root);
    let parent = this.#root;
    for (const part of parts.slice(0, -1)) {
      parent = nodePath.join(parent, part);
      try {
        assertSecureDirectorySync(parent);
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return true;
        throw error;
      }
    }
    const destination = this.#path(objectKey);
    try {
      fsSync.lstatSync(destination);
      return false;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return true;
      throw error;
    }
  }
}
