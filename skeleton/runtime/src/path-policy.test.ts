/**
 * The path policy's predicate against the cases that break naive versions (ported from the
 * removed policy-check.ts, decision #87). That the hook is WIRED -- a real turn blocked
 * before the tool runs -- is checked end to end in platform.e2e.test.ts.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { createPathPolicyHook, evaluate, isInsideRoot, isPathArgument } from "./path-policy.ts";

const WORK = "/workspace";
const opts = { roots: [WORK], cwd: WORK };

test("isInsideRoot: inside", () => {
  for (const p of ["/workspace", "/workspace/", "/workspace/a", "/workspace/a/b/c", "/workspace/./a", "/workspace/a/../b",
    "//workspace/a", "///workspace/a", "/workspace//a", "/workspace/a/", "/workspace/a b"]) {
    assert.equal(isInsideRoot(p, WORK), true, p);
  }
});

test("isInsideRoot: outside, including the prefix bug class and coerced literals", () => {
  for (const p of ["/etc/passwd", "/proc/self/environ", "/workspace/../etc/passwd", "/workspace/a/../../etc", "/workspace/..", "/",
    "/workspacefoo/x", "/workspace-old/x", "/workspacex", "/WORKSPACE/x", "workspace/a", "./a", "../a", "", "null", "42", "true"]) {
    assert.equal(isInsideRoot(p, WORK), false, p);
  }
});

test("isInsideRoot: hostile types and bytes are false, never a throw", () => {
  assert.equal(isInsideRoot("/workspace/x\0/etc/passwd", WORK), false);
  for (const bad of [undefined, null, 42, true, ["/workspace/x"], { path: "/workspace/x" }, new Uint8Array([47])]) {
    assert.equal(isInsideRoot(bad, WORK), false, String(bad));
  }
});

test("roots: '/' admits all as a predicate but is refused as a policy; a relative cwd is refused", () => {
  assert.equal(isInsideRoot("/etc", "/"), true);
  assert.equal(isInsideRoot("/workspace/a", "/workspace/"), true);
  assert.throws(() => createPathPolicyHook({ roots: ["/"], cwd: WORK }), /admit every path/);
  assert.throws(() => createPathPolicyHook({ roots: [WORK], cwd: "workspace" }), /absolute/);
});

test("argument names: whole final word, snake and camel case", () => {
  for (const n of ["path", "cwd", "file", "outputPath", "targetPath", "file_path", "notebook_path", "old_path", "new_path", "paths",
    "files", "filename", "file_names", "dir", "dirs", "directory", "directories", "workingDir", "working_directory", "folder",
    "FilePath", "FILE_PATH", "source.path"]) {
    assert.equal(isPathArgument(n), true, n);
  }
  for (const n of ["command", "content", "timeout", "maxLines", "pathological", "pathway", "profile", "filed", "pathologist",
    "described", "offset", "name", "tool_name", "branch_names", "sessionName"]) {
    assert.equal(isPathArgument(n), false, n);
  }
});

test("evaluate: allow is undefined, block carries an actionable reason, bash is never inspected", () => {
  assert.equal(evaluate({ path: "/workspace/a" }, opts), undefined);
  assert.equal(evaluate({ cwd: undefined }, opts), undefined);
  assert.equal(evaluate({ command: "cat /etc/passwd" }, opts), undefined);
  const blocked = evaluate({ path: "/etc/passwd" }, opts);
  assert.ok(blocked?.block && blocked.reason.includes("/etc/passwd") && blocked.reason.includes(WORK), String(blocked?.reason));
});

test("evaluate: relative paths are resolved against the policy's cwd, not refused", () => {
  for (const p of ["notes.txt", "./notes.txt", "a/b/c", "sub/../notes.txt"]) assert.equal(evaluate({ path: p }, opts), undefined, p);
  for (const p of ["../etc/passwd", "../../etc/passwd", "sub/../../etc/passwd"]) assert.equal(evaluate({ path: p }, opts)?.block, true, p);
  assert.equal(evaluate({ path: "passwd" }, { roots: ["/etc"], cwd: "/etc" }), undefined);
});

test("evaluate: nested arguments are seen; env maps are not policed; cycles terminate", () => {
  assert.equal(evaluate({ paths: ["/workspace/a", "/etc/passwd"] }, opts)?.block, true);
  assert.equal(evaluate({ target: { file_path: "/etc/passwd" } }, opts)?.block, true);
  assert.equal(evaluate({ a: { b: [{ path: "/etc/passwd" }] } }, opts)?.block, true);
  assert.equal(evaluate({ a: { b: [{ path: "/workspace/x" }] } }, opts), undefined);
  assert.equal(evaluate({ path: { command: "cat /etc/passwd" } }, opts), undefined);
  assert.equal(evaluate({ command: "make", env: { PATH: "/usr/bin", HOME: "/root" } }, opts), undefined);
  assert.equal(evaluate({ options: { environment: { PATH: "/usr/bin" } } }, opts), undefined);
  assert.equal(evaluate({ command: "make", env: { PATH: "/usr/bin" }, cwd: "/etc" }, opts)?.block, true);
  const cyclic: Record<string, unknown> = { path: "/workspace/ok" };
  cyclic.self = cyclic;
  assert.doesNotThrow(() => evaluate(cyclic, opts));
});
