import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as nodePath from "node:path";
import test from "node:test";
import {
  buildWorkspaceBundle,
  hydrateWorkspaceBundle,
  parseWorkspaceBundle,
  WorkspaceBundleError,
  type WorkspaceBundleLimits,
} from "./workspace-bundle.ts";
import { LocalWorkspaceBundleStore, WorkspaceBundleStoreError } from "./workspace-bundle-store.ts";

const LIMITS: WorkspaceBundleLimits = Object.freeze({
  maxFiles: 32,
  maxDirectories: 16,
  maxTotalFileBytes: 1_024 * 1_024,
  maxFileBytes: 512 * 1_024,
  maxBundleBytes: 2 * 1_024 * 1_024,
  maxPathBytes: 256,
  maxPathComponents: 16,
});

function fixture(): { readonly directory: string; readonly cleanup: () => void } {
  const directory = fs.mkdtempSync(nodePath.join("/tmp", "ap-wb-"));
  fs.chmodSync(directory, 0o700);
  return { directory, cleanup: () => fs.rmSync(directory, { recursive: true, force: true }) };
}

test("Workspace bundle v1 is deterministic and restores files, directories, modes, mtimes, and symlinks", async () => {
  const { directory, cleanup } = fixture();
  try {
    const source = nodePath.join(directory, "source");
    fs.mkdirSync(source, { mode: 0o700 });
    fs.mkdirSync(nodePath.join(source, "bin"), { mode: 0o750 });
    fs.writeFileSync(nodePath.join(source, "bin", "run"), "#!/bin/sh\nprintf ok\n", { mode: 0o751 });
    fs.chmodSync(nodePath.join(source, "bin", "run"), 0o6751);
    fs.chmodSync(nodePath.join(source, "bin"), 0o1750);
    fs.writeFileSync(nodePath.join(source, "note.txt"), "durable\n", { mode: 0o640 });
    fs.symlinkSync("note.txt", nodePath.join(source, "latest"));
    const fileTimeMs = 1_700_000_000_000;
    const dirTimeMs = 1_700_000_001_000;
    fs.utimesSync(nodePath.join(source, "bin", "run"), fileTimeMs / 1_000, fileTimeMs / 1_000);
    fs.utimesSync(nodePath.join(source, "bin"), dirTimeMs / 1_000, dirTimeMs / 1_000);

    const first = await buildWorkspaceBundle(source, LIMITS);
    const second = await buildWorkspaceBundle(source, LIMITS);
    assert.equal(first.digest, second.digest);
    assert.deepEqual(first.bytes, second.bytes);
    assert.equal(first.fileCount, 3);
    assert.equal(first.directoryCount, 1);
    assert.deepEqual(
      parseWorkspaceBundle(first.bytes, LIMITS).entries.map((entry) => [entry.path, entry.kind]),
      [["bin", "directory"], ["bin/run", "file"], ["latest", "symlink"], ["note.txt", "file"]],
    );

    const restored = nodePath.join(directory, "restored");
    await hydrateWorkspaceBundle(first.bytes, restored, LIMITS);
    assert.equal(fs.readFileSync(nodePath.join(restored, "bin", "run"), "utf8"), "#!/bin/sh\nprintf ok\n");
    assert.equal(fs.readFileSync(nodePath.join(restored, "note.txt"), "utf8"), "durable\n");
    assert.equal(fs.readlinkSync(nodePath.join(restored, "latest")), "note.txt");
    assert.equal(fs.statSync(nodePath.join(restored, "bin", "run")).mode & 0o777, 0o751);
    assert.equal(fs.statSync(nodePath.join(restored, "bin")).mode & 0o777, 0o750);
    assert.equal(Math.trunc(fs.statSync(nodePath.join(restored, "bin", "run")).mtimeMs), fileTimeMs);
    assert.equal(Math.trunc(fs.statSync(nodePath.join(restored, "bin")).mtimeMs), dirTimeMs);
  } finally {
    cleanup();
  }
});

test("capture never follows symlinks and materializes each hard-link path as an independent file", async () => {
  const { directory, cleanup } = fixture();
  try {
    const source = nodePath.join(directory, "source");
    const outside = nodePath.join(directory, "outside-secret");
    fs.mkdirSync(source);
    fs.writeFileSync(outside, "must-not-be-captured");
    fs.writeFileSync(nodePath.join(source, "original"), "shared-bytes");
    fs.linkSync(nodePath.join(source, "original"), nodePath.join(source, "alias"));
    fs.symlinkSync(outside, nodePath.join(source, "outside-link"));

    const built = await buildWorkspaceBundle(source, LIMITS);
    assert.equal(built.fileCount, 3);
    assert.equal(built.totalFileBytes, Buffer.byteLength("shared-bytes") * 2);
    const parsed = parseWorkspaceBundle(built.bytes, LIMITS);
    const link = parsed.entries.find((entry) => entry.path === "outside-link");
    assert.equal(link?.kind, "symlink");
    if (link?.kind === "symlink") assert.equal(link.target, outside);

    const restored = nodePath.join(directory, "restored");
    await hydrateWorkspaceBundle(built.bytes, restored, LIMITS);
    assert.equal(fs.readlinkSync(nodePath.join(restored, "outside-link")), outside);
    assert.equal(fs.readFileSync(nodePath.join(restored, "original"), "utf8"), "shared-bytes");
    assert.equal(fs.readFileSync(nodePath.join(restored, "alias"), "utf8"), "shared-bytes");
    assert.notEqual(
      fs.statSync(nodePath.join(restored, "original")).ino,
      fs.statSync(nodePath.join(restored, "alias")).ino,
    );
  } finally {
    cleanup();
  }
});

test("Workspace bundle capture rejects special files, unsafe paths, and explicit limits", async () => {
  const { directory, cleanup } = fixture();
  try {
    const source = nodePath.join(directory, "source");
    fs.mkdirSync(source);
    fs.writeFileSync(nodePath.join(source, "too-large"), "12345");
    await assert.rejects(
      buildWorkspaceBundle(source, { ...LIMITS, maxFiles: 0 }),
      (error: unknown) => error instanceof WorkspaceBundleError && error.code === "INVALID_LIMITS",
    );
    await assert.rejects(
      buildWorkspaceBundle(source, { ...LIMITS, maxFileBytes: 4 }),
      (error: unknown) => error instanceof WorkspaceBundleError && error.code === "LIMIT_EXCEEDED",
    );
    fs.rmSync(nodePath.join(source, "too-large"));
    const fifoPath = nodePath.join(source, "special.fifo");
    const made = spawnSync("mkfifo", [fifoPath], { encoding: "utf8" });
    assert.equal(made.status, 0, made.stderr);
    await assert.rejects(
      buildWorkspaceBundle(source, LIMITS),
      (error: unknown) => error instanceof WorkspaceBundleError && error.code === "UNSAFE_ENTRY",
    );
  } finally {
    cleanup();
  }
});

test("Workspace bundle decoder rejects traversal, duplicate, noncanonical, and truncated input", () => {
  const bundle = (entries: unknown[]) => Buffer.from(JSON.stringify({ format: "agent-platform/workspace-bundle/v1", entries }));
  for (const bytes of [
    bundle([{ path: "../escape", kind: "file", mode: 0o600, mtimeMs: 0, content: "" }]),
    bundle([
      { path: "a", kind: "file", mode: 0o600, mtimeMs: 0, content: "" },
      { path: "a", kind: "file", mode: 0o600, mtimeMs: 0, content: "" },
    ]),
    Buffer.from('{"entries":[],"format":"agent-platform/workspace-bundle/v1"}'),
    Buffer.from('{"format":"agent-platform/workspace-bundle/v1","entries":['),
  ]) {
    assert.throws(
      () => parseWorkspaceBundle(bytes, LIMITS),
      (error: unknown) => error instanceof WorkspaceBundleError,
    );
  }
});

test("Workspace bundle paths and symbolic-link targets require canonical UTF-8 scalar strings", () => {
  const prefix = Buffer.from(
    '{"format":"agent-platform/workspace-bundle/v1","entries":[{"path":"',
  );
  const suffix = Buffer.from('","kind":"file","mode":384,"mtimeMs":0,"content":""}]}');
  const malformedUtf8 = Buffer.concat([prefix, Buffer.from([0xff]), suffix]);
  for (const bytes of [
    malformedUtf8,
    Buffer.from(
      '{"format":"agent-platform/workspace-bundle/v1","entries":[{"path":"\\ud800","kind":"file","mode":384,"mtimeMs":0,"content":""}]}',
    ),
    Buffer.from(
      '{"format":"agent-platform/workspace-bundle/v1","entries":[{"path":"link","kind":"symlink","mtimeMs":0,"target":"\\udfff"}]}',
    ),
  ]) {
    assert.throws(
      () => parseWorkspaceBundle(bytes, LIMITS),
      (error: unknown) => error instanceof WorkspaceBundleError && error.code === "INVALID_BUNDLE",
    );
  }
});

test("hydrate is all-or-nothing and refuses an existing destination", async () => {
  const { directory, cleanup } = fixture();
  try {
    const source = nodePath.join(directory, "source");
    fs.mkdirSync(source);
    fs.writeFileSync(nodePath.join(source, "ok"), "ok");
    const built = await buildWorkspaceBundle(source, LIMITS);
    const destination = nodePath.join(directory, "destination");
    fs.mkdirSync(destination);
    await assert.rejects(
      hydrateWorkspaceBundle(built.bytes, destination, LIMITS),
      (error: unknown) => error instanceof WorkspaceBundleError && error.code === "DESTINATION_EXISTS",
    );
    assert.deepEqual(fs.readdirSync(destination), []);
    await assert.rejects(
      hydrateWorkspaceBundle(built.bytes, `${directory}/missing/../new-destination`, LIMITS),
      (error: unknown) => error instanceof WorkspaceBundleError && error.code === "INSECURE_ROOT",
    );
  } finally {
    cleanup();
  }
});

test("hydrate rejects a destination parent another local principal could mutate", async () => {
  const { directory, cleanup } = fixture();
  try {
    const source = nodePath.join(directory, "source");
    fs.mkdirSync(source);
    fs.writeFileSync(nodePath.join(source, "ok"), "ok");
    const built = await buildWorkspaceBundle(source, LIMITS);
    const sharedParent = nodePath.join(directory, "shared-parent");
    fs.mkdirSync(sharedParent);
    fs.chmodSync(sharedParent, 0o777);
    const destination = nodePath.join(sharedParent, "destination");
    await assert.rejects(
      hydrateWorkspaceBundle(built.bytes, destination, LIMITS),
      (error: unknown) => error instanceof WorkspaceBundleError && error.code === "INSECURE_ROOT",
    );
    assert.equal(fs.existsSync(destination), false);
    assert.deepEqual(fs.readdirSync(sharedParent), []);
  } finally {
    cleanup();
  }
});

test("local bundle store commits an immutable generation key and verifies every read", async () => {
  const { directory, cleanup } = fixture();
  try {
    const source = nodePath.join(directory, "source");
    fs.mkdirSync(source);
    fs.writeFileSync(nodePath.join(source, "note"), "bytes");
    const built = await buildWorkspaceBundle(source, LIMITS);
    const store = await LocalWorkspaceBundleStore.open(nodePath.join(directory, "objects"), LIMITS.maxBundleBytes);
    const key = `org/org-rig/agent/agt_A/session/ses_B/manifest-generation/1/${built.digest}`;
    await store.putImmutable(key, built.digest, built.bytes);
    await store.putImmutable(key, built.digest, built.bytes);
    for (let generation = 2; generation <= 9; generation += 1) {
      const concurrentKey =
        `org/org-rig/agent/agt_A/session/ses_B/manifest-generation/${generation}/${built.digest}`;
      await Promise.all([
        store.putImmutable(concurrentKey, built.digest, built.bytes),
        store.putImmutable(concurrentKey, built.digest, built.bytes),
      ]);
      assert.deepEqual(
        (await store.getVerified(concurrentKey, built.digest, built.byteSize)).bytes,
        built.bytes,
      );
      const concurrentPath = nodePath.join(store.root, ...concurrentKey.split("/"));
      assert.equal(
        fs.readdirSync(nodePath.dirname(concurrentPath)).some((name) => name.startsWith(".put-")),
        false,
      );
    }
    const objectPath = nodePath.join(store.root, ...key.split("/"));
    const crashTemporary = nodePath.join(
      nodePath.dirname(objectPath),
      ".put-00000000-0000-4000-8000-000000000001",
    );
    fs.linkSync(objectPath, crashTemporary);
    const read = await store.getVerified(key, built.digest, built.byteSize);
    assert.deepEqual(read.bytes, built.bytes);
    assert.equal(fs.existsSync(crashTemporary), true);

    fs.chmodSync(objectPath, 0o600);
    await assert.rejects(
      store.getVerified(key, built.digest, built.byteSize),
      (error: unknown) => error instanceof WorkspaceBundleStoreError && error.code === "CORRUPT_OBJECT",
    );
    fs.writeFileSync(objectPath, "tampered");
    fs.chmodSync(objectPath, 0o400);
    await assert.rejects(
      store.putImmutable(key, built.digest, built.bytes),
      (error: unknown) => error instanceof WorkspaceBundleStoreError && error.code === "CORRUPT_OBJECT",
    );
    assert.equal(fs.readFileSync(objectPath, "utf8"), "tampered");
    await store.delete(key);
    fs.writeFileSync(crashTemporary, "incomplete", { mode: 0o600 });
    await store.delete(key);
    assert.equal(fs.existsSync(crashTemporary), false);
    const outsideObject = nodePath.join(directory, "outside-object");
    fs.writeFileSync(outsideObject, built.bytes);
    fs.symlinkSync(outsideObject, objectPath);
    await assert.rejects(
      store.getVerified(key, built.digest, built.byteSize),
      (error: unknown) => error instanceof WorkspaceBundleStoreError && error.code === "CORRUPT_OBJECT",
    );
    fs.unlinkSync(objectPath);
    await store.assertAbsent(key);
  } finally {
    cleanup();
  }
});

test("local bundle store rejects a symlinked store root and malformed object keys", async () => {
  const { directory, cleanup } = fixture();
  try {
    const real = nodePath.join(directory, "real");
    fs.mkdirSync(real);
    const linked = nodePath.join(directory, "linked");
    fs.symlinkSync(real, linked);
    await assert.rejects(
      LocalWorkspaceBundleStore.open(linked, LIMITS.maxBundleBytes),
      (error: unknown) => error instanceof WorkspaceBundleStoreError && error.code === "INSECURE_STORE",
    );
    const store = await LocalWorkspaceBundleStore.open(nodePath.join(directory, "objects"), LIMITS.maxBundleBytes);
    await assert.rejects(
      store.putImmutable("../escape", "0".repeat(64), Buffer.alloc(0)),
      (error: unknown) => error instanceof WorkspaceBundleStoreError && error.code === "INVALID_OBJECT_KEY",
    );
  } finally {
    cleanup();
  }
});

test("local bundle store rejects unbounded objects, mutable directory chains, and hard-linked objects", async () => {
  const { directory, cleanup } = fixture();
  try {
    const source = nodePath.join(directory, "source");
    fs.mkdirSync(source);
    fs.writeFileSync(nodePath.join(source, "note"), "bytes");
    const built = await buildWorkspaceBundle(source, LIMITS);

    const boundedStore = await LocalWorkspaceBundleStore.open(
      nodePath.join(directory, "bounded-objects"),
      built.byteSize - 1,
    );
    const boundedKey = `org/org-rig/agent/agt_A/session/ses_B/manifest-generation/1/${built.digest}`;
    await assert.rejects(
      boundedStore.putImmutable(boundedKey, built.digest, built.bytes),
      (error: unknown) => error instanceof WorkspaceBundleStoreError && error.code === "OBJECT_TOO_LARGE",
    );
    await assert.rejects(
      boundedStore.getVerified(boundedKey, built.digest, built.byteSize),
      (error: unknown) => error instanceof WorkspaceBundleStoreError && error.code === "OBJECT_TOO_LARGE",
    );

    const store = await LocalWorkspaceBundleStore.open(nodePath.join(directory, "objects"), LIMITS.maxBundleBytes);
    const key = `org/org-rig/agent/agt_A/session/ses_B/manifest-generation/1/${built.digest}`;
    await store.putImmutable(key, built.digest, built.bytes);
    const objectPath = nodePath.join(store.root, ...key.split("/"));
    const alias = nodePath.join(directory, "object-alias");
    fs.linkSync(objectPath, alias);
    await assert.rejects(
      store.delete(key),
      (error: unknown) => error instanceof WorkspaceBundleStoreError && error.code === "CORRUPT_OBJECT",
    );
    assert.deepEqual((await store.getVerified(key, built.digest, built.byteSize)).bytes, built.bytes);
    fs.unlinkSync(alias);

    const orgDirectory = nodePath.join(store.root, "org");
    const movedOrgDirectory = nodePath.join(store.root, "org-real");
    fs.renameSync(orgDirectory, movedOrgDirectory);
    fs.symlinkSync(movedOrgDirectory, orgDirectory);
    await assert.rejects(
      store.getVerified(key, built.digest, built.byteSize),
      (error: unknown) => error instanceof WorkspaceBundleStoreError && error.code === "INSECURE_STORE",
    );
  } finally {
    cleanup();
  }
});

test("opening a store rejects, and never chmods, a non-owner-only parent", async () => {
  const { directory, cleanup } = fixture();
  try {
    const publicParent = nodePath.join(directory, "public-parent");
    fs.mkdirSync(publicParent, { mode: 0o755 });
    await assert.rejects(
      LocalWorkspaceBundleStore.open(nodePath.join(publicParent, "objects"), LIMITS.maxBundleBytes),
      (error: unknown) => error instanceof WorkspaceBundleStoreError && error.code === "INSECURE_STORE",
    );
    assert.equal(fs.statSync(publicParent).mode & 0o777, 0o755);
  } finally {
    cleanup();
  }
});
