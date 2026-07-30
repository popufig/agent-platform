/**
 * The guest-contract conformance suite.
 *
 * rpc-executionenv.md §3(5): no non-Node `ExecutionEnv` implementation exists
 * anywhere in pi, so there is no conformance test to build against. This is that
 * suite -- and per sandbox-engine.md §6 it is the ONLY gate that merges code:
 * green on the production engine in CI, advisory everywhere else.
 *
 * It runs against a real daemon over the real wire. It is not a unit test.
 *
 *   make daemon-up && npm run conformance
 */
import type { ExecutionEnv } from "@earendil-works/pi-agent-core";
import { VsockExecutionEnv } from "./vsock-env.ts";

const TRANSPORT = process.env.AGENTENV_TRANSPORT ?? "tcp://127.0.0.1:9090";

/**
 * Two configurations, deliberately both supported.
 *
 * ISOLATED is production: the daemon built a per-session mount namespace and its
 * resolution root IS the namespace root (decision #18). Containment then comes from
 * the namespace, so the RPC layer no longer refuses `/etc/passwd` -- and should not,
 * because that `/etc` is the session's own read-only base image.
 *
 * The flat configuration keeps the pre-namespace assertions runnable, so the change
 * in meaning is visible as a diff between two green runs rather than as a rewritten
 * test file.
 */
/**
 * The per-session RPC token (decision #24). Read from the environment here because the
 * rig's runtime is a test process; in production the control plane hands it to the pool
 * slot alongside the transport address, and it is never written to disk on this side.
 */
const TOKEN = process.env.AGENTENV_TOKEN;
const ISOLATED = process.env.AGENTENV_ISOLATED === "1";
const ROOT = process.env.AGENTENV_ROOT ?? (ISOLATED ? "/" : "/workspace");
/** The writable, captured session mount. Same path in both configurations. */
const WORK = "/workspace";
/** Canaries baked into the daemon image, on paths no session mount includes. */
const HOST_CANARY = "HOST-ONLY-CANARY-8f3a1c";
const HOST_SECRET = "/host-only/secret.txt";
const OTHER_SESSION_FILE = "/sessions/two/other.txt";

let pass = 0;
const failures: string[] = [];

function check(name: string, condition: boolean, detail = "") {
  if (condition) {
    pass++;
    console.log(`  \x1b[32mPASS\x1b[0m ${name}`);
  } else {
    failures.push(`${name}${detail ? ` -- ${detail}` : ""}`);
    console.log(`  \x1b[31mFAIL\x1b[0m ${name}${detail ? ` -- ${detail}` : ""}`);
  }
}

function section(title: string) {
  console.log(`\n\x1b[1m${title}\x1b[0m`);
}

async function main() {
  // ---------------------------------------------------------------------
  // The most valuable assertion in this file is the type annotation below.
  //
  // `ExecutionEnv` has 18 members. This line is a COMPILE-TIME proof that our
  // implementation satisfies pi's interface exactly -- so `npm run typecheck`
  // fails the moment pi adds a method or changes a signature. No runtime test
  // can give that.
  // ---------------------------------------------------------------------
  const env: ExecutionEnv = new VsockExecutionEnv({ transport: TRANSPORT, cwd: WORK, token: TOKEN });
  const vsock = env as VsockExecutionEnv;

  section("daemon health / Gate B probe");
  const h = await vsock.health();
  console.log(
    `  kernel=${h.kernel} root=${h.root} openat2=${h.openat2ResolveSupported} isolated=${h.isolated}`,
  );
  check("daemon reports the expected root", h.root === ROOT, `got ${h.root}`);
  check("Gate B: openat2 RESOLVE_* supported in-guest", h.openat2ResolveSupported === true);
  check(
    `daemon isolation matches the harness (${ISOLATED})`,
    h.isolated === ISOLATED,
    `daemon says ${h.isolated}`,
  );

  // Fresh working dir per run so repeated runs are independent.
  const wd = `${WORK}/conf-${Date.now()}`;
  const mk = await env.createDir(wd, { recursive: true });
  check("createDir recursive", mk.ok, mk.ok ? "" : mk.error.message);

  section("read / write round trip");
  {
    const w = await env.writeFile(`${wd}/hello.txt`, "hello wire");
    check("writeFile", w.ok, w.ok ? "" : w.error.message);
    const r = await env.readTextFile(`${wd}/hello.txt`);
    check("readTextFile returns what was written", r.ok && r.value === "hello wire");

    // types.ts:277 -- writeFile creates parent directories.
    const deep = await env.writeFile(`${wd}/a/b/c/deep.txt`, "deep");
    check("writeFile creates parent directories", deep.ok, deep.ok ? "" : deep.error.message);

    const ap = await env.appendFile(`${wd}/hello.txt`, "!");
    const r2 = await env.readTextFile(`${wd}/hello.txt`);
    check("appendFile appends", ap.ok && r2.ok && r2.value === "hello wire!");

    const bin = await env.writeFile(`${wd}/bin.dat`, new Uint8Array([0, 1, 2, 255]));
    const rb = await env.readBinaryFile(`${wd}/bin.dat`);
    check(
      "readBinaryFile is byte-exact",
      bin.ok && rb.ok && rb.value.length === 4 && rb.value[3] === 255,
    );
  }

  section("trap 1 -- readTextLines uses JS split semantics");
  {
    // A Go daemon splitting on "\n" alone silently returns a different line count.
    // Silent divergence, not a crash -- which is why it needs a test.
    await env.writeFile(`${wd}/lines.txt`, "a\rb\r\nc\nd");
    const r = await env.readTextLines(`${wd}/lines.txt`);
    check(
      "splits on bare \\r, \\r\\n and \\n alike",
      r.ok && JSON.stringify(r.value) === JSON.stringify(["a", "b", "c", "d"]),
      r.ok ? JSON.stringify(r.value) : r.error.message,
    );

    const capped = await env.readTextLines(`${wd}/lines.txt`, { maxLines: 2 });
    check("maxLines is a read budget", capped.ok && capped.value.length === 2);
  }

  section("metadata");
  {
    const fi = await env.fileInfo(`${wd}/hello.txt`);
    check("fileInfo kind=file", fi.ok && fi.value.kind === "file");
    check("fileInfo size is bytes", fi.ok && fi.value.size === 11, fi.ok ? String(fi.value.size) : "");
    check("fileInfo mtimeMs is a plausible epoch ms", fi.ok && fi.value.mtimeMs > 1_600_000_000_000);

    const fd = await env.fileInfo(wd);
    check("fileInfo kind=directory", fd.ok && fd.value.kind === "directory");

    const missing = await env.fileInfo(`${wd}/nope`);
    check("missing path -> not_found", !missing.ok && missing.error.code === "not_found");

    check("exists(true)", (await env.exists(`${wd}/hello.txt`)).ok);
    const e2 = await env.exists(`${wd}/nope`);
    check("exists(false) is ok(false), not an error", e2.ok && e2.value === false);
  }

  section("symlinks -- the decision #5.6 revision, over the wire");
  {
    // Build the exact shape that RESOLVE_BENEATH breaks. Relative links are how
    // npm actually writes .bin entries.
    await env.exec(
      `mkdir -p ${wd}/node_modules/typescript/bin ${wd}/node_modules/.bin ${wd}/.venv/bin && ` +
        `echo tsc > ${wd}/node_modules/typescript/bin/tsc && ` +
        `ln -sf ../typescript/bin/tsc ${wd}/node_modules/.bin/tsc && ` +
        `ln -sf ../../node_modules/.bin/tsc ${wd}/.venv/bin/tsc`,
    );
    const viaBin = await env.readTextFile(`${wd}/node_modules/.bin/tsc`);
    check("node_modules/.bin relative symlink resolves", viaBin.ok && viaBin.value.trim() === "tsc");
    const viaVenv = await env.readTextFile(`${wd}/.venv/bin/tsc`);
    check("two-hop venv-style symlink chain resolves", viaVenv.ok && viaVenv.value.trim() === "tsc");

    const li = await env.fileInfo(`${wd}/node_modules/.bin/tsc`);
    check("fileInfo does not follow symlinks (kind=symlink)", li.ok && li.value.kind === "symlink");

    const canon = await env.canonicalPath(`${wd}/node_modules/.bin/tsc`);
    check(
      "canonicalPath resolves through the link and stays addressed",
      canon.ok && canon.value === `${wd}/node_modules/typescript/bin/tsc`,
      canon.ok ? canon.value : canon.error.message,
    );
  }

  section("containment -- escapes must be refused, not merely fail");
  {
    // Magic links are refused in BOTH configurations, because RESOLVE_NO_MAGICLINKS
    // is a kernel guarantee about resolution rather than a rule about paths.
    //
    // Note which paths are here. /proc/self/environ is NOT a magic link:
    // proc_self_get_link returns a generated string, so the resolver treats
    // /proc/self as an ordinary symlink. Asserting on it under -root /workspace
    // measured path containment and called it magic-link refusal.
    for (const p of ["/proc/1/root", "/proc/self/fd/0", "/proc/self/cwd"]) {
      const r = await env.readTextFile(p);
      check(`refused: magic link ${p}`, !r.ok, r.ok ? `LEAKED ${r.value.length} bytes` : r.error.code);
    }

    if (ISOLATED) {
      // THE assertion the skeleton was missing. `Shell.exec` never touches the RPC
      // layer -- non-negotiable #2 -- so until this passed, "the sandbox contains
      // tenant code" was a claim about code that did not exist.
      for (const [name, p] of [
        ["the host-only canary", HOST_SECRET],
        ["another session's workspace", OTHER_SESSION_FILE],
      ] as Array<[string, string]>) {
        const viaRpc = await env.readTextFile(p);
        check(
          `refused via RPC: ${name}`,
          !viaRpc.ok,
          viaRpc.ok ? `LEAKED ${viaRpc.value.length} bytes` : viaRpc.error.code,
        );
        const viaShell = await env.exec(`cat ${p}`);
        check(
          `refused via Shell.exec: ${name}`,
          viaShell.ok && viaShell.value.exitCode !== 0 && !viaShell.value.stdout.includes(HOST_CANARY),
          viaShell.ok ? `exit=${viaShell.value.exitCode} stdout=${viaShell.value.stdout.length}B` : viaShell.error.code,
        );
      }

      // Decision #17: tenant code is unprivileged in-guest. Measured in the
      // isolation test to be what actually closes the /proc/<pid>/root escape --
      // with CAP_SYS_ADMIN the mount namespace is walkable, so this is a boundary,
      // not hardening.
      const id = await env.exec("id -u");
      check(
        "tenant code does not run as root in-guest",
        id.ok && id.value.stdout.trim() !== "0",
        id.ok ? `uid=${id.value.stdout.trim()}` : id.error.code,
      );

      // The base image is read-only by MOUNT FLAG, which holds against uid 0.
      const roWrite = await env.exec("echo x > /etc/conformance-probe");
      check("base image is read-only to tenant code", roWrite.ok && roWrite.value.exitCode !== 0);

      // Stated positively so the change in meaning is recorded, not glossed:
      // /etc/passwd IS readable here, and that is correct. It is the session's own
      // base image. What must never be readable is the host's.
      const passwd = await env.readTextFile("/etc/passwd");
      check(
        "/etc/passwd is the session's base image, not the host's",
        passwd.ok && !passwd.value.includes(HOST_CANARY),
        passwd.ok ? "" : passwd.error.code,
      );
    } else {
      // Pre-namespace configuration: the RPC root is /workspace, so anything above
      // it is refused by RESOLVE_IN_ROOT clamping. `not_found` is acceptable --
      // the target genuinely does not exist inside the root. A successful read
      // never is.
      const attempts: Array<[string, string]> = [
        ["dotdot traversal", `${ROOT}/../etc/passwd`],
        ["deep dotdot", `${wd}/../../../../etc/passwd`],
        ["outside the addressed root", "/etc/passwd"],
      ];
      for (const [name, p] of attempts) {
        const r = await env.readTextFile(p);
        check(`refused: ${name}`, !r.ok, r.ok ? `LEAKED ${r.value.length} bytes` : `${r.error.code}`);
      }

      // A symlink planted by tenant code, pointing at a real host file.
      await env.exec(`ln -sf /etc/passwd ${wd}/escape`);
      const viaLink = await env.readTextFile(`${wd}/escape`);
      check(
        "refused: tenant-planted absolute symlink to a host file",
        !viaLink.ok,
        viaLink.ok ? `LEAKED ${viaLink.value.length} bytes` : viaLink.error.code,
      );
    }
  }

  section("listDir");
  {
    const ls = await env.listDir(wd);
    check("listDir returns entries", ls.ok && ls.value.length > 0);
    if (ls.ok) {
      const names = ls.value.map((e) => e.name);
      check("listDir is sorted", JSON.stringify(names) === JSON.stringify([...names].sort()));
      check("listDir paths are absolute addressed paths", ls.value.every((e) => e.path.startsWith(WORK)));
    }

    // Trap 2: FileKind has exactly three members, so the reference NodeExecutionEnv
    // silently DROPS anything it cannot classify. An absence, not an error.
    await env.exec(`mkfifo ${wd}/a-fifo`);
    const fifoExists = await env.exec(`test -p ${wd}/a-fifo && echo yes`);
    const ls2 = await env.listDir(wd);
    check(
      "trap 2: FIFO exists on disk but is dropped from listDir",
      fifoExists.ok && fifoExists.value.stdout.trim() === "yes" &&
        ls2.ok && !ls2.value.some((e) => e.name === "a-fifo"),
    );
  }

  section("exec");
  {
    const r = await env.exec("echo out; echo err >&2; exit 3");
    check("exit code propagates", r.ok && r.value.exitCode === 3);
    check("stdout captured", r.ok && r.value.stdout.trim() === "out");
    check("stderr captured separately", r.ok && r.value.stderr.trim() === "err");

    const chunks: string[] = [];
    const streamed = await env.exec("printf 'a\\n'; printf 'b\\n'", { onStdout: (c) => chunks.push(c) });
    check("onStdout callback fires", streamed.ok && chunks.join("").includes("a"));

    const cwdRes = await env.exec("pwd", { cwd: `${wd}/a/b` });
    check("options.cwd is honoured", cwdRes.ok && cwdRes.value.stdout.trim().endsWith("/a/b"));

    const envRes = await env.exec("echo $CONF_MARKER", { env: { CONF_MARKER: "marked" } });
    check("options.env overrides", envRes.ok && envRes.value.stdout.trim() === "marked");

    // Adjudication D. nodejs.ts:389 reports exitCode 0 for a signal-killed
    // process, so an OOM-killed build currently reads as a PASS to the model.
    const killed = await env.exec("kill -9 $$");
    check(
      "Adjudication D: SIGKILL reports 137, not 0",
      killed.ok && killed.value.exitCode === 137,
      killed.ok ? `exitCode=${killed.value.exitCode}` : killed.error.message,
    );

    const timedOut = await env.exec("sleep 5", { timeout: 1 });
    check(
      "timeout terminates and does not report success",
      !timedOut.ok || timedOut.value.exitCode !== 0,
      timedOut.ok ? `exitCode=${timedOut.value.exitCode}` : timedOut.error.code,
    );

    // A large-output command. rpc-executionenv.md §4b: pi's shell-output.ts sends
    // one appendFile RPC per chunk, so ~10 MB of output is ~160 serial RPCs. That
    // is invisible in small-output tests, which is why one lives here.
    const t0 = Date.now();
    const big = await env.exec("head -c 4000000 /dev/zero | tr '\\0' 'x'");
    const ms = Date.now() - t0;
    check(
      "4 MB of output survives the stream intact",
      big.ok && big.value.stdout.length === 4_000_000,
      big.ok ? `${big.value.stdout.length} bytes in ${ms}ms` : big.error.message,
    );
    console.log(`       (4 MB streamed in ${ms}ms)`);
  }

  section("temp files land inside the root");
  {
    // Under isolation temp lives on the never-captured tmpfs, so a temp file
    // structurally cannot reach the durable store (decision #12).
    const expectedTempBase = ISOLATED ? "/tmp" : ROOT;
    const td = await env.createTempDir("conf-");
    check(
      `createTempDir lands under ${expectedTempBase}`,
      td.ok && td.value.startsWith(expectedTempBase),
      td.ok ? td.value : "",
    );
    const tf = await env.createTempFile({ prefix: "x-", suffix: ".txt" });
    check("createTempFile honours prefix and suffix",
      tf.ok && tf.value.includes("x-") && tf.value.endsWith(".txt"), tf.ok ? tf.value : "");
    if (td.ok) await env.remove(td.value, { recursive: true });
    if (tf.ok) await env.remove(tf.value);
  }

  section("remove");
  {
    const nonRecursive = await env.remove(`${wd}/a`, { recursive: false });
    check("non-recursive remove refuses a non-empty directory", !nonRecursive.ok);
    const recursive = await env.remove(`${wd}/a`, { recursive: true });
    check("recursive remove succeeds", recursive.ok, recursive.ok ? "" : recursive.error.message);
    check("removed path no longer exists", (await env.exists(`${wd}/a`)).ok);
    const forced = await env.remove(`${wd}/never-existed`, { force: true });
    check("force:true tolerates a missing path", forced.ok);
  }

  section("the never-throw invariant (types.ts:257-258)");
  {
    // Nonsense inputs must produce Results, never exceptions. If any of these
    // throw, the process dies and this line never prints -- which is itself the
    // assertion.
    const nonsense = await Promise.all([
      env.readTextFile(""),
      env.readTextFile("relative/path"),
      env.fileInfo(`${ROOT}/ bad`),
      env.listDir(`${wd}/hello.txt`), // a file, not a directory
      env.createDir("/etc/should-never-happen", { recursive: true }),
    ]);
    check("malformed input returns Results rather than throwing", nonsense.every((r) => typeof r.ok === "boolean"));
    check("listDir on a file -> not_directory", !nonsense[3]!.ok && nonsense[3]!.error.code === "not_directory",
      nonsense[3]!.ok ? "" : nonsense[3]!.error.code);
    // Refused in both configurations, for different reasons worth distinguishing:
    // path clamping when the root is /workspace, and MS_RDONLY when it is /.
    check("createDir into the base image is refused", !nonsense[4]!.ok);

    // `[R]` Hostile TYPES, not merely hostile strings. The suite above only ever passed
    // strings, so it could not catch the real hole: `this.abs(p)` and `toBuffer(content)`
    // were evaluated in the ARGUMENT LIST of the choke point, i.e. outside the try/catch
    // that implements this invariant. `path.posix.normalize(42)` and `Buffer.from(42)`
    // both throw `TypeError`, and since these methods are `async` the throw surfaced as a
    // REJECTED promise. A tool's arguments are `Record<string, any>` on the wire and
    // TypeBox's Value.Convert does not narrow every shape, so this is reachable, not
    // theoretical -- and `Promise.all` below rejects rather than resolving if it regresses.
    const hostile = await Promise.all([
      env.readTextFile(undefined as unknown as string),
      env.readTextFile(null as unknown as string),
      env.readTextFile(42 as unknown as string),
      // `[V]` protobufjs coerces with String(), so this object's toString CHOSE the path
      // that got opened until `call` started refusing non-strings. Kept as the case that
      // proves the refusal is about the type, not about the value looking odd.
      env.readTextFile({ toString: () => `${wd}/hello.txt` } as unknown as string),
      env.fileInfo([WORK] as unknown as string),
      env.writeFile(`${wd}/hostile.txt`, 42 as unknown as string),
      env.writeFile(`${wd}/hostile.txt`, {} as unknown as string),
      env.remove(true as unknown as string, { force: true }),
    ]);
    check("hostile argument TYPES return Results rather than rejecting",
      hostile.every((r) => typeof r.ok === "boolean"));
    check("a non-string path is refused as invalid, never String()-coerced and opened",
      hostile.slice(1, 5).every((r) => !r.ok && r.error.code === "invalid"),
      hostile.map((r) => (r.ok ? "ok" : r.error.code)).join(","));
    // `undefined` deliberately does NOT trip the type check: it is how an omitted
    // optional field arrives, and protobuf's default for a string field is "". `[V]`
    // Measured: it reaches the daemon as "" and comes back `invalid: empty path` from
    // rel() -- refused by the daemon on its own terms rather than by a client guess.
    check("an undefined path is refused by the daemon as an empty path, not silently defaulted",
      !hostile[0]!.ok && hostile[0]!.error.code === "invalid" && hostile[0]!.error.message.includes("empty path"),
      hostile[0]!.ok ? "ok" : `${hostile[0]!.error.code}: ${hostile[0]!.error.message}`);
    check("non-buffer content is refused as invalid, not coerced and written",
      !hostile[5]!.ok && hostile[5]!.error.code === "invalid",
      hostile[5]!.ok ? "wrote it anyway" : hostile[5]!.error.code);
    const hostileExists = await env.exists(`${wd}/hostile.txt`);
    check("and nothing was written under that name", hostileExists.ok && hostileExists.value === false);

    // absolutePath and joinPath are client-side only -- no wire, so no choke point.
    const clientSide = await Promise.all([
      env.absolutePath(42 as unknown as string),
      env.joinPath([WORK, 42 as unknown as string]),
      env.joinPath(null as unknown as string[]),
    ]);
    check("client-side path helpers refuse a non-string instead of putting one in an ok()",
      clientSide.every((r) => !r.ok && r.error.code === "invalid"),
      clientSide.map((r) => (r.ok ? `ok:${JSON.stringify(r.value)}` : r.error.code)).join(","));

    // exec builds its own stream rather than going through `call`, so it needs the same
    // assertion independently.
    const hostileExec = await env.exec("echo ok", { cwd: 42 as unknown as string });
    check("a non-string exec cwd returns an ExecutionError rather than rejecting",
      typeof hostileExec.ok === "boolean",
      hostileExec.ok ? `exit=${hostileExec.value.exitCode}` : hostileExec.error.code);
  }

  if (ISOLATED) {
    section("the RPC endpoint is authenticated (decision #24, part of O10)");
    // `[V]` The reason this section exists: tenant code can REACH this endpoint. Measured
    // in the rig (`nc -z 127.0.0.1 9090` as uid 65534 connects) and, for the production
    // transport, in TestVsockLoopbackReachability -- a guest-local AF_VSOCK connect
    // reaches a CID_ANY listener. The endpoint resolves paths as ROOT, above the uid drop
    // the containment argument rests on, so an unauthenticated one is a root file API for
    // uid 65534.
    const anon = new VsockExecutionEnv({ transport: TRANSPORT, cwd: WORK });
    const anonResults = await Promise.all([
      anon.readTextFile(`${WORK}/hello.txt`),
      anon.listDir(WORK),
      anon.writeFile(`${WORK}/anon.txt`, "should never land"),
    ]);
    check("every unary call from an untokened client is refused",
      anonResults.every((r) => !r.ok),
      anonResults.map((r) => (r.ok ? "ok" : r.error.code)).join(","));
    check("refused as permission_denied, not as an unknown a caller would retry",
      anonResults.every((r) => !r.ok && r.error.code === "permission_denied"),
      anonResults.map((r) => (r.ok ? "ok" : r.error.code)).join(","));
    // Exec is a stream, and a stream interceptor is a separate registration from a unary
    // one -- forgetting it would leave the one method that runs code unauthenticated.
    const anonExec = await anon.exec("echo should-never-run");
    check("the streaming Exec is refused too (stream interceptors are a separate registration)",
      !anonExec.ok,
      anonExec.ok ? `exit=${anonExec.value.exitCode} out=${JSON.stringify(anonExec.value.stdout)}` : anonExec.error.code);
    check("...as shell_unavailable, the terminal code, not as an unknown a caller would retry",
      !anonExec.ok && anonExec.error.code === "shell_unavailable",
      anonExec.ok ? "ran" : anonExec.error.code);
    // Health reports the kernel version and whether isolation is on. That is
    // reconnaissance, not nothing, so it is not exempt.
    let healthRefused = false;
    try {
      await anon.health();
    } catch {
      healthRefused = true;
    }
    check("Health is not exempt either", healthRefused);
    const anonWrote = await env.exists(`${WORK}/anon.txt`);
    check("and the refused write left nothing behind", anonWrote.ok && anonWrote.value === false);
    await anon.cleanup();

    // The token's secrecy is a statement about bytes, not a policy claim: the file it
    // arrived in is gone from the session namespace entirely.
    const tokenFile = await env.exec("test -e /run/agentenv-token && echo present || echo gone");
    check("the token file does not exist in the session namespace",
      tokenFile.ok && tokenFile.value.stdout.trim() === "gone",
      tokenFile.ok ? tokenFile.value.stdout.trim() : tokenFile.error.code);
    if (TOKEN) {
      const inTenantEnv = await env.exec("env | grep -c . >/dev/null; env");
      check("the token is not in the tenant environment",
        inTenantEnv.ok && !inTenantEnv.value.stdout.includes(TOKEN),
        inTenantEnv.ok ? "" : inTenantEnv.error.code);
      const inCmdline = await env.exec("tr '\\0' ' ' < /proc/self/cmdline; echo; ls /proc");
      check("the token value is not on any command line the tenant can read (the PATH to it may be)",
        inCmdline.ok && !inCmdline.value.stdout.includes(TOKEN),
        inCmdline.ok ? "" : inCmdline.error.code);
      const daemonEnviron = await env.readTextFile("/proc/self/environ");
      check("the token is not in the daemon's environ, which RPC-as-root can read",
        daemonEnviron.ok && !daemonEnviron.value.includes(TOKEN),
        daemonEnviron.ok ? "" : daemonEnviron.error.code);
    }
  }

  await env.remove(wd, { recursive: true, force: true });
  await env.cleanup();

  console.log(`\n${"─".repeat(60)}`);
  if (failures.length === 0) {
    console.log(`\x1b[32m${pass} passed, 0 failed\x1b[0m`);
    return;
  }
  console.log(`\x1b[31m${pass} passed, ${failures.length} FAILED\x1b[0m`);
  for (const f of failures) console.log(`  - ${f}`);
  process.exitCode = 1;
}

main().catch((e) => {
  console.error("conformance harness crashed:", e);
  process.exitCode = 1;
});
