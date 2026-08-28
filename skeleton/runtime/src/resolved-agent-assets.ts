/**
 * Trusted adapters between operator-owned source trees and immutable Registry assets.
 *
 * Source directories are read only by explicit provisioning. Runtime callers receive
 * records resolved from the control plane and a verified, disposable read-only Skill
 * projection; neither source paths nor guest bytes are authorization inputs.
 */
import { constants as fsConstants } from "node:fs";
import * as crypto from "node:crypto";
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import type { Skill } from "@earendil-works/pi-agent-core";
import { validateToolManifest, type ToolManifest } from "./manifest-tools.ts";
import {
  AGENT_ASSET_LIMITS,
  inspectSkillVersionInput,
  type ResolvedAgentConfiguration,
  type SkillVersionFileInput,
  type SkillVersionRecord,
} from "./platform/registry.ts";

const BUNDLE_MARKER = ".agent-platform-bundle.json";
const DIGEST_RE = /^[a-f0-9]{64}$/;
const AGENT_ID_RE = /^agt_[A-Za-z0-9_-]{22}$/;

export interface CapturedToolManifest {
  readonly sourceName: string;
  readonly manifest: ToolManifest;
}

export interface CapturedSkillVersion {
  readonly sourceName: string;
  readonly files: readonly SkillVersionFileInput[];
  readonly name: string;
  readonly description: string;
  readonly content: string;
  readonly allowedTools: readonly string[];
  readonly disableModelInvocation: boolean;
}

export interface CapturedAgentAssets {
  readonly toolManifests: readonly CapturedToolManifest[];
  readonly skills: readonly CapturedSkillVersion[];
}

export interface ResolvedRuntimeSkill extends Skill {
  /** Parsed authority metadata retained for a future approval broker; never re-read from the guest. */
  readonly allowedTools: readonly string[];
}

function byteOrder(left: string, right: string): number {
  return Buffer.compare(Buffer.from(left), Buffer.from(right));
}

interface StableStat {
  readonly dev: number | bigint;
  readonly ino: number | bigint;
  readonly size: number;
  readonly mode: number;
  readonly mtimeMs: number;
  readonly ctimeMs: number;
}

function sameStat(left: StableStat, right: StableStat): boolean {
  return left.dev === right.dev &&
    left.ino === right.ino &&
    left.size === right.size &&
    left.mode === right.mode &&
    left.mtimeMs === right.mtimeMs &&
    left.ctimeMs === right.ctimeMs;
}

async function readRegularFileNoFollow(path: string, maxBytes: number): Promise<{
  readonly content: Buffer;
  readonly executable: boolean;
}> {
  let handle: fs.FileHandle;
  try {
    handle = await fs.open(path, fsConstants.O_RDONLY | fsConstants.O_NOFOLLOW);
  } catch (error) {
    throw new Error(`${path}: cannot open a regular no-follow source file: ${String(error)}`);
  }
  try {
    const before = await handle.stat();
    if (!before.isFile() || before.isSymbolicLink()) throw new Error(`${path}: source entry is not a regular file`);
    if (before.size > maxBytes) throw new Error(`${path}: source file exceeds ${maxBytes} bytes`);
    const content = await handle.readFile();
    const after = await handle.stat();
    if (!sameStat(before, after) || content.byteLength !== after.size) {
      throw new Error(`${path}: source file changed while it was being captured`);
    }
    return Object.freeze({ content, executable: (after.mode & 0o111) !== 0 });
  } finally {
    await handle.close();
  }
}

async function requireRealDirectory(path: string, label: string): Promise<void> {
  const stat = await fs.lstat(path).catch(() => undefined);
  if (!stat || !stat.isDirectory() || stat.isSymbolicLink()) {
    throw new Error(`${label} ${path} must be a real directory`);
  }
}

async function captureSkillTree(root: string): Promise<readonly SkillVersionFileInput[]> {
  const files: SkillVersionFileInput[] = [];
  let totalBytes = 0;
  let directories = 1;

  const visit = async (directory: string, relativeDirectory: string): Promise<void> => {
    const directoryBefore = await fs.lstat(directory);
    if (!directoryBefore.isDirectory() || directoryBefore.isSymbolicLink()) {
      throw new Error(`${directory}: Skill source directory changed into a non-directory or symlink`);
    }
    const before = (await fs.readdir(directory, { withFileTypes: true }))
      .map((entry) => entry.name)
      .sort(byteOrder);
    for (const name of before) {
      const absolute = nodePath.join(directory, name);
      const relative = relativeDirectory === "" ? name : `${relativeDirectory}/${name}`;
      const stat = await fs.lstat(absolute).catch(() => undefined);
      if (!stat || stat.isSymbolicLink()) throw new Error(`${absolute}: Skill sources must not contain symlinks`);
      if (stat.isDirectory()) {
        directories += 1;
        if (directories > AGENT_ASSET_LIMITS.skillDirectories) {
          throw new Error(`${root}: Skill tree exceeds ${AGENT_ASSET_LIMITS.skillDirectories} directories`);
        }
        await visit(absolute, relative);
        continue;
      }
      if (!stat.isFile()) throw new Error(`${absolute}: Skill sources may contain only regular files and directories`);
      if (files.length >= AGENT_ASSET_LIMITS.skillFiles) {
        throw new Error(`${root}: Skill tree exceeds ${AGENT_ASSET_LIMITS.skillFiles} files`);
      }
      const captured = await readRegularFileNoFollow(absolute, AGENT_ASSET_LIMITS.skillFileBytes);
      totalBytes += captured.content.byteLength;
      if (totalBytes > AGENT_ASSET_LIMITS.skillTotalBytes) {
        throw new Error(`${root}: Skill tree exceeds ${AGENT_ASSET_LIMITS.skillTotalBytes} bytes`);
      }
      files.push(Object.freeze({
        path: relative,
        mode: captured.executable ? 0o555 : 0o444,
        content: new Uint8Array(captured.content),
      }));
    }
    const after = (await fs.readdir(directory)).sort(byteOrder);
    const directoryAfter = await fs.lstat(directory);
    if (
      !directoryAfter.isDirectory() || directoryAfter.isSymbolicLink() ||
      !sameStat(directoryBefore, directoryAfter) ||
      JSON.stringify(before) !== JSON.stringify(after)
    ) {
      throw new Error(`${directory}: Skill source tree changed while it was being captured`);
    }
  };

  await visit(root, "");
  return Object.freeze(files);
}

/** Capture and fully validate one Agent source before any Registry mutation occurs. */
export async function captureAgentAssets(
  toolsDirectory: string,
  skillsDirectory: string,
  builtinToolNames: readonly string[],
): Promise<CapturedAgentAssets> {
  await Promise.all([
    requireRealDirectory(toolsDirectory, "Tool source"),
    requireRealDirectory(skillsDirectory, "Skill source"),
  ]);

  const toolDirectoryBefore = await fs.lstat(toolsDirectory);
  const toolEntries = (await fs.readdir(toolsDirectory, { withFileTypes: true }))
    .sort((left, right) => byteOrder(left.name, right.name));
  const toolManifests: CapturedToolManifest[] = [];
  for (const entry of toolEntries) {
    const sourcePath = nodePath.join(toolsDirectory, entry.name);
    if (!entry.isFile() || entry.isSymbolicLink() || !entry.name.endsWith(".json")) {
      throw new Error(`${sourcePath}: Tool source directory may contain only regular *.json files`);
    }
    const captured = await readRegularFileNoFollow(sourcePath, AGENT_ASSET_LIMITS.toolManifestBytes);
    let parsed: unknown;
    try {
      parsed = JSON.parse(captured.content.toString("utf8"));
    } catch (error) {
      throw new Error(`${sourcePath}: invalid JSON: ${String(error)}`);
    }
    toolManifests.push(Object.freeze({
      sourceName: entry.name,
      manifest: validateToolManifest(parsed, sourcePath),
    }));
  }
  const toolDirectoryAfter = await fs.lstat(toolsDirectory);
  const toolNamesAfter = (await fs.readdir(toolsDirectory)).sort(byteOrder);
  if (
    !toolDirectoryAfter.isDirectory() || toolDirectoryAfter.isSymbolicLink() ||
    !sameStat(toolDirectoryBefore, toolDirectoryAfter) ||
    JSON.stringify(toolEntries.map((entry) => entry.name)) !== JSON.stringify(toolNamesAfter)
  ) {
    throw new Error(`${toolsDirectory}: Tool source directory changed while it was being captured`);
  }

  const skillDirectoryBefore = await fs.lstat(skillsDirectory);
  const skillEntries = (await fs.readdir(skillsDirectory, { withFileTypes: true }))
    .sort((left, right) => byteOrder(left.name, right.name));
  const skills: CapturedSkillVersion[] = [];
  for (const entry of skillEntries) {
    const sourcePath = nodePath.join(skillsDirectory, entry.name);
    if (!entry.isDirectory() || entry.isSymbolicLink()) {
      throw new Error(`${sourcePath}: Skill source root may contain only real Skill directories`);
    }
    await requireRealDirectory(sourcePath, "Skill source");
    const files = await captureSkillTree(sourcePath);
    const inspected = inspectSkillVersionInput(files);
    if (inspected.name !== entry.name) {
      throw new Error(`${sourcePath}: SKILL.md name ${JSON.stringify(inspected.name)} must match its source directory`);
    }
    skills.push(Object.freeze({
      sourceName: entry.name,
      files,
      name: inspected.name,
      description: inspected.description,
      content: inspected.content,
      allowedTools: inspected.allowedTools,
      disableModelInvocation: inspected.disableModelInvocation,
    }));
  }
  const skillDirectoryAfter = await fs.lstat(skillsDirectory);
  const skillNamesAfter = (await fs.readdir(skillsDirectory)).sort(byteOrder);
  if (
    !skillDirectoryAfter.isDirectory() || skillDirectoryAfter.isSymbolicLink() ||
    !sameStat(skillDirectoryBefore, skillDirectoryAfter) ||
    JSON.stringify(skillEntries.map((entry) => entry.name)) !== JSON.stringify(skillNamesAfter)
  ) {
    throw new Error(`${skillsDirectory}: Skill source root changed while it was being captured`);
  }

  const toolNames = new Set<string>();
  for (const name of builtinToolNames) {
    if (toolNames.has(name)) throw new Error(`duplicate built-in Tool name ${JSON.stringify(name)}`);
    toolNames.add(name);
  }
  for (const source of toolManifests) {
    if (toolNames.has(source.manifest.name)) {
      throw new Error(`Tool source ${source.sourceName} duplicates configured Tool ${JSON.stringify(source.manifest.name)}`);
    }
    toolNames.add(source.manifest.name);
  }
  const skillNames = new Set<string>();
  for (const source of skills) {
    if (skillNames.has(source.name)) throw new Error(`duplicate Skill name ${JSON.stringify(source.name)}`);
    skillNames.add(source.name);
    for (const toolName of source.allowedTools) {
      if (!toolNames.has(toolName)) {
        throw new Error(`Skill ${JSON.stringify(source.name)} pre-approves unavailable Tool ${JSON.stringify(toolName)}`);
      }
    }
  }

  return Object.freeze({
    toolManifests: Object.freeze(toolManifests),
    skills: Object.freeze(skills),
  });
}

function expectedProjection(resolved: ResolvedAgentConfiguration): ReadonlyMap<string, {
  readonly mode: 0o444 | 0o555;
  readonly content: Buffer;
}> {
  const marker = Buffer.from(`${JSON.stringify({
    version: 1,
    orgId: resolved.orgId,
    agentId: resolved.agentId,
    configVersion: resolved.configVersion,
    configDigest: resolved.configDigest,
    resolvedBundleDigest: resolved.resolvedBundleDigest,
  })}\n`);
  const expected = new Map<string, { mode: 0o444 | 0o555; content: Buffer }>();
  expected.set(BUNDLE_MARKER, { mode: 0o444, content: marker });
  for (const skill of resolved.skills) {
    for (const file of skill.files) {
      const relative = `${skill.name}/${file.path}`;
      if (expected.has(relative)) throw new Error(`resolved Skill projection collides at ${relative}`);
      expected.set(relative, { mode: file.mode, content: Buffer.from(file.content) });
    }
  }
  return expected;
}

function expectedDirectories(expected: ReadonlyMap<string, unknown>): ReadonlySet<string> {
  const directories = new Set<string>(["."]);
  for (const relative of expected.keys()) {
    const parts = relative.split("/");
    for (let depth = 1; depth < parts.length; depth += 1) directories.add(parts.slice(0, depth).join("/"));
  }
  return directories;
}

async function ensureOwnerOnlyDirectory(path: string): Promise<void> {
  await fs.mkdir(path, { recursive: true, mode: 0o700 });
  const stat = await fs.lstat(path);
  const uid = process.getuid?.();
  if (!stat.isDirectory() || stat.isSymbolicLink() || (uid !== undefined && stat.uid !== uid)) {
    throw new Error(`${path}: resolved-asset cache must be a real directory owned by the current uid`);
  }
  await fs.chmod(path, 0o700);
}

async function syncDirectory(path: string): Promise<void> {
  const handle = await fs.open(path, fsConstants.O_RDONLY | fsConstants.O_DIRECTORY | fsConstants.O_NOFOLLOW);
  try {
    await handle.sync();
  } finally {
    await handle.close();
  }
}

async function verifyProjection(
  root: string,
  expected: ReadonlyMap<string, { readonly mode: 0o444 | 0o555; readonly content: Buffer }>,
): Promise<void> {
  const wantedDirectories = expectedDirectories(expected);
  const actualFiles = new Set<string>();
  const actualDirectories = new Set<string>(["."]);
  const uid = process.getuid?.();

  const walk = async (directory: string, relativeDirectory: string): Promise<void> => {
    const stat = await fs.lstat(directory);
    if (
      !stat.isDirectory() || stat.isSymbolicLink() || (stat.mode & 0o777) !== 0o555 ||
      (uid !== undefined && stat.uid !== uid)
    ) {
      throw new Error(`${directory}: resolved Skill projection directory is not exact read-only owner state`);
    }
    for (const entry of (await fs.readdir(directory, { withFileTypes: true })).sort((a, b) => byteOrder(a.name, b.name))) {
      const absolute = nodePath.join(directory, entry.name);
      const relative = relativeDirectory === "" ? entry.name : `${relativeDirectory}/${entry.name}`;
      const entryStat = await fs.lstat(absolute);
      if (entryStat.isSymbolicLink()) throw new Error(`${absolute}: resolved Skill projection contains a symlink`);
      if (entryStat.isDirectory()) {
        actualDirectories.add(relative);
        await walk(absolute, relative);
      } else if (entryStat.isFile()) {
        actualFiles.add(relative);
      } else {
        throw new Error(`${absolute}: resolved Skill projection contains a special file`);
      }
    }
  };
  await walk(root, "");
  if (
    JSON.stringify([...actualDirectories].sort(byteOrder)) !== JSON.stringify([...wantedDirectories].sort(byteOrder)) ||
    JSON.stringify([...actualFiles].sort(byteOrder)) !== JSON.stringify([...expected.keys()].sort(byteOrder))
  ) {
    throw new Error(`${root}: resolved Skill projection contains missing or extra paths`);
  }
  for (const [relative, wanted] of expected) {
    const absolute = nodePath.join(root, ...relative.split("/"));
    const opened = await readRegularFileNoFollow(absolute, wanted.content.byteLength);
    const stat = await fs.lstat(absolute);
    if (
      (stat.mode & 0o777) !== wanted.mode ||
      (uid !== undefined && stat.uid !== uid) ||
      !opened.content.equals(wanted.content)
    ) {
      throw new Error(`${absolute}: resolved Skill projection bytes, owner, or mode do not match control-plane state`);
    }
  }
}

async function makeTemporaryTreeWritable(root: string): Promise<void> {
  const stat = await fs.lstat(root).catch(() => undefined);
  if (!stat || stat.isSymbolicLink()) return;
  if (stat.isDirectory()) {
    await fs.chmod(root, 0o700);
    for (const name of await fs.readdir(root)) await makeTemporaryTreeWritable(nodePath.join(root, name));
  } else if (stat.isFile()) {
    await fs.chmod(root, 0o600);
  }
}

/** Prepare only the disposable derived cache for an explicit state-root removal/GC operation. */
export async function makeResolvedAssetCacheRemovable(cacheRoot: string): Promise<void> {
  const stat = await fs.lstat(cacheRoot).catch(() => undefined);
  if (!stat) return;
  if (!stat.isDirectory() || stat.isSymbolicLink()) {
    throw new Error(`${cacheRoot}: refusing to relax a non-directory resolved-asset cache`);
  }
  await makeTemporaryTreeWritable(cacheRoot);
}

/** Publish or verify the disposable immutable Skill layer used by Docker bind mounts. */
export async function materializeResolvedSkills(
  cacheRoot: string,
  resolved: ResolvedAgentConfiguration,
): Promise<string> {
  if (!AGENT_ID_RE.test(resolved.agentId) || !DIGEST_RE.test(resolved.resolvedBundleDigest)) {
    throw new Error("resolved Agent identity or bundle digest is invalid");
  }
  await ensureOwnerOnlyDirectory(cacheRoot);
  const agentRoot = nodePath.join(cacheRoot, resolved.agentId);
  await ensureOwnerOnlyDirectory(agentRoot);
  const bundleRoot = nodePath.join(agentRoot, resolved.resolvedBundleDigest);
  await ensureOwnerOnlyDirectory(bundleRoot);
  const destination = nodePath.join(bundleRoot, "skills");
  const expected = expectedProjection(resolved);
  const existing = await fs.lstat(destination).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return undefined;
    throw error;
  });
  if (existing) {
    await verifyProjection(destination, expected);
    return destination;
  }

  const temporary = nodePath.join(bundleRoot, `skills.tmp.${process.pid}.${crypto.randomUUID()}`);
  await fs.mkdir(temporary, { mode: 0o700 });
  try {
    const directories = [...expectedDirectories(expected)]
      .filter((relative) => relative !== ".")
      .sort((left, right) => left.split("/").length - right.split("/").length || byteOrder(left, right));
    for (const relative of directories) {
      await fs.mkdir(nodePath.join(temporary, ...relative.split("/")), { mode: 0o700 });
    }
    for (const [relative, wanted] of [...expected].sort(([left], [right]) => byteOrder(left, right))) {
      const absolute = nodePath.join(temporary, ...relative.split("/"));
      const handle = await fs.open(absolute, "wx", 0o600);
      try {
        await handle.writeFile(wanted.content);
        await handle.sync();
      } finally {
        await handle.close();
      }
      await fs.chmod(absolute, wanted.mode);
    }
    const allDirectories = [".", ...directories]
      .sort((left, right) => right.split("/").length - left.split("/").length || byteOrder(left, right));
    for (const relative of allDirectories) {
      const absolute = relative === "." ? temporary : nodePath.join(temporary, ...relative.split("/"));
      await syncDirectory(absolute);
      await fs.chmod(absolute, 0o555);
    }
    try {
      await fs.rename(temporary, destination);
      await syncDirectory(bundleRoot);
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code !== "EEXIST" && code !== "ENOTEMPTY") throw error;
    }
    await verifyProjection(destination, expected);
    return destination;
  } finally {
    if (await fs.lstat(temporary).then(() => true, () => false)) {
      await makeTemporaryTreeWritable(temporary);
      await fs.rm(temporary, { recursive: true, force: true });
    }
  }
}

export function resolvedRuntimeSkills(skills: readonly SkillVersionRecord[]): readonly ResolvedRuntimeSkill[] {
  return Object.freeze(skills.map((skill) => Object.freeze({
    name: skill.name,
    description: skill.description,
    content: skill.content,
    filePath: `/skills/${skill.name}/SKILL.md`,
    disableModelInvocation: skill.disableModelInvocation,
    allowedTools: skill.allowedTools,
  })));
}

export function expectedResolvedSkillMarker(resolved: ResolvedAgentConfiguration): string {
  return expectedProjection(resolved).get(BUNDLE_MARKER)!.content.toString("utf8");
}
