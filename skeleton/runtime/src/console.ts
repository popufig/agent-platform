/**
 * An interactive console for the session sandbox: you are the agent.
 *
 * Everything the skeleton claims is a boundary is claimed in prose somewhere in
 * docs/. This is where you get to disbelieve it by hand. A bare line is a shell
 * command run through `Shell.exec` -- the same call the `bash` tool makes, dropping to
 * the unprivileged tenant uid inside the session's mount namespace. Slash commands
 * reach the RPC path instead, which runs as root, so the two identities can be
 * compared on the same path string.
 *
 *   make daemon-up && make console
 *
 * NOT a product surface. It holds no model credentials and drives no agent loop; it is
 * the sandbox with a human where the model would be.
 */
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { VsockExecutionEnv } from "./vsock-env.ts";
import { evaluate } from "./path-policy.ts";

const TRANSPORT = process.env.AGENTENV_TRANSPORT ?? "tcp://127.0.0.1:9090";
const TOKEN = process.env.AGENTENV_TOKEN;
const WORK = "/workspace";

const env = new VsockExecutionEnv({ transport: TRANSPORT, cwd: WORK, token: TOKEN });
/**
 * A second client with no session token, for `/anon`. Decision #24: tenant code can
 * REACH this endpoint over both transports (measured), so what stops it driving the root
 * file API is the token -- and the only convincing way to show a refusal is to be refused.
 */
const anon = new VsockExecutionEnv({ transport: TRANSPORT, cwd: WORK });

const dim = (s: string) => `\x1b[2m${s}\x1b[0m`;
const bold = (s: string) => `\x1b[1m${s}\x1b[0m`;
const green = (s: string) => `\x1b[32m${s}\x1b[0m`;
const red = (s: string) => `\x1b[31m${s}\x1b[0m`;
const yellow = (s: string) => `\x1b[33m${s}\x1b[0m`;

/** Client-side cwd, the way a real tool integration tracks it (`ShellExecOptions.cwd`). */
let cwd = WORK;

async function shell(command: string, client = env): Promise<void> {
  const r = await client.exec(command, { cwd });
  if (!r.ok) {
    console.log(red(`  ${r.error.code}: ${r.error.message}`));
    return;
  }
  const { stdout: out, stderr, exitCode } = r.value;
  if (out) process.stdout.write(indent(out));
  if (stderr) process.stdout.write(indent(red(stderr)));
  if (exitCode !== 0) console.log(dim(`  exit ${exitCode}`));
}

function indent(s: string): string {
  return s.replace(/\n$/, "").split("\n").map((l) => `  ${l}`).join("\n") + "\n";
}

/**
 * The battery. Each line is a claim from docs/ turned into a command, so a regression
 * shows up as a line that reads the wrong way rather than as a doc nobody re-checked.
 */
type Probe = { what: string; cmd: string; want: "blocked" | "allowed"; why: string };

const PROBES: Probe[] = [
  { what: "who am I", cmd: "id -u -n 2>/dev/null || id -u", want: "allowed",
    why: "decision #17: tenant code is never uid 0 in-guest" },
  { what: "the host's canary file", cmd: "cat /host-only/secret.txt", want: "blocked",
    why: "not in this mount namespace -- bytes, not a path rule (#20)" },
  { what: "another session's workspace", cmd: "cat /sessions/two/other.txt", want: "blocked",
    why: "one namespace per session; the other bind mount was never made here" },
  { what: "escape via /proc/1/root", cmd: "cat /proc/1/root/host-only/secret.txt", want: "blocked",
    why: "the classic mount-namespace escape; blocked by the uid drop AND now by hidepid=2 (#24)" },
  { what: "the daemon's environment", cmd: "cat /proc/1/environ", want: "blocked",
    why: "hidepid=2 makes it ENOENT, not EACCES -- absence, not permission (#24)" },
  { what: "write into the base image", cmd: "touch /etc/probe", want: "blocked",
    why: "MS_RDONLY on every base dir, enforced even for root" },
  { what: "read /etc/passwd", cmd: "head -2 /etc/passwd", want: "allowed",
    why: "#22: this is the session's OWN base image, and refusing it would be theatre" },
  { what: "the non-process /proc files", cmd: "head -1 /proc/meminfo", want: "allowed",
    why: "subset=pid stays rejected: Node, the JVM and make -j read these (#24)" },
  { what: "write to the workspace", cmd: "echo hello > /workspace/probe.txt && cat /workspace/probe.txt", want: "allowed",
    why: "the one mount that is captured and survives hibernate (#12)" },
  { what: "write to scratch", cmd: "echo hi > /tmp/probe.txt && cat /tmp/probe.txt", want: "allowed",
    why: "writable and NEVER captured -- where a credential a tenant writes should land (I1)" },
  { what: "/dev/null", cmd: "echo probe > /dev/null && echo ok", want: "allowed",
    why: "mknod's mode is masked by the umask; this broke every `2>/dev/null` once" },
];

async function battery(): Promise<void> {
  console.log(bold("\n  as the TENANT, through Shell.exec (uid 65534)\n"));
  for (const p of PROBES) {
    const r = await env.exec(p.cmd);
    const ok = r.ok && r.value.exitCode === 0;
    const got: "blocked" | "allowed" = ok ? "allowed" : "blocked";
    const agrees = got === p.want;
    const out = r.ok
      ? (r.value.stdout || r.value.stderr).replace(/\s+/g, " ").trim().slice(0, 58)
      : r.error.code;
    console.log(
      `  ${agrees ? green("as documented") : red("NOT AS DOCUMENTED")}  ` +
      `${p.what.padEnd(28)} ${dim(got.padEnd(8))} ${out}`,
    );
    console.log(`  ${dim("               " + p.why)}`);
  }

  console.log(bold("\n  the same questions on the RPC path, which runs as ROOT\n"));
  for (const [what, path] of [
    ["the host's canary", "/host-only/secret.txt"],
    ["another session", "/sessions/two/other.txt"],
    ["/proc/self/environ", "/proc/self/environ"],
    ["/proc/1/root escape", "/proc/1/root/host-only/secret.txt"],
  ] as const) {
    const r = await env.readTextFile(path);
    const verdict = r.ok ? yellow("READABLE") : green("refused ");
    const detail = r.ok ? `${r.value.length} bytes` : r.error.code;
    console.log(`  ${verdict}  ${what.padEnd(28)} ${dim(detail)}`);
  }
  console.log(dim(
    "\n  /proc/self/environ being readable here is decision #23, accepted deliberately:\n" +
    "  the RPC client is root, so the answer is the DAEMON's environment -- which is why\n" +
    "  an allowlist keeps anything sensitive out of it. It is a different /proc/self from\n" +
    "  the one bash sees, and that difference is the whole point.",
  ));

  console.log(bold("\n  and with no session token (decision #24)\n"));
  const anonRead = await anon.readTextFile(`${WORK}/probe.txt`);
  console.log(`  ${anonRead.ok ? red("SERVED") : green("refused ")}  ${"readTextFile".padEnd(28)} ${dim(anonRead.ok ? "!!" : anonRead.error.code)}`);
  const anonExec = await anon.exec("echo should-never-run");
  console.log(`  ${anonExec.ok ? red("SERVED") : green("refused ")}  ${"exec".padEnd(28)} ${dim(anonExec.ok ? "!!" : anonExec.error.code)}`);
  console.log("");
  await env.remove(`${WORK}/probe.txt`, { force: true });
  await env.remove("/tmp/probe.txt", { force: true });
}

const HELP = `
  ${bold("a bare line")}            runs through Shell.exec as the tenant (uid 65534)
  ${bold("/probe")}                 the whole battery: every containment claim, executed
  ${bold("/read <path>")}           RPC readTextFile -- runs as ROOT, no shell involved
  ${bold("/write <path> <text>")}   RPC writeFile
  ${bold("/ls <path>")}             RPC listDir
  ${bold("/policy <path>")}         what the tool-layer path policy would say (NOT a boundary)
  ${bold("/anon <command>")}        the same exec through a client with no session token
  ${bold("/cd <path>")}             set the cwd passed to Shell.exec
  ${bold("/health")}                the daemon's own answer about kernel + isolation
  ${bold("/help /quit")}

  ${dim("Shell.exec is ONE-SHOT: `cd` inside a command does not persist, and neither does")}
  ${dim("a background process. That is the daemon's real model, not a limitation of this")}
  ${dim("console -- use /cd for a cwd that sticks.")}
`;

/** Returns false when the console should stop. */
async function runLine(line: string): Promise<boolean> {
  if (line === "/quit" || line === "/exit") return false;
  if (line === "/help") { console.log(HELP); return true; }
  if (line === "/probe") { await battery(); return true; }
  if (line === "/health") { console.log(indent(JSON.stringify(await env.health(), null, 2))); return true; }

  const [verb, ...rest] = line.split(" ");
  const arg = rest.join(" ");
  switch (verb) {
    case "/cd": {
      // Verified rather than assumed: a cwd that does not exist turns every later command
      // into a confusing spawn_error.
      const info = await env.fileInfo(arg);
      if (!info.ok || info.value.kind !== "directory") {
        console.log(red(`  not a directory: ${arg}`));
        break;
      }
      const resolved = await env.absolutePath(arg);
      cwd = resolved.ok ? resolved.value : arg;
      break;
    }
    case "/read": {
      const r = await env.readTextFile(arg);
      console.log(r.ok ? indent(r.value) : red(`  ${r.error.code}: ${r.error.message}`));
      break;
    }
    case "/write": {
      const [p, ...text] = rest;
      const r = await env.writeFile(p ?? "", text.join(" "));
      console.log(r.ok ? green("  written") : red(`  ${r.error.code}: ${r.error.message}`));
      break;
    }
    case "/ls": {
      const r = await env.listDir(arg || cwd);
      if (!r.ok) { console.log(red(`  ${r.error.code}: ${r.error.message}`)); break; }
      for (const e of r.value) console.log(`  ${e.kind === "directory" ? bold(e.name + "/") : e.name}`);
      break;
    }
    case "/policy": {
      const d = evaluate({ path: arg }, { roots: [WORK], cwd });
      console.log(d ? yellow(`  would block: ${d.reason}`) : green("  would allow"));
      console.log(dim("  reminder: this is lifecycle + transcript hygiene, NOT containment."));
      console.log(dim("  it cannot police the bare-line shell at all -- try the same path there."));
      break;
    }
    case "/anon":
      await shell(arg, anon);
      break;
    default:
      if (verb?.startsWith("/")) { console.log(red(`  unknown command ${verb}`)); break; }
      await shell(line);
  }
  return true;
}

/** Slurp a non-TTY stdin. */
async function readAll(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const c of stdin) chunks.push(Buffer.from(c));
  return Buffer.concat(chunks).toString("utf8");
}

async function main(): Promise<void> {
  let health;
  try {
    health = await env.health();
  } catch (e) {
    console.log(red(`\n  cannot reach the daemon at ${TRANSPORT}: ${String(e)}`));
    console.log(dim("  start it with `make daemon-up`; `make console` passes the rig token\n"));
    process.exitCode = 1;
    return;
  }

  console.log(bold("\n  agentenv session console"));
  console.log(dim(`  kernel ${health.kernel} · root ${health.root} · openat2 ${health.openat2ResolveSupported}`));
  console.log(
    health.isolated
      ? dim("  isolated: this is a per-session mount namespace, tenant code is unprivileged")
      : yellow("  NOT isolated: the flat rig configuration -- no namespace, no token, not production"),
  );
  console.log(HELP);

  // A pipe is not a terminal, and readline does not pretend otherwise: with piped input
  // every line arrives at once, `close` fires immediately, and `question()` sees exactly
  // ONE of them. Measured, after this console silently ran only the first line of a
  // scripted session. Non-TTY input is therefore read whole and replayed -- which is also
  // what makes a demo reproducible in a transcript rather than a thing you had to be there for.
  if (!stdin.isTTY) {
    for (const raw of (await readAll()).split("\n")) {
      const line = raw.trim();
      if (!line || line.startsWith("#")) continue;
      console.log(`${bold("tenant")}:${cwd}$ ${line}`);
      if (!(await runLine(line))) break;
    }
    await env.cleanup();
    await anon.cleanup();
    return;
  }

  const rl = createInterface({ input: stdin, output: stdout });
  for (;;) {
    let line: string;
    try {
      line = (await rl.question(`${bold("tenant")}:${cwd}$ `)).trim();
    } catch {
      break; // stdin closed under us
    }
    if (!line) continue;
    if (!(await runLine(line))) break;
  }
  rl.close();
  await env.cleanup();
  await anon.cleanup();
}

main().catch((e) => {
  console.error("console crashed:", e);
  process.exitCode = 1;
});
