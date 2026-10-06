import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as nodePath from "node:path";
import { StateStore, portRangesFromEnv, type SessionRecord } from "./state.ts";

const tmp = () => fs.mkdtemp(nodePath.join(os.tmpdir(), "agent-platform-state-"));

const record = (store: StateStore, over: Partial<SessionRecord> = {}): SessionRecord => ({
  id: store.newSessionId(),
  templateId: "data",
  title: "t",
  actorId: "web:owner",
  ...store.allocatePorts(),
  createdAt: new Date().toISOString(),
  ...over,
});

test("secrets are generated once, owner-only, and stable across reopen", async () => {
  const dir = await tmp();
  try {
    const a = await StateStore.open(dir);
    assert.match(a.accessToken, /^[0-9a-f]{64}$/);
    assert.notEqual(a.accessToken, a.tokenSeed);
    for (const f of ["access-token", "token-seed"]) {
      assert.equal((await fs.stat(nodePath.join(dir, f))).mode & 0o777, 0o600, f);
    }
    assert.equal((await fs.stat(dir)).mode & 0o777, 0o700);
    const b = await StateStore.open(dir);
    assert.equal(b.accessToken, a.accessToken);
    assert.equal(b.tokenSeed, a.tokenSeed);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("records persist, ports are reused only after delete, transcripts go with the record", async () => {
  const dir = await tmp();
  try {
    const store = await StateStore.open(dir, { daemon: [9101, 9102], web: [8788, 8789] });
    const r1 = record(store);
    await store.add(r1);
    const r2 = record(store);
    await store.add(r2);
    assert.deepEqual([r1.daemonPort, r2.daemonPort], [9101, 9102]);
    assert.throws(() => store.allocatePorts(), /no free port/);

    await fs.mkdir(store.conversationDir(r1.id), { recursive: true });
    await fs.writeFile(nodePath.join(store.conversationDir(r1.id), "log.jsonl"), "{}\n");
    await store.remove(r1.id);
    await assert.rejects(fs.stat(store.conversationDir(r1.id)));
    assert.deepEqual(store.allocatePorts(), { daemonPort: 9101, webPort: 8788 });

    const reopened = await StateStore.open(dir);
    assert.deepEqual(reopened.sessions(), [r2]);
    assert.equal((await fs.stat(nodePath.join(dir, "sessions.json"))).mode & 0o777, 0o600);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("a malformed registry is refused, not guessed at", async () => {
  const dir = await tmp();
  try {
    await StateStore.open(dir);
    await fs.writeFile(nodePath.join(dir, "sessions.json"), JSON.stringify([{ id: "../../etc" }]));
    await assert.rejects(StateStore.open(dir), /malformed/);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("conversation directories accept only well-formed session ids", async () => {
  const dir = await tmp();
  try {
    const store = await StateStore.open(dir);
    assert.throws(() => store.conversationDir("../x"), /invalid session id/);
    assert.throws(() => store.conversationDir("s-XYZ"), /invalid session id/);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("port ranges come from the environment and must not overlap", () => {
  assert.deepEqual(portRangesFromEnv({}), { daemon: [21000, 21999], web: [20000, 20999] });
  assert.deepEqual(portRangesFromEnv({ SESSION_PORTS: "30000-34999" }).web, [30000, 34999]);
  assert.throws(() => portRangesFromEnv({ SESSION_PORTS: "21500-22000" }), /overlap/);
  assert.throws(() => portRangesFromEnv({ SESSION_PORTS: "80-90" }), /must look like/);
  assert.throws(() => portRangesFromEnv({ SESSION_PORTS: "30000-20000" }), /must look like/);
});
