import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as http from "node:http";
import * as os from "node:os";
import * as nodePath from "node:path";
import { Monitor, markRunning, webhookBody, webhookNotifier } from "./monitor.ts";

test("webhook bodies match what each receiver expects", () => {
  assert.deepEqual(webhookBody("feishu", "x"), { msg_type: "text", content: { text: "x" } });
  assert.deepEqual(webhookBody("wecom", "x"), { msgtype: "text", text: { content: "x" } });
  assert.deepEqual(webhookBody("slack", "x"), { text: "x" });
});

test("an issue is announced once when it starts and once when it clears", async () => {
  let now = 1_000_000;
  let free = 0.5;
  const said: string[] = [];
  const m = new Monitor({
    name: "test",
    stateDir: "/",
    log: () => {},
    notify: async (t) => void said.push(t),
    now: () => now,
    statfs: async () => ({ bavail: free * 1000, blocks: 1000, bsize: 4096 }),
    windowMs: 60_000,
    burst: 3,
  });
  assert.deepEqual(await m.check(), []);
  free = 0.1;
  await m.check();
  await m.check();
  assert.equal(said.length, 1, "a standing warning is not repeated");
  assert.match(said[0]!, /🟠 test: 10\.0%/);
  free = 0.01;
  await m.check();
  assert.match(said.at(-1)!, /🔴 test: only 1\.0%/, "escalation is announced");
  free = 0.5;
  await m.check();
  assert.match(said.at(-1)!, /✅ test: resolved/);

  for (let i = 0; i < 3; i++) m.record("sandboxes", `s-${i}: boom`);
  const issues = await m.check();
  assert.equal(issues[0]?.key, "sandboxes");
  assert.match(issues[0]!.message, /3 sandbox starts failed.*s-2: boom/);
  now += 61_000;
  assert.deepEqual(await m.check(), [], "failures age out of the window");

  m.hold("restore", "warn", "1 session(s) could not be restored");
  assert.equal((await m.check())[0]?.key, "restore");
  m.hold("restore", "warn", undefined);
  assert.deepEqual(await m.check(), []);
});

test("backup freshness: missing, stale, fresh", async () => {
  const dir = await fs.mkdtemp(nodePath.join(os.tmpdir(), "backups-"));
  try {
    const statfs = async () => ({ bavail: 900, blocks: 1000, bsize: 4096 });
    const m = (now: number) => new Monitor({ name: "t", stateDir: "/", backupDir: dir, log: () => {}, statfs, now: () => now });
    assert.match((await m(Date.now()).check())[0]!.message, /no backup found/);
    await fs.mkdir(nodePath.join(dir, "20261007T033000Z"));
    assert.deepEqual(await m(Date.now()).check(), []);
    assert.match((await m(Date.now() + 30 * 3600_000).check())[0]!.message, /hours old/);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("the notifier posts the receiver's format; an unclean previous run is detected", async () => {
  const got: unknown[] = [];
  const srv = http.createServer((req, res) => {
    let b = "";
    req.on("data", (c) => (b += c));
    req.on("end", () => {
      got.push(JSON.parse(b));
      res.end("{}");
    });
  });
  await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
  try {
    await webhookNotifier(`http://127.0.0.1:${(srv.address() as { port: number }).port}/hook`, "feishu", () => {})("hello");
    assert.deepEqual(got, [{ msg_type: "text", content: { text: "hello" } }]);
  } finally {
    srv.close();
  }
  const dir = await fs.mkdtemp(nodePath.join(os.tmpdir(), "marker-"));
  try {
    const first = await markRunning(dir);
    assert.equal(first.uncleanBefore, false);
    const crashed = await markRunning(dir); // the first never cleared: it "crashed"
    assert.equal(crashed.uncleanBefore, true);
    await crashed.clear();
    assert.equal((await markRunning(dir)).uncleanBefore, false, "a clean close clears it");
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
