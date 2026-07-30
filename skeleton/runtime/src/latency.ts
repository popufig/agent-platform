/**
 * A first cut at experiment E2's latency half.
 *
 * NOT the real E2. This is TCP across OrbStack's VM boundary on an M-series Mac,
 * not AF_VSOCK on production server silicon. What it DOES isolate is the fixed
 * per-call cost of gRPC framing + protobuf marshalling + the Node event loop,
 * which sandbox-engine.md §4.5 estimated at 50-150 us and which no measurement
 * had ever pinned down.
 */
import { VsockExecutionEnv } from "./vsock-env.ts";

const env = new VsockExecutionEnv({
  transport: process.env.AGENTENV_TRANSPORT ?? "tcp://127.0.0.1:9090",
  cwd: process.env.AGENTENV_ROOT ?? "/workspace",
  token: process.env.AGENTENV_TOKEN,
});

const p = `${env.cwd}/lat-probe.txt`;
await env.writeFile(p, "x");

function pct(sorted: number[], q: number): number {
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))]!;
}

async function bench(name: string, fn: () => Promise<unknown>, n: number) {
  for (let i = 0; i < 200; i++) await fn(); // warm the channel and the JIT
  const samples: number[] = [];
  for (let i = 0; i < n; i++) {
    const t = process.hrtime.bigint();
    await fn();
    samples.push(Number(process.hrtime.bigint() - t) / 1000);
  }
  samples.sort((a, b) => a - b);
  const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
  console.log(
    `${name.padEnd(24)} n=${n}  p50=${pct(samples, 0.5).toFixed(0)}us  ` +
      `p95=${pct(samples, 0.95).toFixed(0)}us  p99=${pct(samples, 0.99).toFixed(0)}us  mean=${mean.toFixed(0)}us`,
  );
  return pct(samples, 0.5);
}

console.log("serial unary RPC latency\n");
const health = await bench("Health (no fs work)", () => env.health(), 3000);
await bench("fileInfo", () => env.fileInfo(p), 3000);
const read = await bench("readTextFile (1 byte)", () => env.readTextFile(p), 3000);
await bench("listDir", () => env.listDir(env.cwd), 2000);

console.log("\nwhat this means for the two known hotspots:");
// 6 + 6N RPCs for N skills (rpc-executionenv.md §4a)
for (const n of [30, 100]) {
  const rpcs = 6 + 6 * n;
  console.log(`  ${String(rpcs).padStart(4)} RPCs (${n} skills, unbatched) = ${(rpcs * read / 1000).toFixed(0)}ms`);
}
console.log(`   160 RPCs (10 MB shell output, one appendFile per chunk) = ${(160 * read / 1000).toFixed(0)}ms`);
console.log(`\n  fixed per-call overhead (Health, no fs work) = ${health.toFixed(0)}us`);
console.log(`  the earlier estimate implied 33000-54000us/RPC.`);

await env.remove(p, { force: true });
await env.cleanup();
