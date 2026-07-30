/**
 * Skeleton gate 3: the marginal cost of a multiplexed session.
 *
 * This is the one measurement that can invalidate the architecture rather than the
 * schedule. Non-negotiable #5: "Multiplexing is the justification for
 * runtime-outside, not an optimization. If the marginal per-session cost is not
 * small, the architecture is wrong." Decision #1 puts it numerically: without
 * multiplexing, runtime-outside is strictly WORSE than runtime-inside
 * (354.0 vs 345.8 GiB at 20% concurrency).
 *
 * The earlier 0.98 MB/session figure was measured before any of this existed -- no
 * transport, no tools, no session store. This measures the real thing: N complete
 * AgentHarness instances, each with its own VsockExecutionEnv, Session and tool set.
 *
 * GATE: marginal < 5 MB/session.
 *
 * Runs against a faux provider, so it needs no credentials and makes no network
 * calls to any model.
 *
 *   make daemon-up && npx tsx --expose-gc src/mux.ts
 */
import {
  createModels,
  fauxAssistantMessage,
  fauxProvider,
  fauxToolCall,
} from "@earendil-works/pi-ai";
import {
  AgentHarness,
  InMemorySessionStorage,
  Session,
} from "@earendil-works/pi-agent-core";
import { VsockExecutionEnv } from "./vsock-env.ts";
import { createSkeletonTools } from "./tools.ts";
import { installPathPolicy } from "./path-policy.ts";

const N = Number(process.env.N ?? 50);
const TRANSPORT = process.env.AGENTENV_TRANSPORT ?? "tcp://127.0.0.1:9090";
/**
 * The per-session RPC token (decision #24). Read from the environment here because the
 * rig's runtime is a test process; in production the control plane hands it to the pool
 * slot alongside the transport address, and it is never written to disk on this side.
 */
const TOKEN = process.env.AGENTENV_TOKEN;
const ROOT = process.env.AGENTENV_ROOT ?? "/workspace";
const GATE_MB = 5;

const rssMB = () => process.memoryUsage().rss / 1024 / 1024;
function settle() {
  global.gc?.();
  global.gc?.(); // twice: the first pass can leave finalizable objects behind
  return rssMB();
}

const models = createModels();
let fauxSeq = 0;
function newFaux() {
  const faux = fauxProvider({ provider: `faux-${++fauxSeq}` });
  models.setProvider(faux.provider);
  return faux;
}

interface Slot {
  env: VsockExecutionEnv;
  harness: AgentHarness;
  // Kept explicitly: AgentHarness.session is private, which is the right call --
  // the app owns the session, the harness only borrows it (types.ts:825-826 has
  // env and session as independent fields, and the harness never derives one from
  // the other). That independence is exactly what decision #6 relies on.
  session: Session;
  faux: ReturnType<typeof newFaux>;
}

function buildSlot(): Slot {
  const env = new VsockExecutionEnv({ transport: TRANSPORT, cwd: ROOT, token: TOKEN });
  const faux = newFaux();
  const session = new Session(new InMemorySessionStorage());
  const harness = new AgentHarness({
    models,
    env,
    session,
    model: faux.getModel(),
    tools: createSkeletonTools(env),
    systemPrompt: "You are a coding agent operating in a sandboxed workspace.",
  });
  // `[R]` This construction site had no policy, which falsified decision #23's
  // "one registration covers every tool" the moment it was written: of the two harness
  // construction sites in the repo, this one was unpoliced and indistinguishable at
  // runtime from a policed one. Every site installs it now.
  installPathPolicy(harness, { roots: [ROOT], cwd: ROOT });
  return { env, harness, session, faux };
}

async function main() {
  console.log(`gate 3 — marginal cost of a multiplexed session (N=${N})\n`);
  if (!global.gc) console.log("  WARNING: run with --expose-gc, otherwise these numbers are noise\n");

  // One slot first, so the fixed cost of the pool is not charged to the marginal cost.
  const warm = buildSlot();
  await warm.env.health();
  const base = settle();
  console.log(`  baseline (1 warm slot)        ${base.toFixed(1)} MB`);

  const slots: Slot[] = [];
  for (let i = 0; i < N; i++) slots.push(buildSlot());
  const constructed = settle();
  console.log(`  +${N} harnesses constructed     ${constructed.toFixed(1)} MB   (+${((constructed - base) / N * 1024).toFixed(0)} KB/session)`);

  // Force every channel to actually connect -- grpc-js is lazy.
  await Promise.all(slots.map((s) => s.env.health()));
  const connected = settle();
  console.log(`  +all channels connected       ${connected.toFixed(1)} MB   (+${((connected - base) / N * 1024).toFixed(0)} KB/session)`);

  // A real turn on every harness, concurrently, each one calling a tool that
  // crosses the wire. This is the state a live session is actually in.
  await Promise.all(
    slots.map((s, i) => {
      s.faux.setResponses([
        fauxAssistantMessage([fauxToolCall("write", { path: `${ROOT}/mux/s${i}.txt`, content: `session ${i}` })]),
        fauxAssistantMessage([fauxToolCall("bash", { command: `cat ${ROOT}/mux/s${i}.txt` })]),
        fauxAssistantMessage("done"),
      ]);
      return s.harness.prompt(`write a file and read it back (session ${i})`);
    }),
  );
  const afterTurns = settle();
  const marginalKB = (afterTurns - base) / N * 1024;
  console.log(`  +one full turn each           ${afterTurns.toFixed(1)} MB   (+${marginalKB.toFixed(0)} KB/session)`);

  // Verify the turns actually did the work, so the number is not measuring idle objects.
  const check = await warm.env.exec(`ls ${ROOT}/mux | wc -l`);
  const wrote = check.ok ? Number(check.value.stdout.trim()) : -1;
  console.log(`\n  files written through the wire: ${wrote}/${N}`);

  const entries = await Promise.all(slots.slice(0, 3).map((s) => s.session.getEntries()));
  console.log(`  transcript entries in first 3 sessions: ${entries.map((e) => e.length).join(", ")}`);

  console.log(`\n${"─".repeat(66)}`);
  const marginalMB = marginalKB / 1024;
  console.log(`  MARGINAL PER SESSION = ${marginalKB.toFixed(0)} KB (${marginalMB.toFixed(2)} MB)`);
  console.log(`  GATE                 = < ${GATE_MB} MB`);
  if (wrote !== N) {
    console.log(`\n  \x1b[31mINVALID\x1b[0m — only ${wrote}/${N} sessions completed their turn; the measurement is of idle objects`);
    process.exitCode = 1;
  } else if (marginalMB < GATE_MB) {
    console.log(`\n  \x1b[32mPASS\x1b[0m — ${(GATE_MB / marginalMB).toFixed(1)}x headroom. Decision #1 holds.`);
  } else {
    console.log(`\n  \x1b[31mFAIL\x1b[0m — multiplexing does not pay. Decision #1 must be reopened:`);
    console.log(`  runtime-outside is strictly worse than runtime-inside at this marginal cost.`);
    process.exitCode = 1;
  }

  await warm.env.exec(`rm -rf ${ROOT}/mux`);
  await Promise.all([...slots, warm].map((s) => s.env.cleanup()));
}

main().catch((e) => {
  console.error("mux benchmark crashed:", e);
  process.exitCode = 1;
});
