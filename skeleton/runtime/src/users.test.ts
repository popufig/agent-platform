import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as nodePath from "node:path";
import { UserError, UserStore } from "./users.ts";

const tmp = () => fs.mkdtemp(nodePath.join(os.tmpdir(), "users-"));

test("PLATFORM_ADMINS seeds an empty store once; the file is owner-only", async () => {
  const dir = await tmp();
  try {
    const a = await UserStore.open(dir, ["Boss@Example.com"]);
    assert.deepEqual(a.list().map((u) => [u.login, u.role]), [["boss@example.com", "admin"]]);
    assert.equal((await fs.stat(nodePath.join(dir, "users.json"))).mode & 0o777, 0o600);
    await a.add("alice@example.com", "member", "boss@example.com");
    const b = await UserStore.open(dir, ["someone-else@example.com"]);
    assert.deepEqual(b.list().map((u) => u.login), ["boss@example.com", "alice@example.com"], "an existing store is never re-seeded");
    assert.equal(b.get("ALICE@example.com")?.role, "member", "lookups are case-insensitive");
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("the last admin stays; bad logins and roles are refused", async () => {
  const dir = await tmp();
  try {
    const s = await UserStore.open(dir, ["boss@example.com"]);
    await assert.rejects(s.remove("boss@example.com"), /last admin/);
    await assert.rejects(s.add("boss@example.com", "member", "x"), /at least one admin/, "demoting the only admin");
    await assert.rejects(s.add("not a login", "member", "x"), UserError);
    await assert.rejects(s.add("a@b.c", "owner" as never, "x"), /role/);
    await s.add("second@example.com", "admin", "boss@example.com");
    await s.remove("boss@example.com");
    assert.deepEqual(s.list().map((u) => u.login), ["second@example.com"]);
    await assert.rejects(s.remove("nobody@example.com"), /no user/);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
