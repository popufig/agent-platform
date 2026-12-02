// Bounded process-ownership research, not a self-use implementation or formal RED/GREEN.
import assert from "node:assert/strict";
import { fork } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath, pathToFileURL } from "node:url";

const [mode, databasePath] = process.argv.slice(2);

function openExisting(path) {
  const uri = pathToFileURL(path);
  uri.searchParams.set("mode", "rw");
  return new DatabaseSync(uri, { timeout: 100, allowExtension: false });
}

if (mode !== undefined) {
  let database;
  try {
    database = mode === "owner" ? new DatabaseSync(databasePath) : openExisting(databasePath);
    database.exec("PRAGMA locking_mode = EXCLUSIVE; PRAGMA synchronous = FULL;");
    if (mode === "owner") {
      database.exec(`PRAGMA journal_mode = DELETE;
        BEGIN EXCLUSIVE;
        CREATE TABLE probe_rows(id INTEGER PRIMARY KEY, value TEXT NOT NULL) STRICT;
        INSERT INTO probe_rows VALUES (1, 'committed');
        COMMIT;`);
      process.on("message", (command) => {
        if (command === "uncommitted") {
          database.exec("BEGIN EXCLUSIVE; INSERT INTO probe_rows VALUES (2, 'uncommitted');");
          process.send({ kind: "UNCOMMITTED", transaction: database.isTransaction });
        } else if (command === "close") {
          database.close();
          process.disconnect();
        }
      });
      process.send({ kind: "OWNER", transaction: database.isTransaction });
    } else {
      database.exec("BEGIN EXCLUSIVE");
      const rows = database.prepare("SELECT id, value FROM probe_rows ORDER BY id").all();
      database.exec("COMMIT");
      database.close();
      process.send({ kind: "OPENED", rows });
      process.disconnect();
    }
  } catch (error) {
    if (database?.isOpen) database.close();
    process.send({ kind: "ERROR", code: error.code, errcode: error.errcode, message: error.message });
    process.disconnect();
  }
} else {
  assert.equal(process.versions.node, "24.15.0", "Use the pinned Node runtime");
  const directory = mkdtempSync(join(tmpdir(), "agent-platform-personal-ownership-"));
  const children = new Set();
  const checks = [];
  function message(child) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        child.kill("SIGKILL");
        reject(new Error("Probe child timed out"));
      }, 10_000);
      child.once("message", (value) => { clearTimeout(timer); resolve(value); });
      child.once("error", (error) => { clearTimeout(timer); reject(error); });
      child.once("exit", () => { clearTimeout(timer); reject(new Error("Probe child exited before message")); });
    });
  }
  function start(childMode, path) {
    const child = fork(fileURLToPath(import.meta.url), [childMode, path], {
      execPath: process.execPath,
      stdio: ["ignore", "ignore", "ignore", "ipc"],
    });
    children.add(child);
    child.once("exit", () => children.delete(child));
    return { child, ready: message(child), exited: once(child, "exit") };
  }
  async function contender(path) {
    const run = start("contender", path);
    const result = await run.ready;
    await run.exited;
    return result;
  }
  function locked(result, name) {
    assert.equal(result.kind, "ERROR", name);
    assert.equal(result.errcode, 5, name); // SQLITE_BUSY, not an unrelated open failure.
    checks.push({ name, outcome: "PASS", sqliteErrcode: result.errcode });
  }
  function committedOnly(result, name) {
    assert.equal(result.kind, "OPENED", name);
    assert.deepEqual(result.rows, [{ id: 1, value: "committed" }], name);
    checks.push({ name, outcome: "PASS" });
  }
  try {
    for (const end of ["close", "kill-after-commit", "kill-in-transaction"]) {
      const path = join(directory, `${end}.sqlite`);
      const owner = start("owner", path);
      assert.deepEqual(await owner.ready, { kind: "OWNER", transaction: false });
      locked(await contender(path), `${end}: second process denied after COMMIT`);
      if (end === "kill-in-transaction") {
        const pending = message(owner.child);
        owner.child.send("uncommitted");
        assert.deepEqual(await pending, { kind: "UNCOMMITTED", transaction: true });
        locked(await contender(path), `${end}: second process denied during transaction`);
      }
      if (end === "close") owner.child.send("close");
      else owner.child.kill("SIGKILL");
      const [exitCode, signal] = await owner.exited;
      if (end === "close") assert.equal(exitCode, 0);
      else assert.equal(signal, "SIGKILL");
      committedOnly(await contender(path), `${end}: reopen retains only committed rows`);
    }
    console.log(JSON.stringify({
      kind: "RESEARCH_ONLY",
      node: process.versions.node,
      sqlite: process.versions.sqlite,
      platform: process.platform,
      directory,
      checks,
      limits: [
        "Synthetic SQL only; no application schema, authentication or model call",
        "Single node:sqlite driver and local filesystem; no mixed-driver guarantee",
        "SIGKILL is not power-loss or filesystem-failure qualification",
        "No original file was deleted; each schedule uses a fresh research database",
      ],
    }, null, 2));
  } finally {
    for (const child of children) child.kill("SIGKILL");
  }
}
