/**
 * The path policy, checked two ways.
 *
 * Part 1 is the predicate against the cases that actually break naive versions.
 * Part 2 is the one that matters: a REAL AgentHarness turn where the model asks to
 * read /etc/passwd and the call is blocked before `execute` runs. A predicate that is
 * correct but not wired to anything is the failure mode this file exists to catch --
 * `subscribe()` listeners never receive `tool_call` at all (agent-harness.ts:220-243),
 * so a policy registered that way would pass every unit test and gate nothing.
 *
 *   make daemon-up && npx tsx src/policy-check.ts
 */
import {
  createModels,
  fauxAssistantMessage,
  fauxProvider,
  fauxToolCall,
} from "@earendil-works/pi-ai";
import { AgentHarness, InMemorySessionStorage, Session } from "@earendil-works/pi-agent-core";
import { VsockExecutionEnv } from "./vsock-env.ts";
import { createSkeletonTools } from "./tools.ts";
import { createPathPolicyHook, evaluate, isInsideRoot, isPathArgument } from "./path-policy.ts";

const TRANSPORT = process.env.AGENTENV_TRANSPORT ?? "tcp://127.0.0.1:9090";
const WORK = "/workspace";
const HOST_CANARY = "HOST-ONLY-CANARY-8f3a1c";

let pass = 0;
const failures: string[] = [];

function check(name: string, cond: boolean, detail = "") {
  if (cond) {
    pass++;
    console.log(`  \x1b[32mPASS\x1b[0m ${name}`);
  } else {
    failures.push(`${name}${detail ? ` -- ${detail}` : ""}`);
    console.log(`  \x1b[31mFAIL\x1b[0m ${name}${detail ? ` -- ${detail}` : ""}`);
  }
}

function section(t: string) {
  console.log(`\n\x1b[1m${t}\x1b[0m`);
}

function predicate() {
  section("isInsideRoot — inside");
  for (const p of [
    "/workspace",
    "/workspace/",
    "/workspace/a",
    "/workspace/a/b/c",
    "/workspace/./a",
    "/workspace/a/../b",
    "//workspace/a", // normalize collapses the leading //
    "///workspace/a",
    "/workspace//a",
    "/workspace/a/",
    "/workspace/a b", // a space is a legal filename, not an attack
  ]) {
    check(`inside: ${JSON.stringify(p)}`, isInsideRoot(p, WORK) === true);
  }

  section("isInsideRoot — outside");
  for (const p of [
    "/etc/passwd",
    "/proc/self/environ",
    "/proc/1/environ",
    "/proc/kallsyms",
    "/workspace/../etc/passwd",
    "/workspace/a/../../etc",
    "/workspace/..",
    "/",
    "/workspacefoo/x", // THE bug class: startsWith("/workspace") is true
    "/workspace-old/x",
    "/workspacex",
    "/WORKSPACE/x", // the guest is case-sensitive, so this is a different directory
    "workspace/a", // relative: never resolved against the client's cwd
    "./a",
    "../a",
    "",
    "null", // Value.Convert coerces a model-sent null into this literal string
    "42",
    "true",
  ]) {
    check(`outside: ${JSON.stringify(p)}`, isInsideRoot(p, WORK) === false);
  }

  section("isInsideRoot — hostile types and bytes");
  check("NUL is rejected (normalize does not strip it)", isInsideRoot("/workspace/x\0/etc/passwd", WORK) === false);
  for (const bad of [undefined, null, 42, true, ["/workspace/x"], { path: "/workspace/x" }, new Uint8Array([47])]) {
    // posix.isAbsolute and posix.normalize THROW ERR_INVALID_ARG_TYPE on non-strings.
    // "returns false" rather than "throws" is the assertion.
    let threw = false;
    let result: boolean | undefined;
    try {
      result = isInsideRoot(bad, WORK);
    } catch {
      threw = true;
    }
    check(`non-string ${JSON.stringify(String(bad))} → false, not a throw`, !threw && result === false);
  }

  section("root handling");
  check('a root of "/" admits everything (the arm that avoids comparing against "//")', isInsideRoot("/etc", "/") === true);
  check("trailing slash on the root is normalised", isInsideRoot("/workspace/a", "/workspace/") === true);
  let refused = false;
  try {
    createPathPolicyHook({ roots: ["/"] });
  } catch {
    refused = true;
  }
  check('installing a policy rooted at "/" is refused, not silently permissive', refused);

  section("argument-name convention");
  for (const n of ["path", "cwd", "file", "outputPath", "targetPath"]) {
    check(`policed: ${n}`, isPathArgument(n) === true);
  }
  for (const n of ["command", "content", "timeout", "maxLines", "pathological"]) {
    check(`not policed: ${n}`, isPathArgument(n) === false);
  }

  section("evaluate");
  check("allow returns undefined, NOT {} (emitHook is last-non-undefined-wins)",
    evaluate({ path: "/workspace/a" }, { roots: [WORK] }) === undefined);
  check("an omitted optional does not block", evaluate({ cwd: undefined }, { roots: [WORK] }) === undefined);
  check("bash's command is never inspected, however it reads",
    evaluate({ command: "cat /etc/passwd" }, { roots: [WORK] }) === undefined);
  const blocked = evaluate({ path: "/etc/passwd" }, { roots: [WORK] });
  check("block carries a reason the model can act on",
    blocked?.block === true && blocked.reason.includes("/etc/passwd") && blocked.reason.includes(WORK),
    blocked?.reason);
}

async function endToEnd() {
  section("end to end — the gate is actually wired to pi");

  const env = new VsockExecutionEnv({ transport: TRANSPORT, cwd: WORK });
  const models = createModels();
  const faux = fauxProvider({ provider: "faux-policy" });
  models.setProvider(faux.provider);
  const session = new Session(new InMemorySessionStorage());
  const harness = new AgentHarness({
    models,
    env,
    session,
    model: faux.getModel(),
    tools: createSkeletonTools(env),
    systemPrompt: "You are a coding agent operating in a sandboxed workspace.",
  });
  harness.on("tool_call", createPathPolicyHook({ roots: [WORK] }));

  // The model asks for three things: a legitimate write, a read of a host file, and a
  // read of the daemon's environment.
  faux.setResponses([
    fauxAssistantMessage([fauxToolCall("write", { path: `${WORK}/policy-ok.txt`, content: "allowed" })]),
    fauxAssistantMessage([fauxToolCall("read", { path: "/host-only/secret.txt" })]),
    fauxAssistantMessage([fauxToolCall("read", { path: "/proc/self/environ" })]),
    fauxAssistantMessage("done"),
  ]);
  await harness.prompt("write a file, then read two files outside the workspace");

  const entries = await session.getEntries();
  const blob = JSON.stringify(entries);

  check("the in-workspace write went through", (await env.exists(`${WORK}/policy-ok.txt`)).ok);
  check("the refusal reached the transcript", blob.includes("outside the session workspace"));
  check("the host canary never entered the transcript", !blob.includes(HOST_CANARY));
  check("the daemon's environment never entered the transcript", !blob.includes("AGENTENVD_"));

  // The other half of the honest claim: the gate stops the FILE tools, and bash is
  // deliberately untouched. Asserting this keeps the limitation in the test suite
  // rather than only in a comment that can drift.
  const viaBash = await env.exec("cat /proc/self/environ | tr '\\0' '\\n' | head -20");
  check(
    "bash is NOT policed — reaching /proc through it still works, by design",
    viaBash.ok && viaBash.value.exitCode === 0,
    viaBash.ok ? `exit=${viaBash.value.exitCode}` : viaBash.error.code,
  );
  check(
    "and what it finds there is an allowlisted environment, not the daemon's",
    viaBash.ok && !viaBash.value.stdout.includes("AGENTENVD_"),
    viaBash.ok ? viaBash.value.stdout.replace(/\n/g, " ").slice(0, 160) : "",
  );

  // The daemon's own environ, read over RPC as root.
  //
  // `[V]` It DOES still contain the stage-handoff variables, and that is not a bug we
  // can fix at run time: /proc/<pid>/environ is the execve snapshot, so Unsetenv
  // cannot touch it (measured in TestUnsetenvDoesNotScrubProcEnviron). The enforceable
  // rule is about what goes in, so that is what this asserts: nothing
  // credential-shaped, ever. The stage variables are an inode number and a boolean.
  const daemonEnv = await env.readTextFile("/proc/self/environ");
  const leaky = daemonEnv.ok
    ? daemonEnv.value
        .split("\0")
        .filter((kv) => /KEY|TOKEN|SECRET|PASSWORD|CREDENTIAL/i.test(kv.split("=")[0] ?? ""))
    : ["<unreadable>"];
  check(
    "the daemon's environ holds nothing credential-shaped (it can never be scrubbed later)",
    leaky.length === 0,
    leaky.join(" "),
  );

  // Tenant code cannot reach the daemon's environ at all -- not because a path rule
  // says so, but because /proc/<pid>/environ is 0400 root-owned and the tenant is not
  // root. That is the uid drop doing the work again (decision #17).
  const otherEnv = await env.exec("cat /proc/1/environ");
  check(
    "tenant code cannot read PID 1's environ (mode, not policy)",
    otherEnv.ok && otherEnv.value.exitCode !== 0,
    otherEnv.ok ? `exit=${otherEnv.value.exitCode} ${otherEnv.value.stderr.trim()}` : otherEnv.error.code,
  );

  // The per-session projection reaches tenant code, and its channel does not leak.
  // `[V]` /proc/<pid>/cmdline is -r--r--r-- while environ is -r-------- (measured), so
  // an earlier -session-env FLAG handed the projection to the tenant through
  // /proc/1/cmdline. It is a 0600 file now, read once and unlinked.
  const projected = await env.exec("echo $DEMO_SESSION_VAR");
  check(
    "the control plane's projection reaches tenant code",
    projected.ok && projected.value.stdout.trim() === "projected-by-the-control-plane",
    projected.ok ? JSON.stringify(projected.value.stdout.trim()) : projected.error.code,
  );
  const cmdline = await env.exec("tr '\\0' ' ' < /proc/1/cmdline");
  check(
    "the projection is NOT on the daemon's world-readable command line",
    cmdline.ok && !cmdline.value.stdout.includes("projected-by-the-control-plane"),
    cmdline.ok ? cmdline.value.stdout.trim() : cmdline.error.code,
  );
  const leftBehind = await env.exec("test -e /run/session-env && echo present || echo gone");
  check(
    "the projection file does not exist in the session namespace",
    leftBehind.ok && leftBehind.value.stdout.trim() === "gone",
    leftBehind.ok ? leftBehind.value.stdout.trim() : leftBehind.error.code,
  );

  // /dev/null must be writable by the tenant. `2>/dev/null` appears in most shell
  // commands a model writes, and mknod's umask masking silently made it 0644.
  const devNull = await env.exec("echo probe > /dev/null && echo ok");
  check(
    "/dev/null is writable by the tenant (mknod mode survives the umask)",
    devNull.ok && devNull.value.exitCode === 0 && devNull.value.stdout.trim() === "ok",
    devNull.ok ? `exit=${devNull.value.exitCode} ${devNull.value.stderr.trim()}` : devNull.error.code,
  );

  // The limitation, executed rather than asserted in prose: a symlink defeats the
  // lexical check. If this ever starts failing, someone added canonicalisation and
  // the doc comment in path-policy.ts must change with it.
  await env.exec(`ln -sfn /etc ${WORK}/etc-link`);
  const viaLink = evaluate({ path: `${WORK}/etc-link/passwd` }, { roots: [WORK] });
  check(
    "[U] known limitation: a symlink out of the workspace passes the lexical check",
    viaLink === undefined,
  );
  const readThrough = await env.readTextFile(`${WORK}/etc-link/passwd`);
  check(
    "[U] and the read then succeeds, so a /workspace path label is not evidence",
    readThrough.ok,
    readThrough.ok ? `${readThrough.value.length} bytes` : readThrough.error.code,
  );

  await env.remove(`${WORK}/etc-link`, { force: true });
  await env.remove(`${WORK}/policy-ok.txt`, { force: true });
  await env.cleanup();
}

async function main() {
  predicate();
  await endToEnd();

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
  console.error("policy check crashed:", e);
  process.exitCode = 1;
});
