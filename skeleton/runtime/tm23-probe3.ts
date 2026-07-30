import { VsockExecutionEnv } from "./src/vsock-env.ts";
import { evaluate } from "./src/path-policy.ts";
const W = "/workspace";
const env = new VsockExecutionEnv({ transport: "tcp://127.0.0.1:9090", cwd: W });
const sh = async (c: string) => { const r = await env.exec(c); return r.ok ? `exit=${r.value.exitCode} ${JSON.stringify(r.value.stdout.trim())}${r.value.stderr.trim() ? " ERR:" + JSON.stringify(r.value.stderr.trim()) : ""}` : `ERR ${r.error.code}`; };
async function main() {
  // /proc/self resolves to whoever opens it -- the DAEMON, i.e. stage 2.
  await sh(`ln -sfn /proc/self/environ ${W}/self-env`);
  console.log("policy on /workspace/self-env:", evaluate({ path: `${W}/self-env` }, { roots: [W] }) ? "BLOCKED" : "ALLOWED");
  const r = await env.readTextFile(`${W}/self-env`);
  console.log("stage-2 daemon environ via the link:\n" + (r.ok ? r.value.split("\0").filter(Boolean).map((x) => "   " + x).join("\n") : "err " + r.error.code));
  console.log("\npolicy-check.ts:168's assertion is `!blob.includes(\"AGENTENVD_\")`; leaked here:", r.ok && r.value.includes("AGENTENVD_"));
  console.log("\ntenant shell, same file, direct:", await sh("cat /proc/self/environ | tr '\\0' '\\n' | grep -c AGENTENVD_ || true"));
  console.log("tenant shell, the daemon's pid:", await sh("grep -l agentenvd /proc/*/comm 2>/dev/null | head -3; cat /proc/2/environ 2>&1 | head -c 40"));
  await sh(`rm -f ${W}/self-env`);
  await env.cleanup();
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
