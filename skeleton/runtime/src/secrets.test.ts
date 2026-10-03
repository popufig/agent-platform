import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as nodePath from "node:path";
import { AgentError } from "./agents.ts";
import { SecretStore } from "./secrets.ts";

const tmp = () => fs.mkdtemp(nodePath.join(os.tmpdir(), "secrets-"));

test("secrets are per Agent, owner-only, and listed by name only", async () => {
  const dir = await tmp();
  try {
    const s = await SecretStore.open(dir);
    await s.set("a", "API_TOKEN", "value-aaaa-1111");
    await s.set("b", "API_TOKEN", "value-bbbb-2222");
    assert.deepEqual(s.projected("a"), { API_TOKEN: "value-aaaa-1111" });
    assert.deepEqual(s.projected("c"), {});
    assert.deepEqual(s.names("a"), ["API_TOKEN"]);
    assert.equal((await fs.stat(nodePath.join(dir, "secrets.json"))).mode & 0o777, 0o600);
    const reopened = await SecretStore.open(dir);
    assert.deepEqual(reopened.projected("b"), { API_TOKEN: "value-bbbb-2222" });
    await reopened.removeAgent("a");
    assert.deepEqual(reopened.projected("a"), {});
    await assert.rejects(reopened.remove("b", "NOPE"), /no secret/);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("bad names and values are refused", async () => {
  const dir = await tmp();
  try {
    const s = await SecretStore.open(dir);
    for (const [name, value] of [["PATH", "long-enough"], ["HTTPS_PROXY", "long-enough"], ["ok_lower", "long-enough"], ["OK", "short"], ["OK", "two\nlines!"], ["OK", " padded-value"], ["OK", 42]] as const) {
      await assert.rejects(s.set("a", name, value), (e) => e instanceof AgentError, `${name}=${String(value)}`);
    }
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("redaction replaces only this Agent's values", async () => {
  const dir = await tmp();
  try {
    const s = await SecretStore.open(dir);
    await s.set("a", "API_TOKEN", "value-aaaa-1111");
    await s.set("b", "OTHER", "value-bbbb-2222");
    assert.equal(s.redact("a", "x value-aaaa-1111 y value-aaaa-1111"), "x [secret:API_TOKEN] y [secret:API_TOKEN]");
    assert.equal(s.redact("a", "value-bbbb-2222"), "value-bbbb-2222", "another Agent's value is not this Agent's secret");
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("a malformed file is refused", async () => {
  const dir = await tmp();
  try {
    await fs.writeFile(nodePath.join(dir, "secrets.json"), JSON.stringify({ a: { X: 1 } }));
    await assert.rejects(SecretStore.open(dir), /malformed/);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
