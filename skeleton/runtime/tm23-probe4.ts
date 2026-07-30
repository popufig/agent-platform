import { VsockExecutionEnv } from "./src/vsock-env.ts";
const env = new VsockExecutionEnv({ transport: "tcp://127.0.0.1:9090", cwd: "/workspace" });
const sh = async (c: string) => { const r = await env.exec(c); return r.ok ? `exit=${r.value.exitCode} out=${JSON.stringify(r.value.stdout.trim().slice(0,300))} err=${JSON.stringify(r.value.stderr.trim().slice(0,200))}` : `ERR ${r.error.code}`; };
async function main() {
  console.log("id:", await sh("id"));
  console.log("nc present:", await sh("command -v nc wget busybox python3 2>/dev/null"));
  console.log("connect to the daemon's own listener as the tenant:", await sh("echo -n '' | nc -w 2 127.0.0.1 9090; echo rc=$?"));
  console.log("HTTP/2 preface probe:", await sh("printf 'PRI * HTTP/2.0\\r\\n\\r\\nSM\\r\\n\\r\\n' | nc -w 2 127.0.0.1 9090 | head -c 40 | od -c | head -4"));
  console.log("what the tenant sees of the network:", await sh("cat /proc/net/tcp | head -5"));
  console.log("rlimit nproc:", await sh("ulimit -u; ulimit -n"));
  await env.cleanup();
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
