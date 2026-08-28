import * as crypto from "node:crypto";
import * as fsConstants from "node:fs";
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";

const FORMAT = "agent-platform/workspace-bundle/v1";
const UTF8_DECODER = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });

export interface WorkspaceBundleLimits {
  readonly maxFiles: number;
  readonly maxDirectories: number;
  readonly maxTotalFileBytes: number;
  readonly maxFileBytes: number;
  readonly maxBundleBytes: number;
  readonly maxPathBytes: number;
  readonly maxPathComponents: number;
}

export type WorkspaceBundleEntry =
  | {
      readonly path: string;
      readonly kind: "directory";
      readonly mode: number;
      readonly mtimeMs: number;
    }
  | {
      readonly path: string;
      readonly kind: "file";
      readonly mode: number;
      readonly mtimeMs: number;
      readonly content: string;
    }
  | {
      readonly path: string;
      readonly kind: "symlink";
      readonly mtimeMs: number;
      readonly target: string;
    };

export interface WorkspaceBundle {
  readonly format: typeof FORMAT;
  readonly entries: readonly WorkspaceBundleEntry[];
}

export interface BuiltWorkspaceBundle {
  readonly bytes: Buffer;
  readonly digest: string;
  readonly byteSize: number;
  readonly fileCount: number;
  readonly directoryCount: number;
  readonly totalFileBytes: number;
}

export interface WorkspaceHydrationOptions {
  /** Exact caller-accounted sibling. Omit for generic all-or-nothing hydration. */
  readonly stagingRoot?: string;
  /** Retain partial bytes for a lifecycle cleanup that already knows stagingRoot. */
  readonly preserveStagingOnFailure?: boolean;
}

export class WorkspaceBundleError extends Error {
  constructor(
    readonly code:
      | "INVALID_LIMITS"
      | "INSECURE_ROOT"
      | "UNSAFE_ENTRY"
      | "SOURCE_CHANGED"
      | "LIMIT_EXCEEDED"
      | "INVALID_BUNDLE"
      | "DESTINATION_EXISTS",
    message: string,
  ) {
    super(message);
    this.name = "WorkspaceBundleError";
  }
}

interface StableStat {
  readonly dev: number;
  readonly ino: number;
  readonly mode: number;
  readonly size: number;
  readonly mtimeMs: number;
  readonly ctimeMs: number;
}

const byteOrder = (a: string, b: string): number => Buffer.compare(Buffer.from(a), Buffer.from(b));

function isWellFormedUnicode(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const codeUnit = value.charCodeAt(index);
    if (codeUnit >= 0xd800 && codeUnit <= 0xdbff) {
      const next = value.charCodeAt(index + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) return false;
      index += 1;
    } else if (codeUnit >= 0xdc00 && codeUnit <= 0xdfff) {
      return false;
    }
  }
  return true;
}

function decodeCanonicalUtf8(bytes: Uint8Array, where: string): string {
  try {
    const value = UTF8_DECODER.decode(bytes);
    if (!isWellFormedUnicode(value) || !Buffer.from(value, "utf8").equals(Buffer.from(bytes))) {
      throw new Error("non-canonical UTF-8");
    }
    return value;
  } catch {
    throw new WorkspaceBundleError("INVALID_BUNDLE", `${where} is not canonical UTF-8`);
  }
}

function decodeSourceUtf8(bytes: Uint8Array, where: string): string {
  try {
    return decodeCanonicalUtf8(bytes, where);
  } catch {
    throw new WorkspaceBundleError("UNSAFE_ENTRY", `${where} is not canonical UTF-8`);
  }
}

function canonicalAbsolutePath(value: string, where: string): string {
  if (
    !nodePath.isAbsolute(value) ||
    value === nodePath.parse(value).root ||
    nodePath.resolve(value) !== value
  ) {
    throw new WorkspaceBundleError(
      "INSECURE_ROOT",
      `${where} must be a canonical, non-root absolute path`,
    );
  }
  return value;
}

function stableStat(stat: fsConstants.Stats): StableStat {
  return {
    dev: stat.dev,
    ino: stat.ino,
    mode: stat.mode,
    size: stat.size,
    mtimeMs: stat.mtimeMs,
    ctimeMs: stat.ctimeMs,
  };
}

function sameStat(a: StableStat, b: StableStat): boolean {
  return a.dev === b.dev && a.ino === b.ino && a.mode === b.mode && a.size === b.size &&
    a.mtimeMs === b.mtimeMs && a.ctimeMs === b.ctimeMs;
}

function integerLimit(value: number, name: string): number {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new WorkspaceBundleError("INVALID_LIMITS", `${name} must be a positive safe integer`);
  }
  return value;
}

function validateLimits(limits: WorkspaceBundleLimits): WorkspaceBundleLimits {
  if (limits === null || typeof limits !== "object" || Array.isArray(limits)) {
    throw new WorkspaceBundleError("INVALID_LIMITS", "Workspace bundle limits must be an object");
  }
  const keys = Object.keys(limits).sort();
  const expected = [
    "maxBundleBytes",
    "maxDirectories",
    "maxFileBytes",
    "maxFiles",
    "maxPathBytes",
    "maxPathComponents",
    "maxTotalFileBytes",
  ];
  if (keys.length !== expected.length || keys.some((key, index) => key !== expected[index])) {
    throw new WorkspaceBundleError("INVALID_LIMITS", "Workspace bundle limits must use the exact contract");
  }
  return Object.freeze({
    maxFiles: integerLimit(limits.maxFiles, "maxFiles"),
    maxDirectories: integerLimit(limits.maxDirectories, "maxDirectories"),
    maxTotalFileBytes: integerLimit(limits.maxTotalFileBytes, "maxTotalFileBytes"),
    maxFileBytes: integerLimit(limits.maxFileBytes, "maxFileBytes"),
    maxBundleBytes: integerLimit(limits.maxBundleBytes, "maxBundleBytes"),
    maxPathBytes: integerLimit(limits.maxPathBytes, "maxPathBytes"),
    maxPathComponents: integerLimit(limits.maxPathComponents, "maxPathComponents"),
  });
}

function exactKeys(value: Record<string, unknown>, expected: readonly string[], where: string): void {
  const actual = Object.keys(value).sort();
  const wanted = [...expected].sort();
  if (actual.length !== wanted.length || actual.some((key, index) => key !== wanted[index])) {
    throw new WorkspaceBundleError("INVALID_BUNDLE", `${where} must use exact keys ${wanted.join(", ")}`);
  }
}

function safeRelativePath(value: unknown, limits: WorkspaceBundleLimits, where: string): string {
  if (
    typeof value !== "string" ||
    !isWellFormedUnicode(value) ||
    value.length === 0 ||
    value.includes("\0") ||
    value.startsWith("/")
  ) {
    throw new WorkspaceBundleError("INVALID_BUNDLE", `${where} is not a non-empty relative path`);
  }
  const components = value.split("/");
  if (
    components.length > limits.maxPathComponents ||
    components.some((part) => part.length === 0 || part === "." || part === "..") ||
    nodePath.posix.normalize(value) !== value ||
    Buffer.byteLength(value) > limits.maxPathBytes
  ) {
    throw new WorkspaceBundleError("INVALID_BUNDLE", `${where} is outside the bounded relative-path contract`);
  }
  return value;
}

function safeMode(value: unknown, where: string): number {
  if (!Number.isSafeInteger(value) || (value as number) < 0 || (value as number) > 0o777) {
    throw new WorkspaceBundleError("INVALID_BUNDLE", `${where} must contain only rwx mode bits`);
  }
  return value as number;
}

function safeMtime(value: unknown, where: string): number {
  if (!Number.isSafeInteger(value)) {
    throw new WorkspaceBundleError("INVALID_BUNDLE", `${where} must be an integer millisecond timestamp`);
  }
  return value as number;
}

function encode(bundle: WorkspaceBundle): Buffer {
  return Buffer.from(JSON.stringify(bundle));
}

function digest(bytes: Uint8Array): string {
  return crypto.createHash("sha256").update(bytes).digest("hex");
}

async function stableRegularFile(path: string, expected: StableStat, maxBytes: number): Promise<Buffer> {
  if (expected.size > maxBytes) {
    throw new WorkspaceBundleError("LIMIT_EXCEEDED", `${path}: file exceeds maxFileBytes`);
  }
  let handle: fs.FileHandle | undefined;
  try {
    handle = await fs.open(path, fsConstants.constants.O_RDONLY | fsConstants.constants.O_NOFOLLOW);
    const before = await handle.stat();
    if (!before.isFile() || !sameStat(stableStat(before), expected)) {
      throw new WorkspaceBundleError("SOURCE_CHANGED", `${path}: file changed before capture`);
    }
    const bytes = await handle.readFile();
    const after = await handle.stat();
    if (bytes.byteLength !== expected.size || !sameStat(stableStat(after), expected)) {
      throw new WorkspaceBundleError("SOURCE_CHANGED", `${path}: file changed during capture`);
    }
    return bytes;
  } finally {
    await handle?.close();
  }
}

async function readDirectoryNames(path: string): Promise<string[]> {
  const encodedNames = await fs.readdir(path, { encoding: "buffer" });
  return encodedNames
    .map((name) => decodeSourceUtf8(name, `${path}: directory entry name`))
    .sort(byteOrder);
}

function sourcePath(relativePath: string, limits: WorkspaceBundleLimits): string {
  try {
    return safeRelativePath(relativePath, limits, "Workspace source path");
  } catch (error) {
    if (error instanceof WorkspaceBundleError && error.code === "INVALID_BUNDLE") {
      throw new WorkspaceBundleError("UNSAFE_ENTRY", error.message);
    }
    throw error;
  }
}

export async function buildWorkspaceBundle(
  workspaceRoot: string,
  inputLimits: WorkspaceBundleLimits,
): Promise<BuiltWorkspaceBundle> {
  const limits = validateLimits(inputLimits);
  canonicalAbsolutePath(workspaceRoot, "Workspace root");
  const rootBeforeStat = await fs.lstat(workspaceRoot);
  if (!rootBeforeStat.isDirectory() || rootBeforeStat.isSymbolicLink()) {
    throw new WorkspaceBundleError("INSECURE_ROOT", "Workspace root must be a real directory");
  }
  const rootBefore = stableStat(rootBeforeStat);
  const entries: WorkspaceBundleEntry[] = [];
  let fileCount = 0;
  let directoryCount = 0;
  let totalFileBytes = 0;

  const walk = async (hostDirectory: string, relativeDirectory: string): Promise<void> => {
    const beforeStat = await fs.lstat(hostDirectory);
    if (!beforeStat.isDirectory() || beforeStat.isSymbolicLink()) {
      throw new WorkspaceBundleError("UNSAFE_ENTRY", `${hostDirectory}: expected a real directory`);
    }
    const before = stableStat(beforeStat);
    const names = await readDirectoryNames(hostDirectory);
    for (const name of names) {
      if (name.includes("/") || name.includes("\0")) {
        throw new WorkspaceBundleError("UNSAFE_ENTRY", `${hostDirectory}: unsafe directory entry name`);
      }
      const relativePath = sourcePath(relativeDirectory === "" ? name : `${relativeDirectory}/${name}`, limits);
      const hostPath = nodePath.join(hostDirectory, name);
      const statValue = await fs.lstat(hostPath);
      const snapshot = stableStat(statValue);
      const mode = statValue.mode & 0o777;
      const mtimeMs = Math.trunc(statValue.mtimeMs);
      if (!Number.isSafeInteger(mtimeMs)) {
        throw new WorkspaceBundleError("UNSAFE_ENTRY", `${hostPath}: mtime is outside the integer range`);
      }
      if (statValue.isSymbolicLink()) {
        fileCount += 1;
        if (fileCount > limits.maxFiles) {
          throw new WorkspaceBundleError("LIMIT_EXCEEDED", "Workspace exceeds maxFiles");
        }
        const targetBytes = await fs.readlink(hostPath, { encoding: "buffer" });
        const target = decodeSourceUtf8(targetBytes, `${hostPath}: symbolic-link target`);
        const after = await fs.lstat(hostPath);
        if (
          target.length === 0 || target.includes("\0") || Buffer.byteLength(target, "utf8") > limits.maxPathBytes ||
          !after.isSymbolicLink() || !sameStat(snapshot, stableStat(after))
        ) {
          throw new WorkspaceBundleError("SOURCE_CHANGED", `${hostPath}: symbolic link changed during capture`);
        }
        entries.push({ path: relativePath, kind: "symlink", mtimeMs, target });
      } else if (statValue.isDirectory()) {
        directoryCount += 1;
        if (directoryCount > limits.maxDirectories) {
          throw new WorkspaceBundleError("LIMIT_EXCEEDED", "Workspace exceeds maxDirectories");
        }
        entries.push({ path: relativePath, kind: "directory", mode, mtimeMs });
        await walk(hostPath, relativePath);
      } else if (statValue.isFile()) {
        fileCount += 1;
        if (fileCount > limits.maxFiles) {
          throw new WorkspaceBundleError("LIMIT_EXCEEDED", "Workspace exceeds maxFiles");
        }
        const content = await stableRegularFile(hostPath, snapshot, limits.maxFileBytes);
        totalFileBytes += content.byteLength;
        if (totalFileBytes > limits.maxTotalFileBytes) {
          throw new WorkspaceBundleError("LIMIT_EXCEEDED", "Workspace exceeds maxTotalFileBytes");
        }
        entries.push({ path: relativePath, kind: "file", mode, mtimeMs, content: content.toString("base64") });
      } else {
        throw new WorkspaceBundleError("UNSAFE_ENTRY", `${hostPath}: only regular files and directories are captured`);
      }
    }
    const afterStat = await fs.lstat(hostDirectory);
    const namesAfter = await readDirectoryNames(hostDirectory);
    if (
      !afterStat.isDirectory() ||
      !sameStat(before, stableStat(afterStat)) ||
      names.length !== namesAfter.length ||
      names.some((name, index) => name !== namesAfter[index])
    ) {
      throw new WorkspaceBundleError("SOURCE_CHANGED", `${hostDirectory}: directory changed during capture`);
    }
  };

  await walk(workspaceRoot, "");
  const rootAfterStat = await fs.lstat(workspaceRoot);
  if (!rootAfterStat.isDirectory() || !sameStat(rootBefore, stableStat(rootAfterStat))) {
    throw new WorkspaceBundleError("SOURCE_CHANGED", "Workspace root changed during capture");
  }
  entries.sort((a, b) => byteOrder(a.path, b.path));
  const bytes = encode({ format: FORMAT, entries });
  if (bytes.byteLength > limits.maxBundleBytes) {
    throw new WorkspaceBundleError("LIMIT_EXCEEDED", "encoded Workspace bundle exceeds maxBundleBytes");
  }
  return Object.freeze({
    bytes,
    digest: digest(bytes),
    byteSize: bytes.byteLength,
    fileCount,
    directoryCount,
    totalFileBytes,
  });
}

export function parseWorkspaceBundle(
  input: Uint8Array,
  inputLimits: WorkspaceBundleLimits,
): WorkspaceBundle {
  const limits = validateLimits(inputLimits);
  const bytes = Buffer.from(input);
  if (bytes.byteLength > limits.maxBundleBytes) {
    throw new WorkspaceBundleError("LIMIT_EXCEEDED", "Workspace bundle exceeds maxBundleBytes");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(decodeCanonicalUtf8(bytes, "Workspace bundle"));
  } catch {
    throw new WorkspaceBundleError("INVALID_BUNDLE", "Workspace bundle is not valid UTF-8 JSON");
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new WorkspaceBundleError("INVALID_BUNDLE", "Workspace bundle root must be an object");
  }
  const root = parsed as Record<string, unknown>;
  exactKeys(root, ["format", "entries"], "Workspace bundle root");
  if (root.format !== FORMAT || !Array.isArray(root.entries)) {
    throw new WorkspaceBundleError("INVALID_BUNDLE", "Workspace bundle format or entries are invalid");
  }
  const entries: WorkspaceBundleEntry[] = [];
  const paths = new Set<string>();
  const directoryPaths = new Set<string>();
  let files = 0;
  let directories = 0;
  let totalFileBytes = 0;
  let previousPath: string | null = null;
  for (let index = 0; index < root.entries.length; index += 1) {
    const raw = root.entries[index];
    if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
      throw new WorkspaceBundleError("INVALID_BUNDLE", `entries[${index}] must be an object`);
    }
    const value = raw as Record<string, unknown>;
    const kind = value.kind;
    if (kind !== "directory" && kind !== "file" && kind !== "symlink") {
      throw new WorkspaceBundleError("INVALID_BUNDLE", `entries[${index}].kind is invalid`);
    }
    exactKeys(
      value,
      kind === "file"
        ? ["path", "kind", "mode", "mtimeMs", "content"]
        : kind === "directory"
          ? ["path", "kind", "mode", "mtimeMs"]
          : ["path", "kind", "mtimeMs", "target"],
      `entries[${index}]`,
    );
    const path = safeRelativePath(value.path, limits, `entries[${index}].path`);
    if (previousPath !== null && byteOrder(previousPath, path) >= 0) {
      throw new WorkspaceBundleError("INVALID_BUNDLE", "Workspace bundle entries must be uniquely byte-sorted");
    }
    previousPath = path;
    if (paths.has(path)) throw new WorkspaceBundleError("INVALID_BUNDLE", `duplicate Workspace path ${path}`);
    const parent = nodePath.posix.dirname(path);
    if (parent !== "." && !directoryPaths.has(parent)) {
      throw new WorkspaceBundleError("INVALID_BUNDLE", `${path}: parent directory is missing or ordered after its child`);
    }
    paths.add(path);
    const mtimeMs = safeMtime(value.mtimeMs, `entries[${index}].mtimeMs`);
    if (kind === "directory") {
      const mode = safeMode(value.mode, `entries[${index}].mode`);
      directories += 1;
      if (directories > limits.maxDirectories) {
        throw new WorkspaceBundleError("LIMIT_EXCEEDED", "Workspace bundle exceeds maxDirectories");
      }
      directoryPaths.add(path);
      entries.push({ path, kind, mode, mtimeMs });
    } else if (kind === "file") {
      const mode = safeMode(value.mode, `entries[${index}].mode`);
      files += 1;
      if (files > limits.maxFiles || typeof value.content !== "string") {
        throw new WorkspaceBundleError("LIMIT_EXCEEDED", "Workspace bundle exceeds maxFiles or has invalid content");
      }
      const content = Buffer.from(value.content, "base64");
      if (content.toString("base64") !== value.content) {
        throw new WorkspaceBundleError("INVALID_BUNDLE", `${path}: file content is not canonical base64`);
      }
      if (content.byteLength > limits.maxFileBytes) {
        throw new WorkspaceBundleError("LIMIT_EXCEEDED", `${path}: file exceeds maxFileBytes`);
      }
      totalFileBytes += content.byteLength;
      if (totalFileBytes > limits.maxTotalFileBytes) {
        throw new WorkspaceBundleError("LIMIT_EXCEEDED", "Workspace bundle exceeds maxTotalFileBytes");
      }
      entries.push({ path, kind, mode, mtimeMs, content: value.content });
    } else {
      files += 1;
      if (
        files > limits.maxFiles || typeof value.target !== "string" || !isWellFormedUnicode(value.target) ||
        value.target.length === 0 ||
        value.target.includes("\0") || Buffer.byteLength(value.target) > limits.maxPathBytes
      ) {
        throw new WorkspaceBundleError("INVALID_BUNDLE", `${path}: symbolic-link target is invalid or unbounded`);
      }
      entries.push({ path, kind, mtimeMs, target: value.target });
    }
  }
  const bundle = Object.freeze({ format: FORMAT, entries: Object.freeze(entries) });
  if (!encode(bundle).equals(bytes)) {
    throw new WorkspaceBundleError("INVALID_BUNDLE", "Workspace bundle is not in canonical encoding");
  }
  return bundle;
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

export async function hydrateWorkspaceBundle(
  input: Uint8Array,
  destinationRoot: string,
  inputLimits: WorkspaceBundleLimits,
  options: WorkspaceHydrationOptions = {},
): Promise<void> {
  const limits = validateLimits(inputLimits);
  const bundle = parseWorkspaceBundle(input, limits);
  canonicalAbsolutePath(destinationRoot, "hydrate destination");
  const parent = nodePath.dirname(destinationRoot);
  const parentStat = await fs.lstat(parent);
  if (!parentStat.isDirectory() || parentStat.isSymbolicLink()) {
    throw new WorkspaceBundleError("INSECURE_ROOT", "hydrate destination parent must be a real directory");
  }
  if (
    (typeof process.getuid === "function" && parentStat.uid !== process.getuid()) ||
    (parentStat.mode & 0o022) !== 0
  ) {
    throw new WorkspaceBundleError(
      "INSECURE_ROOT",
      "hydrate destination parent must be current-user-owned and not group/world-writable",
    );
  }
  const assertDestinationAbsent = async (): Promise<void> => {
    try {
      await fs.lstat(destinationRoot);
      throw new WorkspaceBundleError("DESTINATION_EXISTS", "hydrate destination must not already exist");
    } catch (error) {
      if (error instanceof WorkspaceBundleError) throw error;
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  };
  await assertDestinationAbsent();
  if (options.preserveStagingOnFailure === true && options.stagingRoot === undefined) {
    throw new WorkspaceBundleError(
      "INSECURE_ROOT",
      "preserving hydration residue requires one explicit accounted stagingRoot",
    );
  }
  const staging = options.stagingRoot === undefined
    ? nodePath.join(parent, `.${nodePath.basename(destinationRoot)}.hydrate-${crypto.randomUUID()}`)
    : canonicalAbsolutePath(options.stagingRoot, "hydrate staging");
  if (staging === destinationRoot || nodePath.dirname(staging) !== parent) {
    throw new WorkspaceBundleError(
      "INSECURE_ROOT",
      "hydrate staging must be a distinct canonical sibling of the destination",
    );
  }
  let stagingCreated = false;
  try {
    await fs.mkdir(staging, { mode: 0o700 });
    stagingCreated = true;
    await syncDirectory(parent);
    const directories: Array<Extract<WorkspaceBundleEntry, { kind: "directory" }>> = [];
    for (const entry of bundle.entries) {
      const outputPath = nodePath.join(staging, ...entry.path.split("/"));
      if (entry.kind === "directory") {
        await fs.mkdir(outputPath, { mode: 0o700 });
        await syncDirectory(nodePath.dirname(outputPath));
        directories.push(entry);
        continue;
      }
      if (entry.kind === "symlink") {
        await fs.symlink(entry.target, outputPath);
        await fs.lutimes(outputPath, entry.mtimeMs / 1_000, entry.mtimeMs / 1_000);
        await syncDirectory(nodePath.dirname(outputPath));
        continue;
      }
      const handle = await fs.open(
        outputPath,
        fsConstants.constants.O_CREAT | fsConstants.constants.O_EXCL | fsConstants.constants.O_WRONLY |
          fsConstants.constants.O_NOFOLLOW,
        0o600,
      );
      try {
        await handle.writeFile(Buffer.from(entry.content, "base64"));
        await handle.chmod(entry.mode);
        await handle.utimes(entry.mtimeMs / 1_000, entry.mtimeMs / 1_000);
        await handle.sync();
      } finally {
        await handle.close();
      }
      await syncDirectory(nodePath.dirname(outputPath));
    }
    for (const entry of [...directories].reverse()) {
      const outputPath = nodePath.join(staging, ...entry.path.split("/"));
      const handle = await fs.open(
        outputPath,
        fsConstants.constants.O_RDONLY | fsConstants.constants.O_DIRECTORY | fsConstants.constants.O_NOFOLLOW,
      );
      try {
        await handle.chmod(entry.mode);
        await handle.utimes(entry.mtimeMs / 1_000, entry.mtimeMs / 1_000);
        await handle.sync();
      } finally {
        await handle.close();
      }
    }
    await syncDirectory(staging);
    await assertDestinationAbsent();
    await fs.rename(staging, destinationRoot);
    await syncDirectory(parent);
  } catch (error) {
    if (options.preserveStagingOnFailure !== true && stagingCreated) {
      await fs.rm(staging, { recursive: true, force: true });
      await syncDirectory(parent);
    }
    throw error;
  }
}

export function workspaceBundleDigest(bytes: Uint8Array): string {
  return digest(bytes);
}
