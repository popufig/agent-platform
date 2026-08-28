import assert from "node:assert/strict";
import * as crypto from "node:crypto";
import { fork, type ChildProcess } from "node:child_process";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as nodePath from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  acquireFleetMutationLock,
  FLEET_MUTATION_LOCK_BUSY_TIMEOUT_MS,
  FleetMutationLockUnavailableError,
  fleetAuthorityDatabasePath,
  fleetMutationLockDatabasePath,
  isSqliteLockUnavailable,
  withFleetMutationLock,
} from "./fleet.ts";

const HERE = nodePath.dirname(fileURLToPath(import.meta.url));
const CHILD = nodePath.join(HERE, "fleet-mutation-lock-child.ts");

type ChildMessage =
  | { readonly type: "ready" }
  | { readonly type: "acquired" }
  | { readonly type: "unavailable"; readonly code: "FLEET_MUTATION_LOCK_UNAVAILABLE" }
  | { readonly type: "released" }
  | { readonly type: "fatal"; readonly message: string };

interface LockChild {
  readonly child: ChildProcess;
  readonly diagnostics: { output: string };
  readonly exit: Promise<{ code: number | null; signal: NodeJS.Signals | null }>;
}

function fixture(): {
  fleet: { specPath: string };
  root: string;
  databasePath: string;
  legacyFileLockPath: string;
} {
  const fleet = { specPath: nodePath.join(os.tmpdir(), `fleet-mutation-lock-${crypto.randomUUID()}.json`) };
  const root = nodePath.dirname(fleetAuthorityDatabasePath(fleet));
  return {
    fleet,
    root,
    databasePath: fleetMutationLockDatabasePath(fleet),
    legacyFileLockPath: nodePath.join(root, "mutation.lock"),
  };
}

async function cleanup(root: string): Promise<void> {
  await fs.rm(root, { recursive: true, force: true });
}

function spawnLockChild(specPath: string): LockChild {
  const diagnostics = { output: "" };
  const child = fork(CHILD, [specPath], {
    cwd: HERE,
    execArgv: ["--import", "tsx"],
    stdio: ["ignore", "pipe", "pipe", "ipc"],
  });
  child.stdout?.on("data", (chunk) => { diagnostics.output += chunk.toString(); });
  child.stderr?.on("data", (chunk) => { diagnostics.output += chunk.toString(); });
  const exit = new Promise<{ code: number | null; signal: NodeJS.Signals | null }>((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", (code, signal) => resolve({ code, signal }));
  });
  return { child, diagnostics, exit };
}

function nextMessage(handle: LockChild, timeoutMs = 5_000): Promise<ChildMessage> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`mutation-lock child message timeout: ${handle.diagnostics.output}`)),
      timeoutMs,
    );
    const onExit = (code: number | null, signal: NodeJS.Signals | null) => {
      clearTimeout(timer);
      reject(new Error(
        `mutation-lock child exited before its message (${String(code)}/${String(signal)}): ` +
          handle.diagnostics.output,
      ));
    };
    handle.child.once("exit", onExit);
    handle.child.once("message", (message: unknown) => {
      clearTimeout(timer);
      handle.child.off("exit", onExit);
      if (typeof message !== "object" || message === null || !("type" in message)) {
        reject(new Error(`invalid mutation-lock child message ${JSON.stringify(message)}`));
        return;
      }
      const typed = message as ChildMessage;
      if (typed.type === "fatal") {
        reject(new Error(`mutation-lock child failed: ${typed.message}; ${handle.diagnostics.output}`));
        return;
      }
      resolve(typed);
    });
  });
}

function send(handle: LockChild, message: { readonly type: "acquire" | "release" }): Promise<void> {
  return new Promise((resolve, reject) => {
    handle.child.send(message, (error) => (error ? reject(error) : resolve()));
  });
}

async function readyChild(specPath: string): Promise<LockChild> {
  const handle = spawnLockChild(specPath);
  assert.deepEqual(await nextMessage(handle), { type: "ready" }, handle.diagnostics.output);
  return handle;
}

async function acquireChild(handle: LockChild): Promise<ChildMessage> {
  const outcome = nextMessage(handle);
  await send(handle, { type: "acquire" });
  return await outcome;
}

async function releaseChild(handle: LockChild): Promise<void> {
  const released = nextMessage(handle);
  await send(handle, { type: "release" });
  assert.deepEqual(await released, { type: "released" }, handle.diagnostics.output);
  assert.deepEqual(await handle.exit, { code: 0, signal: null }, handle.diagnostics.output);
}

async function stopChild(handle: LockChild): Promise<void> {
  if (handle.child.exitCode === null && handle.child.signalCode === null) handle.child.kill("SIGKILL");
  await handle.exit.catch(() => undefined);
}

async function settleWithin<T>(promise: Promise<T>, timeoutMs: number, message: string): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(message)), timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

test("the dedicated owner-only SQLite lock has strict versioned schema and no file-lock protocol", async () => {
  const { fleet, root, databasePath, legacyFileLockPath } = fixture();
  await cleanup(root);
  const release = await acquireFleetMutationLock(fleet);
  await release();
  try {
    assert.notEqual(databasePath, fleetAuthorityDatabasePath(fleet));
    const stat = await fs.lstat(databasePath);
    assert.equal(stat.isFile(), true);
    assert.equal(stat.mode & 0o777, 0o600);
    await assert.rejects(fs.access(legacyFileLockPath), (error: NodeJS.ErrnoException) => error.code === "ENOENT");

    const database = new DatabaseSync(databasePath, { readOnly: true });
    try {
      assert.equal(
        (database.prepare("PRAGMA application_id").get() as { application_id: number }).application_id,
        0x41504d4c,
      );
      assert.equal((database.prepare("PRAGMA user_version").get() as { user_version: number }).user_version, 1);
      const tables = database
        .prepare(
          `SELECT name, strict
           FROM pragma_table_list
           WHERE name LIKE 'fleet_mutation_lock_%'
           ORDER BY name`,
        )
        .all()
        .map((row) => ({
          name: (row as { name: string }).name,
          strict: (row as { strict: number }).strict,
        }));
      assert.deepEqual(tables, [
        { name: "fleet_mutation_lock_metadata", strict: 1 },
        { name: "fleet_mutation_lock_owner", strict: 1 },
      ]);
      const owner = database
        .prepare("SELECT owner_id, owner_pid, acquired_at FROM fleet_mutation_lock_owner WHERE singleton = 1")
        .get() as { owner_id: string; owner_pid: number; acquired_at: string };
      assert.match(owner.owner_id, /^[0-9a-f-]{36}$/);
      assert.equal(owner.owner_pid, process.pid, "PID is retained only as committed diagnostic evidence");
      assert.equal(typeof owner.acquired_at, "string");
    } finally {
      database.close();
    }
  } finally {
    await cleanup(root);
  }
});

test("an exact live SQLite owner fails a peer closed with a typed bounded result", async () => {
  const { fleet, root } = fixture();
  await cleanup(root);
  const release = await acquireFleetMutationLock(fleet);
  try {
    const attempt = assert.rejects(
      acquireFleetMutationLock(fleet),
      (error: unknown) =>
        error instanceof FleetMutationLockUnavailableError &&
        error.code === "FLEET_MUTATION_LOCK_UNAVAILABLE",
    );
    await settleWithin(
      attempt,
      FLEET_MUTATION_LOCK_BUSY_TIMEOUT_MS + 2_000,
      `SQLite lock did not honor ${FLEET_MUTATION_LOCK_BUSY_TIMEOUT_MS} ms timeout`,
    );
  } finally {
    await release();
  }
  const releaseAfterFailedPeer = await acquireFleetMutationLock(fleet);
  await releaseAfterFailedPeer();
  await cleanup(root);
});

test("extended SQLITE_BUSY and SQLITE_LOCKED result codes retain their primary contention class", () => {
  for (const errcode of [5, 6, 5 | (2 << 8), 6 | (3 << 8), 5 | (99 << 8)]) {
    const error = Object.assign(new Error("synthetic SQLite extended result"), { errcode });
    assert.equal(isSqliteLockUnavailable(error), true, `errcode ${errcode} lost its primary result class`);
  }
  assert.equal(
    isSqliteLockUnavailable(Object.assign(new Error("not contention"), { errcode: 7 | (2 << 8) })),
    false,
  );
});

test("unlink or replacement of the live lock database inode fails release closed", async () => {
  const { fleet, root, databasePath } = fixture();
  await cleanup(root);
  try {
    await assert.rejects(
      withFleetMutationLock(fleet, async () => {
        await fs.rm(databasePath);
        await fs.writeFile(databasePath, "replacement must never become a second lock domain", { mode: 0o600 });
      }),
      /unlinked, replaced, or changed|path disappeared/,
    );
  } finally {
    await cleanup(root);
  }
});

test("operation and release failures are preserved together", async () => {
  const { fleet, root, databasePath } = fixture();
  await cleanup(root);
  const operationFailure = new Error("synthetic fleet mutation failure");
  try {
    await assert.rejects(
      withFleetMutationLock(fleet, async () => {
        await fs.rm(databasePath);
        await fs.writeFile(databasePath, "replacement", { mode: 0o600 });
        throw operationFailure;
      }),
      (error: unknown) => {
        assert.ok(error instanceof AggregateError);
        assert.equal(error.errors[0], operationFailure);
        assert.match(String(error.errors[1]), /unlinked, replaced, or changed|path disappeared/);
        return true;
      },
    );
  } finally {
    await cleanup(root);
  }
});

test("an unknown lock schema version fails closed without migration", async () => {
  const { fleet, root, databasePath } = fixture();
  await cleanup(root);
  const release = await acquireFleetMutationLock(fleet);
  await release();
  const tamper = new DatabaseSync(databasePath);
  try {
    tamper.exec("PRAGMA user_version = 2");
  } finally {
    tamper.close();
  }
  try {
    await assert.rejects(acquireFleetMutationLock(fleet), /unsupported fleet mutation lock database identity\/version/);
    const audit = new DatabaseSync(databasePath, { readOnly: true });
    try {
      assert.equal((audit.prepare("PRAGMA user_version").get() as { user_version: number }).user_version, 2);
    } finally {
      audit.close();
    }
  } finally {
    await cleanup(root);
  }
});

test("SIGKILL releases the SQLite transaction lock without stale-owner recovery", { timeout: 20_000 }, async () => {
  const { fleet, root, legacyFileLockPath } = fixture();
  await cleanup(root);
  const owner = await readyChild(fleet.specPath);
  try {
    assert.deepEqual(await acquireChild(owner), { type: "acquired" }, owner.diagnostics.output);
    assert.equal(owner.child.kill("SIGKILL"), true);
    assert.deepEqual(await owner.exit, { code: null, signal: "SIGKILL" }, owner.diagnostics.output);

    const release = await acquireFleetMutationLock(fleet);
    await release();
    await assert.rejects(fs.access(legacyFileLockPath), (error: NodeJS.ErrnoException) => error.code === "ENOENT");
  } finally {
    await stopChild(owner);
    await cleanup(root);
  }
});

test("two real contenders released at one barrier after SIGKILL produce exactly one holder", { timeout: 20_000 }, async () => {
  const { fleet, root } = fixture();
  await cleanup(root);
  const killedOwner = await readyChild(fleet.specPath);
  const contenders: LockChild[] = [];
  try {
    assert.deepEqual(await acquireChild(killedOwner), { type: "acquired" }, killedOwner.diagnostics.output);
    assert.equal(killedOwner.child.kill("SIGKILL"), true);
    assert.deepEqual(await killedOwner.exit, { code: null, signal: "SIGKILL" }, killedOwner.diagnostics.output);

    contenders.push(await readyChild(fleet.specPath), await readyChild(fleet.specPath));
    const outcomes = contenders.map((contender) => nextMessage(contender));
    await Promise.all(contenders.map((contender) => send(contender, { type: "acquire" })));
    const messages = await Promise.all(outcomes);
    assert.equal(messages.filter((message) => message.type === "acquired").length, 1, JSON.stringify(messages));
    assert.deepEqual(
      messages.filter((message) => message.type === "unavailable"),
      [{ type: "unavailable", code: "FLEET_MUTATION_LOCK_UNAVAILABLE" }],
    );

    const winnerIndex = messages.findIndex((message) => message.type === "acquired");
    const loserIndex = winnerIndex === 0 ? 1 : 0;
    assert.deepEqual(await contenders[loserIndex]!.exit, { code: 0, signal: null });
    await releaseChild(contenders[winnerIndex]!);

    const finalOwner = await readyChild(fleet.specPath);
    contenders.push(finalOwner);
    assert.deepEqual(await acquireChild(finalOwner), { type: "acquired" }, finalOwner.diagnostics.output);
    await releaseChild(finalOwner);
  } finally {
    await stopChild(killedOwner);
    await Promise.all(contenders.map((contender) => stopChild(contender)));
    await cleanup(root);
  }
});
